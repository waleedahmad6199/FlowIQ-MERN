/**
 * -------------------------------------------------------
 * File: notification.repo.ts
 *
 * Purpose:
 * Data access layer for user notifications.
 *
 * Responsibilities:
 * - Query and aggregate unread notifications for users
 * - Perform bulk read/delete operations
 * -------------------------------------------------------
 */
import { BaseRepository } from './base.repo';
import NotificationModel from '../schemas/notification.schema';

export class NotificationRepository extends BaseRepository<any> {
  constructor() {
    super(NotificationModel);
  }

  /**
   * Hydrates all notifications for a given user, ordered by most recent.
   */
  async findByUser(userId: string): Promise<any[]> {
    return this.model.find({ user: userId }).sort({ createdAt: -1 }).exec() ?? [];
  }

  /**
   * Filters notifications for a given user by category string.
   */
  async findByUserAndType(userId: string, type: string): Promise<any[]> {
    return this.model.find({ user: userId, type }).sort({ createdAt: -1 }).exec() ?? [];
  }

  /**
   * Flips a specific notification to a read state.
   */
  async markAsRead(notificationId: string): Promise<void> {
    await this.model.findByIdAndUpdate(notificationId, { isRead: true }).exec();
  }

  /**
   * Flips all outstanding notifications for a user to a read state.
   */
  async markAllAsRead(userId: string): Promise<void> {
    await this.model.updateMany({ user: userId, isRead: false }, { isRead: true }).exec();
  }

  /**
   * Tallies the total unread events for badge UI indicators.
   */
  async countUnread(userId: string): Promise<number> {
    return (await this.model.countDocuments({ user: userId, isRead: false }).exec()) ?? 0;
  }

  /**
   * Pulls the most current notification items up to an arbitrary cap.
   */
  async getRecent(userId: string, limit = 50): Promise<any[]> {
    return this.model.find({ user: userId }).sort({ createdAt: -1 }).limit(limit).exec() ?? [];
  }

  /**
   * Generates a tuple representing total vs. unread notifications.
   */
  async getStats(userId: string): Promise<{ total: number; unread: number }> {
    const [total, unread] = await Promise.all([
      this.model.countDocuments({ user: userId }).exec(),
      this.model.countDocuments({ user: userId, isRead: false }).exec(),
    ]);
    return { total, unread };
  }
}

// Singleton for direct import in services that prefer the object style
export const notificationRepo = new NotificationRepository();
