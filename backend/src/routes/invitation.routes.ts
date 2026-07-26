/**
 * -------------------------------------------------------
 * File: invitation.routes.ts
 *
 * Purpose:
 * Route definitions for managing workspace and project invitations.
 *
 * Responsibilities:
 * - Handle endpoints for creating, retrieving, accepting, and rejecting invites
 * - Enforce JWT validation for all invitation operations
 * - Delegate logic to the InvitationController
 * -------------------------------------------------------
 */
import { Router } from 'express';
import InvitationController from '../controllers/invitation.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();
const invitationController = new InvitationController();

router.use(authenticateToken);

router.post('/', async (req, res) => {
    try {
        await invitationController.createInvitation(req, res);
    } catch (error: any) {
        console.error('Error in create invitation route:', error.message);
        return res.status(500).json({ success: false, error: 'Failed to send invitation' });
    }
});

router.get('/pending', async (req, res) => {
    try {
        await invitationController.getPendingInvitations(req, res);
    } catch (error: any) {
        console.error('Error in get pending invitations route:', error.message);
        return res.status(500).json({ success: false, error: 'Failed to get invitations' });
    }
});

router.post('/:id/accept', async (req, res) => {
    try {
        await invitationController.acceptInvitation(req, res);
    } catch (error: any) {
        console.error('Error in accept invitation route:', error.message);
        return res.status(500).json({ success: false, error: 'Failed to accept invitation' });
    }
});

router.post('/:id/reject', async (req, res) => {
    try {
        await invitationController.rejectInvitation(req, res);
    } catch (error: any) {
        console.error('Error in reject invitation route:', error.message);
        return res.status(500).json({ success: false, error: 'Failed to reject invitation' });
    }
});

export default router;
