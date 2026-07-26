/**
 * -------------------------------------------------------
 * File: auth.controller.ts
 *
 * Purpose:
 * Thin HTTP presentation layer mapping authentication routes to business logic.
 *
 * Responsibilities:
 * - Parse and validate request bodies for auth endpoints
 * - Handle HTTP status codes and cookie manipulation for JWT tokens
 * - Delegate complex logic to authService
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import { authService } from '../services/auth.service';

export class AuthController {
  
  /**
   * Initiates the registration process by sending a code to the email.
   */
  async sendVerificationCode(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      if (!email) {
        res.status(400).json({ success: false, message: 'Email is required' });
        return;
      }
      await authService.sendVerificationCode(email);
      res.status(200).json({ success: true, message: 'Verification code sent' });
    } catch (error: any) {
      res.status(error.statusCode ?? 500).json({ success: false, message: error.message ?? 'Failed to send code' });
    }
  }

  /**
   * Validates the emailed code and registers the user, dropping auth cookies.
   */
  async verifyAndRegister(req: Request, res: Response): Promise<void> {
    try {
      const { email, code, username, firstName, lastName, password } = req.body;
      if (!email || !code || !username || !firstName || !lastName || !password) {
        res.status(400).json({ success: false, message: 'All fields are required' });
        return;
      }
      
      const tokens = await authService.verifyAndRegister({ email, code, username, firstName, lastName, password });
      
      // Persist the long-lived refresh token in an HTTP-only cookie
      res.cookie('refreshToken', tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });
      res.status(201).json({ success: true, data: tokens });
    } catch (error: any) {
      res.status(error.statusCode ?? 400).json({ success: false, message: error.message ?? 'Verification failed' });
    }
  }

  /**
   * Authenticates user via credentials and establishes session.
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, username, password } = req.body;
      const login = email || username;
      if (!login || !password) {
        res.status(400).json({ success: false, message: 'Email or username and password are required' });
        return;
      }
      
      const tokens = await authService.login(login, password);
      
      res.cookie('refreshToken', tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.status(200).json({ success: true, data: tokens });
    } catch (error: any) {
      res.status(error.statusCode ?? 401).json({ success: false, message: error.message ?? 'Authentication failed' });
    }
  }

  /**
   * Direct registration endpoint bypass for specific scenarios.
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { username, firstName, lastName, email, password } = req.body;
      if (!email || !password || !username || !firstName || !lastName) {
        res.status(400).json({ success: false, message: 'username, firstName, lastName, email and password are required' });
        return;
      }
      const user = await authService.register({ username, firstName, lastName, email, password });
      res.status(201).json({ success: true, message: 'Registration successful. Please verify your email.', data: { userId: (user as any)._id } });
    } catch (error: any) {
      res.status(error.statusCode ?? 400).json({ success: false, message: error.message ?? 'Registration failed' });
    }
  }

  /**
   * Triggers a password reset email if the user exists.
   */
  async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      if (!email) {
        res.status(400).json({ success: false, message: 'Email is required' });
        return;
      }
      await authService.sendPasswordResetCode(email);
      res.status(200).json({ success: true, message: 'If the email exists, a reset code has been sent.' });
    } catch {
      res.status(200).json({ success: true, message: 'If the email exists, a reset code has been sent.' });
    }
  }

  /**
   * Rotates a password for an authenticated session.
   */
  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword) {
        res.status(400).json({ success: false, message: 'Current and new password are required' });
        return;
      }
      const userId = (req.user as any).id;
      await authService.changePassword(userId, currentPassword, newPassword);
      res.status(200).json({ success: true, message: 'Password changed successfully' });
    } catch (error: any) {
      res.status(error.statusCode ?? 400).json({ success: false, message: error.message ?? 'Failed to change password' });
    }
  }

  /**
   * Verifies the email reset token and saves the new password.
   */
  async verifyResetCodeAndResetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email, code, password } = req.body;
      if (!email || !code || !password) {
        res.status(400).json({ success: false, message: 'Email, code, and new password are required' });
        return;
      }
      await authService.verifyResetCodeAndResetPassword(email, code, password);
      res.status(200).json({ success: true, message: 'Password reset successful' });
    } catch (error: any) {
      res.status(error.statusCode ?? 400).json({ success: false, message: error.message ?? 'Password reset failed' });
    }
  }

  /**
   * Invalidates the active token and clears cookies.
   */
  async logout(req: Request, res: Response): Promise<void> {
    try {
      const refreshToken = req.cookies?.refreshToken ?? req.body?.refreshToken ?? '';
      await authService.logout(refreshToken);
      res.clearCookie('refreshToken');
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Reserved for JWT refresh rotation.
   */
  async refreshAccessToken(_req: Request, res: Response): Promise<void> {
    res.status(501).json({ success: false, message: 'Not implemented' });
  }
}

export default AuthController;
