/**
 * -------------------------------------------------------
 * File: auth.service.ts
 *
 * Purpose:
 * Handles authentication logic including login, registration,
 * verification codes, and password management.
 *
 * Responsibilities:
 * - Validate user credentials and handle JWT generation
 * - Manage registration flows including email verification
 * - Handle password resets and updates
 * - Interact with user repositories and email services
 * -------------------------------------------------------
 */
import * as jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { userRepo } from '../repositories/user.repo';
import { jwtConfig } from '../config/jwt.config';
import EmailService from './email.service';
import { VerificationCodeModel } from '../schemas/verification-code.schema';

const emailSvc = new EmailService();

export const authService = {
  /**
   * Generates a 6-digit verification code and emails it to the user.
   *
   * @param email The email address to send the verification code to.
   * @throws Error (409) if the email is already registered.
   */
  async sendVerificationCode(email: string) {
    const normalizedEmail = email.toLowerCase().trim();
    
    // Check if the email is already tied to an existing user
    const existingEmail = await userRepo.findByEmail(normalizedEmail);
    if (existingEmail) throw Object.assign(new Error('Email already registered'), { statusCode: 409 });

    // Generate a random 6-digit numeric code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Invalidate any previously unused codes for this email
    await VerificationCodeModel.updateMany(
      { email: normalizedEmail, used: false },
      { $set: { used: true } },
    );

    // Persist the new verification code with a 5-minute expiry
    await VerificationCodeModel.create({
      email: normalizedEmail,
      code,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    // Dispatch the email asynchronously
    await emailSvc.sendVerificationCodeEmail(normalizedEmail, '', code);
  },

  /**
   * Verifies the provided email code and successfully registers a new user.
   *
   * @param data Object containing registration details and the verification code.
   * @returns Generated access and refresh tokens, along with user payload.
   * @throws Error (400) if the code is invalid/expired.
   * @throws Error (409) if the email or username is already taken.
   */
  async verifyAndRegister(data: { email: string; code: string; username: string; firstName: string; lastName: string; password: string }) {
    const normalizedEmail = data.email.toLowerCase().trim();
    
    // ---------------------------
    // Validation & Verification
    // ---------------------------
    const doc = await VerificationCodeModel.findOne({
      email: normalizedEmail,
      code: data.code,
      used: false,
      expiresAt: { $gt: new Date() },
    });
    if (!doc) throw Object.assign(new Error('Invalid or expired verification code'), { statusCode: 400 });

    const existingEmail = await userRepo.findByEmail(normalizedEmail);
    if (existingEmail) throw Object.assign(new Error('Email already registered'), { statusCode: 409 });

    const existingUsername = await userRepo.findByUsername(data.username);
    if (existingUsername) throw Object.assign(new Error('Username is already taken'), { statusCode: 409 });

    // ---------------------------
    // User Creation
    // ---------------------------
    const user = await userRepo.create({
      username: data.username,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: data.password,
    } as any);

    // Mark code as used to prevent replay attacks
    await VerificationCodeModel.updateOne({ _id: doc._id }, { $set: { used: true } });

    // ---------------------------
    // Token Generation
    // ---------------------------
    const tokens = {
      accessToken: jwt.sign(
        { id: user._id.toString(), email: user.email },
        jwtConfig.accessTokenSecret,
        { expiresIn: `${jwtConfig.accessTokenExpiresIn}s` },
      ),
      refreshToken: jwt.sign(
        { id: user._id.toString() },
        jwtConfig.refreshTokenSecret,
        { expiresIn: `${jwtConfig.refreshTokenExpiresIn}s` },
      ),
      user: {
        id: user._id.toString(),
        email: user.email,
        name: `${data.firstName} ${data.lastName}`,
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.username,
        role: 'member',
        isVerified: true,
        createdAt: (user as any).createdAt,
        updatedAt: (user as any).updatedAt,
      },
    };

    return tokens;
  },

  /**
   * Registers a user directly without email verification step.
   * Primarily used for admin creations or alternative workflows.
   *
   * @param data User registration data.
   * @returns The newly created user document.
   */
  async register(data: { username: string; email: string; password: string; firstName: string; lastName: string }) {
    const existingEmail = await userRepo.findByEmail(data.email);
    if (existingEmail) throw Object.assign(new Error('Email already registered'), { statusCode: 409 });

    const existingUsername = await userRepo.findByUsername(data.username);
    if (existingUsername) throw Object.assign(new Error('Username is already taken'), { statusCode: 409 });

    return userRepo.create(data as any);
  },

  /**
   * Authenticates a user based on email/username and password.
   *
   * @param login Email address or username.
   * @param password Plaintext password.
   * @returns Tokens and user session payload.
   * @throws Error (401) on invalid credentials.
   */
  async login(login: string, password: string) {
    const user = await userRepo.findByEmailOrUsername(login);
    if (!user) throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });

    // Validate the hashed password
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });

    return {
      accessToken: jwt.sign(
        { id: user._id.toString(), email: user.email },
        jwtConfig.accessTokenSecret,
        { expiresIn: `${jwtConfig.accessTokenExpiresIn}s` },
      ),
      refreshToken: jwt.sign(
        { id: user._id.toString() },
        jwtConfig.refreshTokenSecret,
        { expiresIn: `${jwtConfig.refreshTokenExpiresIn}s` },
      ),
      user: {
        id: user._id.toString(),
        email: user.email,
        name: `${(user as any).firstName} ${(user as any).lastName}`,
        firstName: (user as any).firstName,
        lastName: (user as any).lastName,
        username: (user as any).username,
        role: (user as any).role || 'member',
        isVerified: (user as any).isVerified || false,
        createdAt: (user as any).createdAt,
        updatedAt: (user as any).updatedAt
      }
    };
  },

  /**
   * Dispatches a password reset code to the provided email.
   * Silently fails if the user does not exist to prevent enumeration.
   *
   * @param email The user's registered email.
   */
  async sendPasswordResetCode(email: string) {
    const normalizedEmail = email.toLowerCase().trim();
    const user = await userRepo.findByEmail(normalizedEmail);
    if (!user) return; // Silently fail — avoids user enumeration

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Invalidate previous reset codes
    await VerificationCodeModel.updateMany(
      { email: normalizedEmail, used: false },
      { $set: { used: true } },
    );

    await VerificationCodeModel.create({
      email: normalizedEmail,
      code,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    const name = `${(user as any).firstName || ''} ${(user as any).lastName || ''}`.trim() || 'User';
    await emailSvc.sendPasswordResetCodeEmail(normalizedEmail, name, code);
  },

  /**
   * Verifies the reset code and sets a new password.
   *
   * @param email The user's email.
   * @param code The 6-digit reset code.
   * @param newPassword The new plaintext password.
   * @throws Error (400) if the code is invalid or expired.
   */
  async verifyResetCodeAndResetPassword(email: string, code: string, newPassword: string) {
    const normalizedEmail = email.toLowerCase().trim();

    const doc = await VerificationCodeModel.findOne({
      email: normalizedEmail,
      code,
      used: false,
      expiresAt: { $gt: new Date() },
    });
    if (!doc) throw Object.assign(new Error('Invalid or expired verification code'), { statusCode: 400 });

    const hash = await bcrypt.hash(newPassword, 10);
    await userRepo.updatePasswordByEmail(normalizedEmail, hash);

    await VerificationCodeModel.updateOne({ _id: doc._id }, { $set: { used: true } });
  },

  /**
   * Changes the password for an authenticated user.
   *
   * @param userId ID of the user requesting the change.
   * @param currentPassword Current plaintext password.
   * @param newPassword New plaintext password.
   * @throws Error (401) if current password does not match.
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await userRepo.findByIdWithPassword(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) throw Object.assign(new Error('Current password is incorrect'), { statusCode: 401 });

    const hash = await bcrypt.hash(newPassword, 10);
    await userRepo.updatePassword(userId, hash);
  },

  /**
   * Logs out a user. (Stubbed out for Redis blacklist).
   *
   * @param _refreshToken The refresh token to invalidate.
   */
  async logout(_refreshToken: string) {
    // TODO: Blacklist token in Redis
  },
};
