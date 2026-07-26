/**
 * -------------------------------------------------------
 * File: notification.routes.ts
 *
 * Purpose:
 * Endpoint configurations for reading and managing user notifications.
 *
 * Responsibilities:
 * - Expose endpoints for listing notifications, marking as read, and deleting
 * - Connect to the NotificationController for data access
 * - Require JWT authentication across all routes
 * -------------------------------------------------------
 */
import { Router } from 'express';
import NotificationController from '../controllers/notification.controller';
import NotificationService from '../services/notification.service';
import { authenticateToken } from '../middleware/auth.middleware';

const notificationService = new NotificationService();

const router = Router();
const notificationController = new NotificationController();

// All routes require authentication
router.use(authenticateToken);

router.post('/create', async (req, res) => {
    try {
        await notificationController.create(req, res);
    } catch (error: any) {
        console.error('Error in create notification route:', error.message);
        return res.status(error.statusCode || 500).json({ 
            error: 'Failed to create notification' 
        });
    }
});

router.get('/', async (req, res) => {
    try {
        await notificationController.getNotifications(req, res);
    } catch (error: any) {
        console.error('Error in get notifications route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to fetch notifications'
        });
    }
});

router.get('/list', async (req, res) => {
    try {
        await notificationController.getNotifications(req, res);
    } catch (error: any) {
        console.error('Error in get notifications route:', error.message);
        return res.status(error.statusCode || 500).json({ 
            error: 'Failed to fetch notifications' 
        });
    }
});

router.put('/read/:id', async (req, res) => {
    try {
        await notificationController.markAsRead(req, res);
    } catch (error: any) {
        console.error('Error in mark as read route:', error.message);
        return res.status(error.statusCode || 400).json({ 
            error: 'Failed to mark notification as read' 
        });
    }
});

router.put('/read-all', async (req, res) => {
    try {
        await notificationController.markAllAsRead(req, res);
    } catch (error: any) {
        console.error('Error in mark all as read route:', error.message);
        return res.status(error.statusCode || 400).json({ 
            error: 'Failed to mark all notifications as read' 
        });
    }
});

router.patch('/mark-read', async (req, res) => {
    try {
        const { ids } = req.body;
        if (!ids || !Array.isArray(ids)) {
            return res.status(400).json({ error: 'ids array is required' });
        }
        for (const id of ids) {
            await notificationService.markAsRead(id);
        }
        res.status(200).json({ success: true });
    } catch (error: any) {
        console.error('Error in mark read route:', error.message);
        return res.status(500).json({ error: 'Failed to mark notifications as read' });
    }
});

router.post('/mark-all-read', async (req, res) => {
    try {
        await notificationController.markAllAsRead(req, res);
    } catch (error: any) {
        console.error('Error in mark all read route:', error.message);
        return res.status(500).json({ error: 'Failed to mark all notifications as read' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await notificationController.delete(req, res);
    } catch (error: any) {
        console.error('Error in delete notification route:', error.message);
        return res.status(error.statusCode || 400).json({ 
            error: 'Failed to delete notification' 
        });
    }
});

router.get('/unread-count', async (req, res) => {
    try {
        await notificationController.getUnreadCount(req, res);
    } catch (error: any) {
        console.error('Error in get unread count route:', error.message);
        return res.status(error.statusCode || 500).json({ 
            error: 'Failed to fetch notification count' 
        });
    }
});

router.get('/recent', async (req, res) => {
    try {
        await notificationController.getRecent(req, res);
    } catch (error: any) {
        console.error('Error in get recent route:', error.message);
        return res.status(error.statusCode || 500).json({ 
            error: 'Failed to fetch recent notifications' 
        });
    }
});

router.get('/by-type/:type', async (req, res) => {
    try {
        await notificationController.getByType(req, res);
    } catch (error: any) {
        console.error('Error in get by type route:', error.message);
        return res.status(error.statusCode || 400).json({ 
            error: 'Failed to fetch notifications' 
        });
    }
});

router.get('/stats', async (req, res) => {
    try {
        await notificationController.getStats(req, res);
    } catch (error: any) {
        console.error('Error in get stats route:', error.message);
        return res.status(error.statusCode || 500).json({ 
            error: 'Failed to fetch notification stats' 
        });
    }
});

export default router;
