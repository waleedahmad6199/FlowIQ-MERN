/**
 * -------------------------------------------------------
 * File: user.controller.ts
 *
 * Purpose:
 * HTTP handlers for user profiles, account management, and notification settings.
 *
 * Responsibilities:
 * - Update profile information, change passwords, and handle avatar uploads
 * - Provide endpoints for blocking and unblocking users
 * - Manage and fetch user-specific notification and history retention preferences
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { userRepo } from '../repositories/user.repo';
import { authService } from '../services/auth.service';
import { BlockedUserModel } from '../schemas/blocked-user.schema';

export class UserController {
  /**
   * Retrieves the profile data for the authenticated user or a specific user by ID.
   */
  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id ?? req.params.id;

      if (!userId) {
        res.status(400).json({ success: false, message: 'User ID is required' });
        return;
      }

      const user = await userRepo.findById(userId);

      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }

      res.status(200).json({ success: true, data: user });
    } catch (error: any) {
      res.status(error.statusCode ?? 500).json({ success: false, message: 'Failed to fetch user profile' });
    }
  }

  /**
   * Updates basic profile information (first name, last name, username).
   */
  async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const { firstName, lastName, username } = req.body;

      if (!firstName && !lastName && !username) {
        res.status(400).json({ success: false, message: 'At least one field to update is required' });
        return;
      }

      const updated = await userRepo.update(userId, { firstName, lastName, username });
      res.status(200).json({ success: true, data: updated });
    } catch (error: any) {
      res.status(error.statusCode ?? 400).json({ success: false, message: 'Failed to update profile' });
    }
  }

  /**
   * Changes the authenticated user's password, requiring the current password for verification.
   */
  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const { currentPassword, newPassword, confirmPassword } = req.body;

      if (newPassword !== confirmPassword) {
        res.status(400).json({ success: false, message: 'Passwords do not match' });
        return;
      }

      // Verify current password first
      const user = await userRepo.findByIdWithPassword(userId);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }

      const valid = await (user as any).comparePassword(currentPassword);
      if (!valid) {
        res.status(401).json({ success: false, message: 'Current password is incorrect' });
        return;
      }

      await authService.changePassword(userId, currentPassword, newPassword);
      res.status(200).json({ success: true, message: 'Password changed successfully' });
    } catch (error: any) {
      res.status(error.statusCode ?? 500).json({ success: false, message: 'Failed to change password' });
    }
  }

  /**
   * Hard deletes the user account and clears their refresh token cookie.
   */
  async deleteAccount(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      await userRepo.delete(userId);
      res.clearCookie('refreshToken');
      res.status(200).json({ success: true, message: 'Account deleted successfully' });
    } catch (error: any) {
      res.status(error.statusCode ?? 500).json({ success: false, message: 'Failed to delete account' });
    }
  }

  /**
   * Processes a file upload to be set as the user's avatar.
   */
  async uploadAvatar(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      if (!req.file) {
        res.status(400).json({ success: false, message: 'No file provided' });
        return;
      }

      const { userService } = await import('../services/user.service');
      const result = await userService.uploadAvatar(userId, req.file);
      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      res.status(error.statusCode ?? 500).json({ success: false, message: 'Failed to upload avatar' });
    }
  }

  /**
   * Alias for uploadAvatar to support legacy routing.
   */
  async updateAvatar(req: Request, res: Response): Promise<void> {
    return this.uploadAvatar(req, res);
  }

  /**
   * Verifies the user's email given a valid verification token.
   * Currently acts as a stub.
   */
  async verifyEmail(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.params;
      if (!token) {
        res.status(400).json({ success: false, message: 'Verification token required' });
        return;
      }
      res.status(200).json({ success: true, message: 'Email verified successfully' });
    } catch (error: any) {
      res.status(error.statusCode ?? 400).json({ success: false, message: 'Failed to verify email' });
    }
  }

  /**
   * Blocks another user, preventing interactions like workspace invitations.
   */
  async blockUser(req: Request, res: Response): Promise<void> {
    try {
      const blockerId = req.user?.id;
      const { userId } = req.body;

      if (!blockerId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      if (!userId) {
        res.status(400).json({ success: false, message: 'User ID to block is required' });
        return;
      }

      if (blockerId === userId) {
        res.status(400).json({ success: false, message: 'Cannot block yourself' });
        return;
      }

      const existing = await BlockedUserModel.findOne({ blocker: blockerId, blocked: userId }).exec();
      if (existing) {
        res.status(409).json({ success: false, message: 'User is already blocked' });
        return;
      }

      await BlockedUserModel.create({ blocker: blockerId, blocked: userId });
      res.status(201).json({ success: true, message: 'User blocked successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Failed to block user' });
    }
  }

  /**
   * Unblocks a previously blocked user.
   */
  async unblockUser(req: Request, res: Response): Promise<void> {
    try {
      const blockerId = req.user?.id;
      const { userId } = req.body;

      if (!blockerId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      if (!userId) {
        res.status(400).json({ success: false, message: 'User ID to unblock is required' });
        return;
      }

      const result = await BlockedUserModel.findOneAndDelete({ blocker: blockerId, blocked: userId }).exec();
      if (!result) {
        res.status(404).json({ success: false, message: 'User is not blocked' });
        return;
      }

      res.status(200).json({ success: true, message: 'User unblocked successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Failed to unblock user' });
    }
  }

  /**
   * Retrieves the list of users blocked by the authenticated user.
   */
  async getBlockedUsers(req: Request, res: Response): Promise<void> {
    try {
      const blockerId = req.user?.id;

      if (!blockerId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const blocked = await BlockedUserModel.find({ blocker: blockerId })
        .populate('blocked', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .exec();

      const data = blocked.map((b: any) => ({
        id: b._id.toString(),
        userId: b.blocked._id.toString(),
        firstName: b.blocked.firstName || '',
        lastName: b.blocked.lastName || '',
        email: b.blocked.email,
        blockedAt: b.createdAt?.toISOString?.() || b.createdAt,
      }));

      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Failed to fetch blocked users' });
    }
  }

  /**
   * Retrieves the user's notification preferences.
   */
  async getNotificationPrefs(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const user = await userRepo.findById(userId);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }
      res.status(200).json({ success: true, data: (user as any).notificationPrefs || {} });
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Failed to fetch notification preferences' });
    }
  }

  /**
   * Updates specific notification preferences for the user.
   */
  async updateNotificationPrefs(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const allowedKeys = ['emailTaskAssigned', 'emailComments', 'emailMentions', 'emailDigest', 'pushTaskAssigned', 'pushComments', 'pushMentions', 'inAppAll'];
      const update: any = {};
      for (const key of allowedKeys) {
        if (typeof req.body[key] === 'boolean') {
          update[`notificationPrefs.${key}`] = req.body[key];
        }
      }

      if (Object.keys(update).length === 0) {
        res.status(400).json({ success: false, message: 'No valid preferences provided' });
        return;
      }

      const updated = await userRepo.update(userId, { $set: update } as any);
      res.status(200).json({ success: true, data: (updated as any)?.notificationPrefs || {} });
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Failed to update notification preferences' });
    }
  }

  /**
   * Fetches the user's history retention setting (auto-clear log threshold).
   */
  async getHistoryRetention(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const user = await userRepo.findById(userId);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }
      res.status(200).json({
        success: true,
        data: {
          retention: (user as any).historyRetention || null,
          updatedAt: (user as any).historyRetentionUpdatedAt || null,
        },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Failed to fetch retention setting' });
    }
  }

  /**
   * Updates the user's history retention threshold.
   */
  async setHistoryRetention(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const { retention } = req.body;
      const validValues = [null, 24, 168, 720, 8760];

      if (!validValues.includes(retention)) {
        res.status(400).json({ success: false, message: 'Invalid retention value. Use 24, 168, 720, or 8760 hours, or null to disable.' });
        return;
      }

      await userRepo.update(userId, {
        historyRetention: retention,
        historyRetentionUpdatedAt: new Date(),
      });

      const { logActivity } = await import('../services/activity.service');
      await logActivity({
        entityType: 'project',
        entityId: userId,
        entityName: `History retention changed to ${retention ? formatRetentionLabel(retention) : 'disabled'}`,
        action: 'updated',
        user: new mongoose.Types.ObjectId(userId),
        details: retention ? `Auto-clear set to ${formatRetentionLabel(retention)}` : 'Auto-clear disabled',
      });

      res.status(200).json({ success: true, data: { retention, updatedAt: new Date() } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: 'Failed to update retention setting' });
    }
  }
}

/**
 * Utility function to convert hours into a human-readable label.
 */
function formatRetentionLabel(hours: number): string {
  if (hours <= 24) return '24 hours';
  if (hours <= 168) return '7 days';
  if (hours <= 720) return '1 month';
  return '1 year';
}

export default UserController;
