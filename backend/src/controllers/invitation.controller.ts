/**
 * -------------------------------------------------------
 * File: invitation.controller.ts
 *
 * Purpose:
 * Manages the lifecycle of workspace invitations.
 *
 * Responsibilities:
 * - Validate invite creation against blocks, duplicates, and existing memberships
 * - Emit real-time notifications for pending, accepted, and rejected invites
 * - Manage database status updates for the Invitation schema
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { InvitationModel } from '../schemas/invitation.schema';
import WorkspaceSchema from '../schemas/workspace.schema';
import { UserModel } from '../schemas/user.schema';
import { BlockedUserModel } from '../schemas/blocked-user.schema';
import NotificationModel from '../schemas/notification.schema';
import { getIO } from '../services/socket.io';

/**
 * Extracts the user ID from the authenticated request payload.
 */
function getUserId(req: Request): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId((req.user as any).id);
}

const WorkspaceModel = mongoose.models['Workspace'] ?? mongoose.model('Workspace', WorkspaceSchema);

export class InvitationController {
    
    /**
     * Issues a new workspace invitation to a user via email or username.
     * Prevents invitations if users are blocked or already members.
     */
    async createInvitation(req: Request, res: Response): Promise<any> {
        try {
            const { workspaceId, email, username } = req.body;

            if (!workspaceId || !email || !username) {
                return res.status(400).json({ success: false, error: 'Workspace ID, email, and username are all required' });
            }

            const query: any = { email, username };

            // ---------------------------
            // Validation & Guards
            // ---------------------------
            const invitee = await UserModel.findOne(query).exec();
            if (!invitee) {
                return res.status(404).json({ success: false, error: 'User not found' });
            }

            // Check if there is a block between the inviter and invitee
            const blocked = await BlockedUserModel.findOne({
                $or: [
                    { blocker: invitee._id, blocked: getUserId(req) },
                    { blocker: getUserId(req), blocked: invitee._id }
                ]
            }).exec();
            if (blocked) {
                return res.status(403).json({ success: false, error: 'Cannot send invitation due to user block' });
            }

            const workspace = await WorkspaceModel.findById(workspaceId).exec();
            if (!workspace) {
                return res.status(404).json({ success: false, error: 'Workspace not found' });
            }

            const alreadyMember = workspace.members?.some(
                (m: any) => m.userRef?.toString() === invitee._id.toString()
            );
            if (alreadyMember) {
                return res.status(409).json({ success: false, error: 'User is already a member of this workspace' });
            }

            const existingPending = await InvitationModel.findOne({
                workspace: workspaceId,
                invitee: invitee._id,
                status: 'pending'
            }).exec();
            if (existingPending) {
                return res.status(409).json({ success: false, error: 'An invitation has already been sent to this user' });
            }

            // ---------------------------
            // Execution
            // ---------------------------
            const inviterId = getUserId(req);

            const invitation = await InvitationModel.create({
                workspace: workspaceId,
                inviter: inviterId,
                invitee: invitee._id,
                status: 'pending'
            });

            await NotificationModel.create({
                user: invitee._id,
                sender: inviterId,
                workspace: workspaceId,
                type: 'workspace_invite',
                message: `You have been invited to join workspace "${workspace.name}"`,
                isRead: false
            });

            try {
                getIO().to(`user:${invitee._id}`).emit('notification', {
                    type: 'workspace_invite',
                    message: `You have been invited to join workspace "${workspace.name}"`
                });
            } catch {}

            return res.status(201).json({
                success: true,
                message: 'Invitation sent successfully',
                data: {
                    id: invitation._id.toString(),
                    workspace: { id: workspaceId, name: workspace.name },
                    status: 'pending'
                }
            });
        } catch (error: any) {
            console.error('Error creating invitation:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to send invitation' });
        }
    }

    /**
     * Marks an invitation as accepted and appends the user to the workspace members array.
     */
    async acceptInvitation(req: Request, res: Response): Promise<any> {
        try {
            const { id } = req.params;
            const userId = getUserId(req);

            const invitation = await InvitationModel.findById(id).populate('workspace').populate('inviter', 'username email firstName lastName').exec();
            if (!invitation) {
                return res.status(404).json({ success: false, error: 'Invitation not found' });
            }

            if (invitation.invitee.toString() !== userId.toString()) {
                return res.status(403).json({ success: false, error: 'This invitation is not for you' });
            }

            if (invitation.status !== 'pending') {
                return res.status(400).json({ success: false, error: `Invitation has already been ${invitation.status}` });
            }

            invitation.status = 'accepted';
            await invitation.save();

            const workspaceId = (invitation.workspace as any)._id?.toString() || (invitation.workspace as any).toString();
            await WorkspaceModel.findByIdAndUpdate(workspaceId, {
                $addToSet: { members: { userRef: userId, role: (invitation as any).role || 'member', status: 'active', createdAt: new Date() } }
            }).exec();

            const inviterName = `${(invitation.inviter as any).firstName || ''} ${(invitation.inviter as any).lastName || ''}`.trim() || (invitation.inviter as any).username || (invitation.inviter as any).email || 'Someone';
            const workspaceName = (invitation.workspace as any).name || 'the workspace';

            await NotificationModel.create({
                user: invitation.inviter,
                sender: userId,
                workspace: workspaceId,
                type: 'invitation_response',
                message: `${inviterName} accepted your invitation to join workspace "${workspaceName}"`,
                isRead: false
            });

            try {
                getIO().to(`user:${invitation.inviter}`).emit('notification', {
                    type: 'invitation_response',
                    message: `${inviterName} accepted your invitation to join workspace "${workspaceName}"`
                });
                getIO().to(`workspace:${workspaceId}`).emit('workspace:member-added', { userId: userId.toString() });
                
                const { logActivity } = await import('../services/activity.service');
                await logActivity({
                    entityType: 'workspace_member',
                    entityId: userId,
                    entityName: (user as any).username || (user as any).email,
                    action: 'member added',
                    user: userId,
                    workspace: workspaceId,
                    details: 'Joined via invitation'
                });
            } catch {}

            return res.status(200).json({ success: true, message: 'Invitation accepted, you have joined the workspace' });
        } catch (error: any) {
            console.error('Error accepting invitation:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to accept invitation' });
        }
    }

    /**
     * Marks an invitation as rejected.
     */
    async rejectInvitation(req: Request, res: Response): Promise<any> {
        try {
            const { id } = req.params;
            const userId = getUserId(req);

            const invitation = await InvitationModel.findById(id).populate('workspace').populate('inviter', 'username email firstName lastName').exec();
            if (!invitation) {
                return res.status(404).json({ success: false, error: 'Invitation not found' });
            }

            if (invitation.invitee.toString() !== userId.toString()) {
                return res.status(403).json({ success: false, error: 'This invitation is not for you' });
            }

            if (invitation.status !== 'pending') {
                return res.status(400).json({ success: false, error: `Invitation has already been ${invitation.status}` });
            }

            invitation.status = 'rejected';
            await invitation.save();

            const workspaceName = (invitation.workspace as any).name || 'the workspace';

            await NotificationModel.create({
                user: invitation.inviter,
                sender: userId,
                workspace: (invitation.workspace as any)._id?.toString() || (invitation.workspace as any).toString(),
                type: 'invitation_response',
                message: `A user rejected your invitation to join workspace "${workspaceName}"`,
                isRead: false
            });

            try {
                getIO().to(`user:${invitation.inviter}`).emit('notification', {
                    type: 'invitation_response',
                    message: `A user rejected your invitation to join workspace "${workspaceName}"`
                });
            } catch {}

            return res.status(200).json({ success: true, message: 'Invitation rejected' });
        } catch (error: any) {
            console.error('Error rejecting invitation:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to reject invitation' });
        }
    }

    /**
     * Fetches all pending invitations targeted at the authenticated user.
     */
    async getPendingInvitations(req: Request, res: Response): Promise<any> {
        try {
            const userId = getUserId(req);

            const invitations = await InvitationModel.find({ invitee: userId, status: 'pending' })
                .populate('workspace', 'name')
                .populate('inviter', 'firstName lastName username email')
                .sort({ createdAt: -1 })
                .exec();

            const data = invitations.map((inv: any) => ({
                id: inv._id.toString(),
                workspaceId: inv.workspace?._id?.toString() || inv.workspace?.toString(),
                workspaceName: inv.workspace?.name || 'Unknown',
                inviter: {
                    id: inv.inviter?._id?.toString() || inv.inviter?.toString(),
                    name: [inv.inviter?.firstName, inv.inviter?.lastName].filter(Boolean).join(' ') || inv.inviter?.username || inv.inviter?.email || 'Unknown'
                },
                status: inv.status,
                createdAt: inv.createdAt?.toISOString?.() || inv.createdAt
            }));

            return res.status(200).json({ success: true, data });
        } catch (error: any) {
            console.error('Error getting pending invitations:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to get invitations' });
        }
    }
}

export default InvitationController;
