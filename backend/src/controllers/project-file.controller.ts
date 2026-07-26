/**
 * -------------------------------------------------------
 * File: project-file.controller.ts
 *
 * Purpose:
 * HTTP handlers for file uploads, listing, downloading, and deletion for projects.
 *
 * Responsibilities:
 * - Handle file persistence metadata via MongoDB
 * - Integrate with Subscription Service to manage storage limits
 * - Log activity history for auditing file changes
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import ProjectFileModel from '../schemas/project-file.schema';
import ProjectModel from '../schemas/project.schema';
import { UserModel } from '../schemas/user.schema';
import { getIO } from '../services/socket.io';
import { logActivity } from '../services/activity.service';
import { subscriptionService } from '../services/subscription.service';

function getUserId(req: Request): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId((req.user as any).id);
}

const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

export class ProjectFileController {
    
    /**
     * Uploads a file, updates storage usage, and emits an event.
     */
    async uploadFile(req: Request, res: Response): Promise<any> {
        try {
            const { projectId } = req.params;
            const userId = getUserId(req);

            if (!req.file) {
                return res.status(400).json({ success: false, error: 'No file provided' });
            }

            const file = await ProjectFileModel.create({
                project: projectId,
                uploadedBy: userId,
                originalName: req.file.originalname,
                storedName: req.file.filename,
                mimeType: req.file.mimetype,
                size: req.file.size,
            });

            // Handle subscription quota update
            try {
                const project = await ProjectModel.findById(projectId).select('workspace').lean().exec();
                const user = await UserModel.findById(userId).select('email').lean().exec();
                const email = (user as any)?.email;
                const wsId = (project as any)?.workspace;
                if (wsId) {
                    await subscriptionService.addWorkspaceStorage(userId, req.file.size, email);
                } else {
                    await subscriptionService.addPersonalStorage(userId, req.file.size, email);
                }
            } catch {}

            const fileData = {
                id: file._id.toString(),
                projectId,
                uploadedBy: userId.toString(),
                originalName: file.originalName,
                mimeType: file.mimeType,
                size: file.size,
                createdAt: file.createdAt?.toISOString?.() || file.createdAt,
            };

            try { getIO().to(`project:${projectId}`).emit('project:file-uploaded', fileData); } catch {}

            logActivity({
                entityType: 'project_file',
                entityId: file._id,
                entityName: file.originalName,
                action: 'uploaded',
                user: userId,
                project: projectId,
                details: `${file.originalName} (${(file.size / 1024).toFixed(1)} KB)`,
            }).catch(() => {});

            return res.status(201).json({ success: true, data: fileData });
        } catch (error: any) {
            console.error('Error uploading file:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to upload file' });
        }
    }

    /**
     * Retrieves the file registry for a project.
     */
    async listFiles(req: Request, res: Response): Promise<any> {
        try {
            const { projectId } = req.params;
            const files: any = await ProjectFileModel.find({ project: projectId })
                .populate('uploadedBy', 'firstName lastName username email')
                .sort({ createdAt: -1 })
                .lean();

            const data = files.map((f: any) => ({
                id: f._id.toString(),
                projectId: f.project?.toString(),
                uploadedBy: {
                    id: f.uploadedBy?._id?.toString() || f.uploadedBy?.toString(),
                    name: f.uploadedBy ? `${f.uploadedBy.firstName || ''} ${f.uploadedBy.lastName || ''}`.trim() || f.uploadedBy.username || f.uploadedBy.email || 'Unknown' : 'Unknown',
                },
                originalName: f.originalName,
                mimeType: f.mimeType,
                size: f.size,
                createdAt: f.createdAt?.toISOString?.() || f.createdAt,
            }));

            return res.status(200).json({ success: true, data });
        } catch (error: any) {
            console.error('Error listing files:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to list files' });
        }
    }

    /**
     * Streams the file binary to the client for download.
     */
    async downloadFile(req: Request, res: Response): Promise<any> {
        try {
            const { fileId } = req.params;
            const userId = getUserId(req);
            const file: any = await ProjectFileModel.findById(fileId).lean();
            if (!file) {
                return res.status(404).json({ success: false, error: 'File not found' });
            }

            const filePath = path.join(uploadsDir, file.storedName);
            if (!fs.existsSync(filePath)) {
                return res.status(404).json({ success: false, error: 'File not found on disk' });
            }

            logActivity({
                entityType: 'project_file',
                entityId: file._id,
                entityName: file.originalName,
                action: 'downloaded',
                user: userId,
                project: file.project?.toString?.() || file.project,
                details: file.originalName,
            }).catch(() => {});

            res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
            res.setHeader('Content-Disposition', `inline; filename="${file.originalName}"`);
            return res.sendFile(filePath);
        } catch (error: any) {
            console.error('Error downloading file:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to download file' });
        }
    }

    /**
     * Reclaims storage and purges the file from disk and database.
     */
    async deleteFile(req: Request, res: Response): Promise<any> {
        try {
            const { fileId } = req.params;
            const userId = getUserId(req);

            const file: any = await ProjectFileModel.findById(fileId);
            if (!file) {
                return res.status(404).json({ success: false, error: 'File not found' });
            }

            const filePath = path.join(uploadsDir, file.storedName);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }

            await ProjectFileModel.findByIdAndDelete(fileId);

            // Reclaim storage quota
            try {
                const project = await ProjectModel.findById(file.project).select('workspace').lean().exec();
                const wsId = (project as any)?.workspace;
                if (wsId) {
                    await subscriptionService.removeWorkspaceStorage(userId, file.size);
                } else {
                    await subscriptionService.removePersonalStorage(userId, file.size);
                }
            } catch {}

            logActivity({
                entityType: 'project_file',
                entityId: file._id,
                entityName: file.originalName,
                action: 'deleted',
                user: userId,
                project: file.project?.toString?.() || file.project,
                details: file.originalName,
            }).catch(() => {});

            try { getIO().to(`project:${file.project}`).emit('project:file-deleted', { fileId }); } catch {}

            return res.status(200).json({ success: true, message: 'File deleted successfully' });
        } catch (error: any) {
            console.error('Error deleting file:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to delete file' });
        }
    }
}

export default ProjectFileController;
