/**
 * -------------------------------------------------------
 * File: user.routes.ts
 *
 * Purpose:
 * Endpoint configuration for managing authenticated user profiles.
 *
 * Responsibilities:
 * - Route avatar updates, password changes, and notification preferences
 * - Handle user blocking logic and soft deletion of accounts
 * - Delegate to the UserController, catching and formatting errors
 * -------------------------------------------------------
 */
import { Router } from 'express';
import UserController from '../controllers/user.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();
const userController = new UserController();

// All routes require authentication
router.use(authenticateToken);

router.get('/profile', async (req, res) => {
    try {
        const userId = (req.user as any)?.id || (req.params as any).id;
        
        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        await userController.getProfile(req, res);
    } catch (error: any) {
        console.error('Error in profile route:', error.message);
        return res.status(error.statusCode || 500).json({ 
            error: 'Failed to fetch user profile' 
        });
    }
});

router.put('/profile', async (req, res) => {
    try {
        await userController.updateProfile(req, res);
    } catch (error: any) {
        console.error('Error in update profile route:', error.message);
        return res.status(error.statusCode || 400).json({ 
            error: 'Failed to update profile' 
        });
    }
});

router.put('/password/change', async (req, res) => {
    try {
        await userController.changePassword(req, res);
    } catch (error: any) {
        console.error('Error in change password route:', error.message);
        return res.status(error.statusCode || 500).json({ 
            error: 'Failed to change password' 
        });
    }
});

router.get('/history-retention', async (req, res) => {
    try {
        await userController.getHistoryRetention(req, res);
    } catch (error: any) {
        console.error('Error in history retention route:', error.message);
        return res.status(500).json({ error: 'Failed to fetch retention' });
    }
});

router.put('/history-retention', async (req, res) => {
    try {
        await userController.setHistoryRetention(req, res);
    } catch (error: any) {
        console.error('Error in set history retention route:', error.message);
        return res.status(500).json({ error: 'Failed to set retention' });
    }
});

router.delete('/account', async (req, res) => {
    try {
        await userController.deleteAccount(req, res);
    } catch (error: any) {
        console.error('Error in delete account route:', error.message);
        return res.status(error.statusCode || 500).json({ 
            error: 'Failed to delete account' 
        });
    }
});

router.put('/avatar', async (req, res) => {
    try {
        await userController.updateAvatar(req, res);
    } catch (error: any) {
        console.error('Error in update avatar route:', error.message);
        return res.status(error.statusCode || 500).json({ 
            error: 'Failed to update avatar' 
        });
    }
});

router.post('/avatar-upload', upload.single('avatar'), async (req, res) => {
    try {
        await userController.uploadAvatar(req, res);
    } catch (error: any) {
        console.error('Error in upload avatar route:', error.message);
        return res.status(error.statusCode || 500).json({ 
            error: 'Failed to upload avatar' 
        });
    }
});

router.get('/notification-prefs', async (req, res) => {
    try {
        await userController.getNotificationPrefs(req, res);
    } catch (error: any) {
        console.error('Error in get notification prefs route:', error.message);
        return res.status(500).json({ error: 'Failed to fetch notification preferences' });
    }
});

router.put('/notification-prefs', async (req, res) => {
    try {
        await userController.updateNotificationPrefs(req, res);
    } catch (error: any) {
        console.error('Error in update notification prefs route:', error.message);
        return res.status(500).json({ error: 'Failed to update notification preferences' });
    }
});

router.get('/verify/:token', async (req, res) => {
    try {
        await userController.verifyEmail(req, res);
    } catch (error: any) {
        console.error('Error in verify email route:', error.message);
        return res.status(error.statusCode || 400).json({ 
            error: 'Failed to verify email' 
        });
    }
});

router.post('/block', async (req, res) => {
    try {
        await userController.blockUser(req, res);
    } catch (error: any) {
        console.error('Error in block user route:', error.message);
        return res.status(500).json({ error: 'Failed to block user' });
    }
});

router.post('/unblock', async (req, res) => {
    try {
        await userController.unblockUser(req, res);
    } catch (error: any) {
        console.error('Error in unblock user route:', error.message);
        return res.status(500).json({ error: 'Failed to unblock user' });
    }
});

router.get('/blocked', async (req, res) => {
    try {
        await userController.getBlockedUsers(req, res);
    } catch (error: any) {
        console.error('Error in get blocked users route:', error.message);
        return res.status(500).json({ error: 'Failed to fetch blocked users' });
    }
});

export default router;
