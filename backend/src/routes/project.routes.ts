/**
 * -------------------------------------------------------
 * File: project.routes.ts
 *
 * Purpose:
 * Core API endpoints for CRUD operations on Projects.
 *
 * Responsibilities:
 * - Execute subscription limit guards before allowing project creation
 * - Map routes for managing project membership, archiving, and duplication
 * - Enforce JWT validation
 * -------------------------------------------------------
 */
import { Router } from 'express';
import ProjectController from '../controllers/project.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { checkProjectLimit } from '../middleware/subscription.middleware';

const router = Router();
const projectController = new ProjectController();

router.use(authenticateToken);

router.post('/', async (req, res, next) => {
    if (req.body.workspaceId) {
        return checkProjectLimit(req, res, next);
    }
    next();
}, async (req, res) => {
    try {
        await projectController.createProject(req, res);
    } catch (error: any) {
        console.error('Error in create project route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to create project'
        });
    }
});

router.get('/list', async (req, res) => {
    try {
        await projectController.getProjects(req, res);
    } catch (error: any) {
        console.error('Error in get projects route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to fetch projects'
        });
    }
});

router.get('/:id', async (req, res) => {
    try {
        await projectController.getProject(req, res);
    } catch (error: any) {
        console.error('Error in get project route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to fetch project'
        });
    }
});

router.get('/:id/members', async (req, res) => {
    try {
        await projectController.getMembers(req, res);
    } catch (error: any) {
        console.error('Error in get project members route:', error.message);
        return res.status(error.statusCode || 500).json({ error: 'Failed to fetch members' });
    }
});

router.patch('/:id', async (req, res) => {
    try {
        await projectController.updateProject(req, res);
    } catch (error: any) {
        console.error('Error in update project route:', error.message);
        return res.status(error.statusCode || 400).json({
            error: 'Failed to update project'
        });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        await projectController.deleteProject(req, res);
    } catch (error: any) {
        console.error('Error in delete project route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to delete project'
        });
    }
});

router.post('/archive', async (req, res) => {
    try {
        await projectController.archiveProject(req, res);
    } catch (error: any) {
        console.error('Error in archive project route:', error.message);
        return res.status(error.statusCode || 400).json({
            error: 'Failed to archive project'
        });
    }
});

router.post('/duplicate', async (req, res) => {
    try {
        await projectController.duplicateProject(req, res);
    } catch (error: any) {
        console.error('Error in duplicate project route:', error.message);
        return res.status(error.statusCode || 400).json({
            error: 'Failed to duplicate project'
        });
    }
});

router.post('/invite', async (req, res) => {
    try {
        await projectController.inviteMemberToProject(req, res);
    } catch (error: any) {
        console.error('Error in invite member route:', error.message);
        return res.status(error.statusCode || 500).json({
            error: 'Failed to send invitation'
        });
    }
});

router.post('/join', async (req, res) => {
    try {
        await projectController.joinProject(req, res);
    } catch (error: any) {
        console.error('Error in join project route:', error.message);
        return res.status(error.statusCode || 400).json({
            error: 'Failed to join project'
        });
    }
});

export default router;
