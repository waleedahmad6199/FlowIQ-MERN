/**
 * -------------------------------------------------------
 * File: notification.controller.ts
 *
 * Purpose:
 * HTTP controller wrapping the Notification Service logic.
 *
 * Responsibilities:
 * - Expose endpoints for listing, reading, and clearing notifications
 * - Retrieve user-specific unread badges and stats
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import NotificationService from '../services/notification.service';

const notificationService = new NotificationService();

export class NotificationController {
  
  /**
   * Dispatches a new manual notification.
   */
  async create(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { userId: _ignored, ...payload } = req.body;
      const notification = await notificationService.createNotification(userId, payload);
      res.status(201).json({ success: true, data: notification });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Fetches the 10 most recent notifications for the quick-view drawer.
   */
  async getRecent(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const notifications = await notificationService.getNotifications(userId);
      res.status(200).json({ success: true, data: notifications.slice(0, 10) });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Filters notifications by a specific system type (e.g., mentions, invites).
   */
  async getByType(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { type } = req.params;
      const all = await notificationService.getNotifications(userId);
      const filtered = (all as any[]).filter((n: any) => n.type === type);
      res.status(200).json({ success: true, data: filtered });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * Returns a standard list of all user notifications, formatting them for the UI.
   */
  async getNotifications(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const notifications = await notificationService.getNotifications(userId);
      const data = notifications.map((n: any) => ({
        id: n._id.toString(),
        userId: n.user?.toString?.() || n.user,
        type: n.type,
        title: n.type === 'workspace_invite' ? 'Workspace Invitation' : n.type === 'invitation_response' ? 'Invitation Response' : n.message || n.type,
        message: n.message || '',
        read: n.isRead || false,
        link: n.project ? `/projects/${n.project}` : n.workspace ? `/workspaces/${n.workspace}` : undefined,
        createdAt: n.createdAt?.toISOString?.() || n.createdAt,
      }));
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Flags a specific notification ID as read.
   */
  async markAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await notificationService.markAsRead(id);
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * Bulks clears the unread status for all user notifications.
   */
  async markAllAsRead(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      await notificationService.markAllAsRead(userId);
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * Hard deletes a single notification.
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await notificationService.deleteNotification(id);
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * Fetches the badge count for the UI.
   */
  async getUnreadCount(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const count = await notificationService.getUnreadCount(userId);
      res.status(200).json({ success: true, data: { unreadCount: count } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Retrieves aggregated metadata for notification types.
   */
  async getStats(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const stats = await notificationService.getNotificationStats(userId);
      res.status(200).json({ success: true, data: stats });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

export default NotificationController;
