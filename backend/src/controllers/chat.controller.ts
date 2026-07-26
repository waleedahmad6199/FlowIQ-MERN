/**
 * -------------------------------------------------------
 * File: chat.controller.ts
 *
 * Purpose:
 * HTTP handlers for managing workspace and project-level chat messaging.
 *
 * Responsibilities:
 * - Persist chat messages to the database
 * - Broadcast messages in real-time via Socket.IO
 * - Parse @mentions and trigger notification alerts
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import ChatMessage from '../schemas/chat-message.schema';
import { UserModel } from '../schemas/user.schema';
import NotificationModel from '../schemas/notification.schema';
import mongoose from 'mongoose';
import { getIO } from '../services/socket.io';

/**
 * Extracts the user ID from the authenticated request object.
 */
function getUserId(req: Request): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId((req.user as any).id);
}

export class ChatController {
    
    /**
     * Retrieves paginated chat messages for a specific workspace.
     */
    async getMessages(req: Request, res: Response): Promise<any> {
        try {
            const { workspaceId } = req.params;
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 50;

            if (!workspaceId) {
                return res.status(400).json({ success: false, error: 'Workspace ID is required' });
            }

            const messages = await ChatMessage.find({ workspace: workspaceId })
                .sort({ createdAt: -1 }) // Get newest first
                .skip((page - 1) * limit)
                .limit(limit)
                .lean();

            const total = await ChatMessage.countDocuments({ workspace: workspaceId });

            return res.status(200).json({
                success: true,
                data: {
                    // Reverse the array so the oldest in the batch renders at the top
                    data: messages.reverse().map((m: any) => ({
                        id: m._id.toString(),
                        workspaceId: m.workspace?.toString(),
                        sender: m.sender?.toString(),
                        senderName: m.senderName,
                        content: m.content,
                        createdAt: m.createdAt?.toISOString?.() || m.createdAt,
                    })),
                    pagination: {
                        page,
                        limit,
                        total,
                        totalPages: Math.ceil(total / limit),
                    },
                },
            });
        } catch (error: any) {
            console.error('Error fetching messages:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to fetch messages' });
        }
    }

    /**
     * Processes and stores a new message, broadcasts to active socket clients,
     * and handles @mention notification generation.
     */
    async sendMessage(req: Request, res: Response): Promise<any> {
        try {
            const { workspaceId } = req.params;
            const { content } = req.body;
            const userId = getUserId(req);

            if (!workspaceId || !content) {
                return res.status(400).json({ success: false, error: 'Workspace ID and content are required' });
            }

            // Fetch sender metadata for UI display
            const user = await UserModel.findById(userId).select('firstName lastName username email').lean();
            const senderName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || user.email : 'Unknown';

            // Persist the message payload
            const message = await ChatMessage.create({
                workspace: workspaceId,
                sender: userId,
                senderName,
                content,
            });

            const messageData = {
                id: message._id.toString(),
                workspaceId: message.workspace?.toString(),
                sender: message.sender?.toString(),
                senderName: message.senderName,
                content: message.content,
                createdAt: message.createdAt?.toISOString?.() || message.createdAt,
            };

            // ---------------------------
            // Real-Time Socket Dispatch
            // ---------------------------
            try { 
                getIO().to(`workspace:${workspaceId}`).emit('workspace:message', messageData); 
            } catch {}

            // ---------------------------
            // Mention Parsing System
            // ---------------------------
            const mentionPattern = /@(\w+)/g;
            let match;
            while ((match = mentionPattern.exec(content)) !== null) {
                const mentionedUsername = match[1].toLowerCase();
                try {
                    const mentionedUser: any = await UserModel.findOne({ username: mentionedUsername }).lean();
                    
                    // Do not notify if the user mentioned themselves
                    if (mentionedUser && mentionedUser._id.toString() !== userId.toString()) {
                        const prefs = mentionedUser.notificationPrefs || {};
                        
                        // Check if the user is opted-in to mentions
                        if (prefs.inAppAll || prefs.pushMentions || prefs.emailMentions || Object.keys(prefs).length === 0) {
                            
                            await NotificationModel.create({
                                user: mentionedUser._id,
                                sender: userId,
                                workspace: workspaceId,
                                type: 'mention',
                                message: `${senderName} mentioned you in a message: "${content}"`,
                                isRead: false,
                            });
                            
                            // Emit the mention event directly to the specific user's socket
                            try {
                                getIO().to(`user:${mentionedUser._id}`).emit('notification', {
                                    type: 'mention',
                                    message: `${senderName} mentioned you: "${content}"`,
                                });
                            } catch {}
                        }
                    }
                } catch {}
            }

            return res.status(201).json({
                success: true,
                data: messageData,
            });
        } catch (error: any) {
            console.error('Error sending message:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to send message' });
        }
    }
}

export default ChatController;
