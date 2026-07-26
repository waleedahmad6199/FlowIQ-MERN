/**
 * -------------------------------------------------------
 * File: notification.service.ts
 *
 * Purpose:
 * Core business logic bridging incoming events to user notification models.
 *
 * Responsibilities:
 * - Generate persistent notification models
 * - Surface querying logic for user dashboards and dropdowns
 * - Facilitate bulk operations like "mark all as read"
 * -------------------------------------------------------
 */
import { NotificationRepository } from '../repositories/notification.repo';

export class NotificationService {
  private repo: NotificationRepository;

  constructor() {
    this.repo = new NotificationRepository();
  }

  /**
   * Initializes a new unread notification.
   */
  async createNotification(
    userId: string,
    payload: { type: string; message?: string; sender?: string; task?: string; board?: string; project?: string },
  ): Promise<any> {
    const data = {
      userId,
      type: payload.type,
      message: payload.message ?? '',
      sender: payload.sender ?? userId,
      task: payload.task ?? null,
      board: payload.board ?? null,
      project: payload.project ?? null,
      read: false,
    };

    return this.repo.create(data);
  }

  /**
   * Hydrates all notifications associated with a user ID.
   */
  async getNotifications(userId: string): Promise<any[]> {
    return this.repo.findByUser(userId);
  }

  /**
   * Changes the state of a specific notification to 'read'.
   */
  async markAsRead(notificationId: string): Promise<void> {
    await this.repo.markAsRead(notificationId);
  }

  /**
   * Changes the state of all notifications for a given user to 'read'.
   */
  async markAllAsRead(userId: string): Promise<void> {
    await this.repo.markAllAsRead(userId);
  }

  /**
   * Drops a single notification from persistence.
   */
  async deleteNotification(notificationId: string): Promise<void> {
    await this.repo.delete(notificationId);
  }

  /**
   * Tallies the total unread events for UI badges.
   */
  async getUnreadCount(userId: string): Promise<number> {
    return this.repo.countUnread(userId);
  }

  /**
   * Pulls the most current notification items up to an arbitrary cap.
   */
  async getRecentNotifications(userId: string, limit = 50): Promise<any[]> {
    return this.repo.getRecent(userId, limit);
  }

  /**
   * Narrows down notifications by string enum classifiers.
   */
  async getNotificationsByType(userId: string, type: string): Promise<any[]> {
    return this.repo.findByUserAndType(userId, type);
  }

  /**
   * Computes totals against unreads for dashboard displays.
   */
  async getNotificationStats(userId: string): Promise<{ total: number; unread: number }> {
    return this.repo.getStats(userId);
  }
}

export default NotificationService;
