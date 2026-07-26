/**
 * -------------------------------------------------------
 * File: project-comment.controller.ts
 *
 * Purpose:
 * HTTP handlers for adding and retrieving comments within projects.
 *
 * Responsibilities:
 * - Insert new comments linked to specific projects
 * - Emit socket events to update active clients
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import ProjectCommentModel from '../schemas/project-comment.schema';
import ProjectModel from '../schemas/project.schema';
import { UserModel } from '../schemas/user.schema';
import { getIO } from '../services/socket.io';

function getUserId(req: Request): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId((req.user as any).id);
}

export class ProjectCommentController {
    
    /**
     * Appends a new comment to a project discussion.
     */
    async addComment(req: Request, res: Response): Promise<any> {
        try {
            const { projectId, content } = req.body;
            const userId = getUserId(req);

            if (!projectId || !content) {
                return res.status(400).json({ success: false, error: 'Project ID and content are required' });
            }

            const project = await ProjectModel.findById(projectId).lean();
            if (!project) {
                return res.status(404).json({ success: false, error: 'Project not found' });
            }

            const comment = await ProjectCommentModel.create({
                project: projectId,
                author: userId,
                content,
            });

            const user: any = await UserModel.findById(userId).select('firstName lastName email').lean();
            const userName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email || 'Unknown' : 'Unknown';

            const commentData = {
                id: comment._id.toString(),
                projectId,
                userId: userId.toString(),
                userName,
                content,
                createdAt: comment.createdAt?.toISOString?.() || comment.createdAt,
            };

            // Dispatch to real-time clients in the project room
            try { getIO().to(`project:${projectId}`).emit('project:comment-added', commentData); } catch {}

            return res.status(201).json({ success: true, data: commentData });
        } catch (error: any) {
            console.error('Error adding comment:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to add comment' });
        }
    }

    /**
     * Retrieves all comments for a specific project.
     */
    async getComments(req: Request, res: Response): Promise<any> {
        try {
            const projectId = req.params.projectId;
            const comments: any = await ProjectCommentModel.find({ project: projectId })
                .populate('author', 'firstName lastName email')
                .sort({ createdAt: -1 })
                .lean();

            const data = comments.map((c: any) => ({
                id: c._id.toString(),
                projectId,
                userId: c.author?._id?.toString() || c.author?.toString() || '',
                userName: c.author ? `${c.author.firstName || ''} ${c.author.lastName || ''}`.trim() || c.author.email || 'Unknown' : 'Unknown',
                content: c.content,
                createdAt: c.createdAt?.toISOString?.() || c.createdAt,
            }));

            return res.status(200).json({ success: true, data });
        } catch (error: any) {
            console.error('Error fetching comments:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to fetch comments' });
        }
    }
}

export default ProjectCommentController;
