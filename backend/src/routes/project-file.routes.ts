/**
 * -------------------------------------------------------
 * File: project-file.routes.ts
 *
 * Purpose:
 * Routes for uploading, viewing, and deleting project attachments.
 *
 * Responsibilities:
 * - Enforce storage limit checks via middleware before processing uploads
 * - Utilize Multer for handling multipart/form-data
 * - Direct HTTP calls to the ProjectFileController
 * -------------------------------------------------------
 */
import { Router } from 'express';
import ProjectFileController from '../controllers/project-file.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { checkStorageLimit } from '../middleware/subscription.middleware';
import ProjectModel from '../schemas/project.schema';
import upload from '../middleware/upload.middleware';

const router = Router();
const projectFileController = new ProjectFileController();

router.use(authenticateToken);

router.post('/:projectId/files', async (req, res, next) => {
    try {
        const project = await ProjectModel.findById(req.params.projectId).select('workspace').lean().exec();
        const scope = (project as any)?.workspace ? 'workspace' : 'personal';
        return checkStorageLimit(scope)(req, res, next);
    } catch { next(); }
}, upload.single('file'), async (req, res) => {
    await projectFileController.uploadFile(req, res);
});

router.get('/:projectId/files', async (req, res) => {
    await projectFileController.listFiles(req, res);
});

router.get('/files/download/:fileId', async (req, res) => {
    await projectFileController.downloadFile(req, res);
});

router.delete('/files/:fileId', async (req, res) => {
    await projectFileController.deleteFile(req, res);
});

export default router;
