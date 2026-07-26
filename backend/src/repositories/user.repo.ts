/**
 * -------------------------------------------------------
 * File: user.repo.ts
 *
 * Purpose:
 * Core abstractions for managing User persistence.
 *
 * Responsibilities:
 * - Filter queries selectively based on soft-deletion states
 * - Retrieve user credentials securely
 * - Enable email/username duality for login resolution
 * -------------------------------------------------------
 */
import { FilterQuery } from 'mongoose';
import { BaseRepository } from './base.repo';
import { UserModel, IUser } from '../schemas/user.schema';

export class UserRepository extends BaseRepository<IUser> {
  constructor() {
    // Pass the compiled Model — not the raw Schema
    super(UserModel);
  }

  /**
   * Retrieves a user by their registered email address, forcing inclusion of the password hash.
   */
  async findByEmail(email: string): Promise<IUser | null> {
    return this.model.findOne({ email }).select('+password').exec();
  }

  /**
   * Retrieves a user by their unique username, forcing inclusion of the password hash.
   */
  async findByUsername(username: string): Promise<IUser | null> {
    return this.model.findOne({ username }).select('+password').exec();
  }

  /**
   * Unifies email and username searches into a single login resolver.
   */
  async findByEmailOrUsername(login: string): Promise<IUser | null> {
    return this.model.findOne({ $or: [{ email: login }, { username: login }] }).select('+password').exec();
  }

  /**
   * Hydrates a user by primary ID while projecting the sensitive password field.
   */
  async findByIdWithPassword(id: string): Promise<IUser | null> {
    return this.model.findById(id).select('+password').exec();
  }

  /**
   * Overwrites the stored password hash for a specific user ID.
   */
  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    await this.model
      .updateOne({ _id: userId, deletedAt: null }, { $set: { password: hashedPassword } })
      .exec();
  }

  /**
   * Overwrites the stored password hash based on a verified email address.
   */
  async updatePasswordByEmail(email: string, hashedPassword: string): Promise<void> {
    await this.model
      .updateOne({ email, deletedAt: null }, { $set: { password: hashedPassword } })
      .exec();
  }

  /**
   * Narrows search constraints strictly to users who have not been soft-deleted.
   */
  async findActiveUsers(filter?: FilterQuery<IUser>): Promise<IUser[]> {
    return this.model
      .find({ deletedAt: null, ...filter })
      .select('-password')
      .exec();
  }
}

export const userRepo = new UserRepository();
