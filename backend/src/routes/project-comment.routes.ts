/**
 * -------------------------------------------------------
 * File: project-comment.routes.ts
 *
 * Purpose:
 * API endpoints for managing project-level discussion threads.
 *
 * Responsibilities:
 * - Route comment creation and retrieval logic to ProjectCommentController
 * - Secure endpoints with JWT middleware
 * -------------------------------------------------------
 */
import { Router } from 'express';
import ProjectCommentController from '../controllers/project-comment.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();
const projectCommentController = new ProjectCommentController();

router.use(authenticateToken);

router.post('/', async (req, res) => {
    await projectCommentController.addComment(req, res);
});

router.get('/:projectId', async (req, res) => {
    await projectCommentController.getComments(req, res);
});

export default router;
