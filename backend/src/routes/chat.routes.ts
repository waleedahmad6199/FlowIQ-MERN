/**
 * -------------------------------------------------------
 * File: chat.routes.ts
 *
 * Purpose:
 * Route definitions for retrieving and transmitting chat messages.
 *
 * Responsibilities:
 * - Direct HTTP calls to the real-time chat endpoints
 * - Validate requests via JWT authentication middleware
 * - Gracefully trap and serialize unhandled controller errors
 * -------------------------------------------------------
 */
import { Router } from 'express';
import ChatController from '../controllers/chat.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();
const chatController = new ChatController();

router.use(authenticateToken);

router.get('/:workspaceId', async (req, res) => {
    try {
        await chatController.getMessages(req, res);
    } catch (error: any) {
        console.error('Error in get messages route:', error.message);
        return res.status(500).json({ success: false, error: 'Failed to fetch messages' });
    }
});

router.post('/:workspaceId', async (req, res) => {
    try {
        await chatController.sendMessage(req, res);
    } catch (error: any) {
        console.error('Error in send message route:', error.message);
        return res.status(500).json({ success: false, error: 'Failed to send message' });
    }
});

export default router;
