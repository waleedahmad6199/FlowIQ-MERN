/**
 * -------------------------------------------------------
 * File: workspace.routes.ts
 *
 * Purpose:
 * Core API endpoints for Workspace lifecycle and member management.
 *
 * Responsibilities:
 * - Define CRUD logic and file upload endpoints scoped to workspaces
 * - Wrap creation and file operations with subscription quota guards
 * - Validate all requests using JWT authentication
 * -------------------------------------------------------
 */
import { Router } from 'express';
import WorkspaceController from '../controllers/workspace.controller';
import WorkspaceFileController from '../controllers/workspace-file.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { checkWorkspaceLimit, checkStorageLimit } from '../middleware/subscription.middleware';
import upload from '../middleware/upload.middleware';

const router = Router();
const workspaceController = new WorkspaceController();
const workspaceFileController = new WorkspaceFileController();

router.use(authenticateToken);

router.post('/', checkWorkspaceLimit, async (req, res) => {
    try {
        await workspaceController.createWorkspace(req, res);
    } catch (error: any) {
        console.error('Error in create workspace route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to create workspace'
        });
    }
});

router.get('/', async (req, res) => {
    try {
        await workspaceController.getWorkspaces(req, res);
    } catch (error: any) {
        console.error('Error in get workspaces route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to fetch workspaces'
        });
    }
});

router.get('/list', async (req, res) => {
    try {
        await workspaceController.getWorkspaces(req, res);
    } catch (error: any) {
        console.error('Error in get workspaces route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to fetch workspaces'
        });
    }
});

router.get('/:id', async (req, res) => {
    try {
        await workspaceController.getWorkspace(req, res);
    } catch (error: any) {
        console.error('Error in get workspace route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to fetch workspace'
        });
    }
});

router.patch('/update', async (req, res) => {
    try {
        await workspaceController.updateWorkspace(req, res);
    } catch (error: any) {
        console.error('Error in update workspace route:', error.message);
        return res.status(error.statusCode || 400).json({
            error: 'Failed to update workspace'
        });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await workspaceController.deleteWorkspace(req, res);
    } catch (error: any) {
        console.error('Error in delete workspace route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to delete workspace'
        });
    }
});

router.post('/invite', async (req, res) => {
    try {
        await workspaceController.inviteMember(req, res);
    } catch (error: any) {
        console.error('Error in invite member route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to send invitation'
        });
    }
});

router.post('/join', async (req, res) => {
    try {
        await workspaceController.joinWorkspace(req, res);
    } catch (error: any) {
        console.error('Error in join workspace route:', error.message);
        return res.status(error.statusCode || 400).json({
            error: 'Failed to join workspace'
        });
    }
});

router.post('/members/add', async (req, res) => {
    try {
        await workspaceController.addMember(req, res);
    } catch (error: any) {
        console.error('Error in add member route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to add member'
        });
    }
});

router.post('/members/remove', async (req, res) => {
    try {
        await workspaceController.removeMember(req, res);
    } catch (error: any) {
        console.error('Error in remove member route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to remove member'
        });
    }
});

router.get('/:id/members', async (req, res) => {
    try {
        await workspaceController.getMembers(req, res);
    } catch (error: any) {
        console.error('Error in get members route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to fetch members'
        });
    }
});

router.post('/:workspaceId/files', checkStorageLimit('workspace'), upload.single('file'), async (req, res) => {
    await workspaceFileController.uploadFile(req, res);
});

router.get('/:workspaceId/files', async (req, res) => {
    await workspaceFileController.listFiles(req, res);
});

router.get('/files/download/:fileId', async (req, res) => {
    await workspaceFileController.downloadFile(req, res);
});

router.delete('/files/:fileId', async (req, res) => {
    await workspaceFileController.deleteFile(req, res);
});

router.post('/transfer-ownership', async (req, res) => {
    try {
        await workspaceController.transferOwnership(req, res);
    } catch (error: any) {
        console.error('Error in transfer ownership route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to transfer ownership'
        });
    }
});

router.patch('/membership', async (req, res) => {
    try {
        await workspaceController.updateMembership(req, res);
    } catch (error: any) {
        console.error('Error in update membership route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to update membership'
        });
    }
});

export default router;
