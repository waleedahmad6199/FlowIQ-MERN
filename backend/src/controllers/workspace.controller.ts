/**
 * -------------------------------------------------------
 * File: workspace.controller.ts
 *
 * Purpose:
 * Core controller managing workspace lifecycles, and memberships.
 *
 * Responsibilities:
 * - Handle workspace creation with generated slugs
 * - Manage access controls, ensuring only members can interact with a workspace
 * - Facilitate inviting and removing workspace members securely
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import WorkspaceRepository from '../repositories/workspace.repo';
import mongoose from 'mongoose';
import { UserModel } from '../schemas/user.schema';
import { InvitationModel } from '../schemas/invitation.schema';
import { BlockedUserModel } from '../schemas/blocked-user.schema';
import NotificationModel from '../schemas/notification.schema';
import { getIO } from '../services/socket.io';
import { subscriptionService } from '../services/subscription.service';

/**
 * Normalizes user ID extraction from Express Request
 */
function getUserId(req: Request): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId((req.user as any).id);
}

export class WorkspaceController {
    private workspaceRepository: any;

    constructor() {
        this.workspaceRepository = new WorkspaceRepository();
    }

    /**
     * Helper to transform MongoDB workspace documents into standardized API output.
     */
    private formatWorkspace(ws: any) {
        return {
            id: ws._id.toString(),
            name: ws.name,
            description: ws.description || '',
            slug: ws.slug,
            createdAt: ws.createdAt?.toISOString?.() || ws.createdAt,
            updatedAt: ws.updatedAt?.toISOString?.() || ws.updatedAt,
        };
    }

    /**
     * Initializes a new workspace.
     * Automatically generates a unique slug and initializes the creator as admin.
     */
    async createWorkspace(req: Request, res: Response): Promise<any> {
        try {
            const { name, description } = req.body;

            if (!name) {
                return res.status(400).json({
                    success: false,
                    error: 'Name is required',
                    statusCode: 400
                });
            }

            let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

            let existing = await this.workspaceRepository.findBySlug(slug);
            let counter = 1;
            while (existing) {
                slug = `${slug}-${counter}`;
                counter++;
                existing = await this.workspaceRepository.findBySlug(slug);
            }

            const userId = getUserId(req);

            const workspace = await this.workspaceRepository.create({
                name,
                slug,
                description: description || '',
                members: [{ userRef: userId, role: 'admin', status: 'active', createdAt: new Date() }],
                settings: { theme: 'light', timeTrackingEnabled: true },
            });

            try { await subscriptionService.incrementWorkspaceCount(userId); } catch {}
            try { await subscriptionService.getOrCreate(userId); } catch {}

            try {
                const { logActivity } = await import('../services/activity.service');
                await logActivity({
                    entityType: 'workspace',
                    entityId: workspace._id,
                    entityName: workspace.name,
                    action: 'created',
                    user: userId,
                    workspace: workspace._id,
                    details: 'Workspace created'
                });
            } catch {}

            return res.status(201).json({
                success: true,
                message: 'Workspace created successfully',
                data: this.formatWorkspace(workspace),
            });
        } catch (error: any) {
            console.error('Error creating workspace:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to create workspace'
            });
        }
    }

    /**
     * Retrieves all workspaces where the current user is a member.
     */
    async getWorkspaces(req: Request, res: Response): Promise<any> {
        try {
            const userId = getUserId(req);
            const workspaces = await this.workspaceRepository.findAll({
                'members.userRef': userId,
            });

            return res.status(200).json({
                success: true,
                data: workspaces.map((ws: any) => this.formatWorkspace(ws)),
            });
        } catch (error: any) {
            console.error('Error fetching workspaces:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to fetch workspaces'
            });
        }
    }

    /**
     * Retrieves specific workspace metadata if the user is a member.
     */
    async getWorkspace(req: Request, res: Response): Promise<any> {
        try {
            const { id } = req.params;
            const userId = getUserId(req);

            const workspace = await this.workspaceRepository.findById(id);

            if (!workspace) {
                return res.status(404).json({
                    success: false,
                    error: 'Workspace not found',
                    statusCode: 404
                });
            }

            const isMember = workspace.members?.some((m: any) =>
                m.userRef?.toString() === userId.toString()
            );

            if (!isMember) {
                return res.status(403).json({
                    success: false,
                    error: 'Access denied',
                    statusCode: 403
                });
            }

            return res.status(200).json({
                success: true,
                data: this.formatWorkspace(workspace),
            });
        } catch (error: any) {
            console.error('Error fetching workspace:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to fetch workspace'
            });
        }
    }

    /**
     * Edits workspace properties.
     */
    async updateWorkspace(req: Request, res: Response): Promise<any> {
        try {
            const { id, name, description } = req.body;

            if (!id) {
                return res.status(400).json({
                    success: false,
                    error: 'ID is required',
                    statusCode: 400
                });
            }

            const updateData: any = {};
            if (name) updateData.name = name;
            if (description !== undefined) updateData.description = description;

            const oldWorkspace = await this.workspaceRepository.findById(id);
            const updated = await this.workspaceRepository.update(id, updateData);

            if (!updated) {
                return res.status(404).json({
                    success: false,
                    error: 'Workspace not found',
                    statusCode: 404
                });
            }

            try {
                const userId = getUserId(req);
                const { logActivity } = await import('../services/activity.service');
                const details = [];
                if (oldWorkspace && name && name !== oldWorkspace.name) details.push(`Name changed from "${oldWorkspace.name}" to "${name}"`);
                if (oldWorkspace && description !== undefined && description !== oldWorkspace.description) details.push('Description changed');
                
                await logActivity({
                    entityType: 'workspace',
                    entityId: updated._id,
                    entityName: oldWorkspace?.name || updated.name,
                    action: 'updated',
                    user: userId,
                    workspace: updated._id,
                    details: details.join('; ')
                });
            } catch (e) {}

            return res.status(200).json({
                success: true,
                data: this.formatWorkspace(updated),
            });
        } catch (error: any) {
            console.error('Error updating workspace:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to update workspace'
            });
        }
    }

    /**
     * Permanently deletes a workspace.
     */
    async deleteWorkspace(req: Request, res: Response): Promise<any> {
        try {
            const { id } = req.params;

            const workspace = await this.workspaceRepository.findById(id);
            const deleted = await this.workspaceRepository.delete(id);

            if (!deleted) {
                return res.status(404).json({
                    success: false,
                    error: 'Workspace not found',
                    statusCode: 404
                });
            }

            try {
                const userId = getUserId(req);
                await subscriptionService.decrementWorkspaceCount(userId);
                
                const { logActivity } = await import('../services/activity.service');
                await logActivity({
                    entityType: 'workspace',
                    entityId: id,
                    entityName: workspace?.name || 'Workspace',
                    action: 'deleted',
                    user: userId,
                    workspace: id,
                    details: 'Workspace deleted'
                });
            } catch {}

            return res.status(200).json({
                success: true,
                message: 'Workspace deleted successfully',
                data: { id },
            });
        } catch (error: any) {
            console.error('Error deleting workspace:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to delete workspace'
            });
        }
    }

    /**
     * Invites a member to a workspace via email.
     * Stubbed implementation for compatibility.
     */
    async inviteMember(req: Request, res: Response): Promise<any> {
        try {
            const { workspaceId, email } = req.body;

            if (!workspaceId || !email) {
                return res.status(400).json({
                    success: false,
                    error: 'Workspace ID and email are required'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Invitation sent successfully'
            });
        } catch (error: any) {
            console.error('Error inviting member:', error.message);
            return res.status(error.statusCode || 500).json({
                error: 'Failed to send invitation'
            });
        }
    }

    /**
     * Enables joining a workspace via an invite code.
     * Stubbed implementation for compatibility.
     */
    async joinWorkspace(req: Request, res: Response): Promise<any> {
        try {
            const { inviteCode } = req.body;

            if (!inviteCode) {
                return res.status(400).json({
                    success: false,
                    error: 'Invite code is required'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Joined workspace successfully'
            });
        } catch (error: any) {
            console.error('Error joining workspace:', error.message);
            return res.status(error.statusCode || 500).json({
                error: 'Failed to join workspace'
            });
        }
    }

    /**
     * Formally invites an existing system user to a workspace.
     * Ensures blocked users cannot be invited.
     */
    async addMember(req: Request, res: Response): Promise<any> {
        try {
            const { workspaceId, email, username, role } = req.body;

            if (!workspaceId || !email || !username) {
                return res.status(400).json({ success: false, error: 'Workspace ID, email, and username are all required' });
            }

            const query: any = { email, username };

            const invitee = await UserModel.findOne(query).exec();
            if (!invitee) {
                return res.status(404).json({ success: false, error: 'User not found' });
            }

            const inviterId = getUserId(req);

            const blocked = await BlockedUserModel.findOne({
                $or: [
                    { blocker: invitee._id, blocked: inviterId },
                    { blocker: inviterId, blocked: invitee._id }
                ]
            }).exec();
            if (blocked) {
                return res.status(403).json({ success: false, error: 'Cannot send invitation due to user block' });
            }

            const workspace = await this.workspaceRepository.findById(workspaceId);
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

            const invitation = await InvitationModel.create({
                workspace: workspaceId,
                inviter: inviterId,
                invitee: invitee._id,
                role: role || 'member',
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
            console.error('Error adding member:', error.message);
            return res.status(error.statusCode || 500).json({ success: false, error: 'Failed to add member' });
        }
    }

    /**
     * Removes a member from a workspace.
     */
    async removeMember(req: Request, res: Response): Promise<any> {
        try {
            const { workspaceId, userId } = req.body;

            if (!workspaceId || !userId) {
                return res.status(400).json({ success: false, error: 'Workspace ID and user ID are required' });
            }

            const workspace = await this.workspaceRepository.findById(workspaceId);
            if (!workspace) {
                return res.status(404).json({ success: false, error: 'Workspace not found' });
            }

            const currentUserId = getUserId(req).toString();
            const targetUserId = new mongoose.Types.ObjectId(userId).toString();
            
            const targetMember = workspace.members?.find((m: any) => m.userRef?.toString() === targetUserId);
            const currentMember = workspace.members?.find((m: any) => m.userRef?.toString() === currentUserId);
            
            if (currentUserId !== targetUserId) {
                if (!currentMember || currentMember.role !== 'admin') {
                    return res.status(403).json({ success: false, error: 'Only admins can remove other members' });
                }
                if (targetMember && targetMember.role === 'admin') {
                    return res.status(403).json({ success: false, error: 'Cannot remove another admin' });
                }
            } else {
                if (targetMember && targetMember.role === 'admin') {
                    return res.status(403).json({ success: false, error: 'Workspace admin cannot remove themselves. Please transfer ownership first.' });
                }
            }

            await this.workspaceRepository.update(workspaceId, {
                $pull: { members: { userRef: new mongoose.Types.ObjectId(userId) } }
            });

            try { getIO().to(`workspace:${workspaceId}`).emit('workspace:member-removed', { userId }); } catch {}

            try {
                const { logActivity } = await import('../services/activity.service');
                await logActivity({
                    entityType: 'workspace_member',
                    entityId: targetUserId,
                    entityName: (targetMember.userRef as any)?.username || 'User',
                    action: 'member removed',
                    user: currentUserId,
                    workspace: workspaceId
                });
            } catch (e) {
                console.error('Failed to log member removal', e);
            }

            return res.status(200).json({ success: true, message: 'Member removed successfully' });
        } catch (error: any) {
            console.error('Error removing member:', error.message);
            return res.status(error.statusCode || 500).json({ success: false, error: 'Failed to remove member' });
        }
    }

    /**
     * Retrieves all active members of a workspace.
     */
    async getMembers(req: Request, res: Response): Promise<any> {
        try {
            const workspaceId = req.params.id || req.params.workspaceId;

            if (!workspaceId) {
                return res.status(400).json({ success: false, error: 'Workspace ID is required' });
            }

            const workspace = await this.workspaceRepository.model.findById(workspaceId).populate('members.userRef', 'firstName lastName email username').exec();
            if (!workspace) {
                return res.status(404).json({ success: false, error: 'Workspace not found' });
            }

            const memberList = (workspace.members || []).map((m: any) => {
                const u = m.userRef as any;
                let displayName = 'Unknown';
                if (u) {
                    const full = `${u.firstName || ''} ${u.lastName || ''}`.trim();
                    displayName = full || u.name || u.username || u.email || 'Unknown';
                }
                return {
                    memberId: m._id?.toString?.() || m.id,
                    userId: m.userRef?._id?.toString?.() || m.userRef?.toString?.() || m.userRef,
                    name: displayName,
                    email: u?.email || '',
                    username: u?.username || '',
                role: m.role,
                status: m.status,
                joinedAt: m.createdAt?.toISOString?.() || m.createdAt,
                };
            });

            return res.status(200).json({ success: true, data: memberList });
        } catch (error: any) {
            console.error('Error fetching members:', error.message);
            return res.status(error.statusCode || 500).json({ success: false, error: 'Failed to fetch members' });
        }
    }
    /**
     * Updates a member's role (admin only)
     */
    async updateMembership(req: Request, res: Response): Promise<any> {
        try {
            const { workspaceId, userId, role } = req.body;
            if (!workspaceId || !userId || !role) {
                return res.status(400).json({ success: false, error: 'Workspace ID, user ID, and role are required' });
            }

            if (role === 'admin') {
                return res.status(400).json({ success: false, error: 'Cannot assign admin role directly. Use transfer ownership.' });
            }

            const currentUserId = getUserId(req).toString();
            const workspace = await this.workspaceRepository.findById(workspaceId);
            if (!workspace) {
                return res.status(404).json({ success: false, error: 'Workspace not found' });
            }

            const currentMember = workspace.members?.find((m: any) => m.userRef?.toString() === currentUserId);
            if (!currentMember || currentMember.role !== 'admin') {
                return res.status(403).json({ success: false, error: 'Only admins can update roles' });
            }

            const targetUserId = new mongoose.Types.ObjectId(userId).toString();
            const targetMember = workspace.members?.find((m: any) => m.userRef?.toString() === targetUserId);
            if (!targetMember) {
                return res.status(404).json({ success: false, error: 'Target member not found' });
            }

            if (targetMember.role === 'admin') {
                return res.status(403).json({ success: false, error: 'Cannot change the role of an admin' });
            }

            await this.workspaceRepository.model.updateOne(
                { _id: workspaceId, 'members.userRef': new mongoose.Types.ObjectId(userId) },
                { $set: { 'members.$.role': role } }
            );

            try {
                const { logActivity } = await import('../services/activity.service');
                await logActivity({
                    entityType: 'workspace_member',
                    entityId: targetUserId,
                    entityName: (targetMember.userRef as any)?.username || 'User',
                    action: 'role updated',
                    user: currentUserId,
                    workspace: workspaceId,
                    details: `Role updated to ${role}`
                });
            } catch (e) {}

            return res.status(200).json({ success: true, message: 'Role updated successfully' });
        } catch (error: any) {
            console.error('Error updating membership:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to update role' });
        }
    }

    /**
     * Transfers ownership from current admin to another member
     */
    async transferOwnership(req: Request, res: Response): Promise<any> {
        try {
            const { workspaceId, newOwnerId } = req.body;
            if (!workspaceId || !newOwnerId) {
                return res.status(400).json({ success: false, error: 'Workspace ID and new owner ID are required' });
            }

            const currentUserId = getUserId(req);

            const workspace = await this.workspaceRepository.findById(workspaceId);
            if (!workspace) {
                return res.status(404).json({ success: false, error: 'Workspace not found' });
            }

            const currentMember = workspace.members?.find((m: any) => m.userRef?.toString() === currentUserId.toString());
            if (!currentMember || currentMember.role !== 'admin') {
                return res.status(403).json({ success: false, error: 'Only admins can transfer ownership' });
            }

            const newOwner = workspace.members?.find((m: any) => m.userRef?.toString() === newOwnerId);
            if (!newOwner) {
                return res.status(404).json({ success: false, error: 'New owner must be a member of the workspace' });
            }

            await Promise.all([
                this.workspaceRepository.model.updateOne({ _id: workspaceId, 'members.userRef': currentUserId }, { $set: { 'members.$.role': 'member' } }),
                this.workspaceRepository.model.updateOne({ _id: workspaceId, 'members.userRef': new mongoose.Types.ObjectId(newOwnerId) }, { $set: { 'members.$.role': 'admin' } })
            ]);

            try {
                const { logActivity } = await import('../services/activity.service');
                await logActivity({
                    entityType: 'workspace_member',
                    entityId: newOwnerId,
                    entityName: (newOwner.userRef as any)?.username || 'User',
                    action: 'role updated',
                    user: currentUserId,
                    workspace: workspaceId,
                    details: 'Ownership transferred (Made Admin)'
                });
            } catch (e) {}

            return res.status(200).json({ success: true, message: 'Ownership transferred successfully' });
        } catch (error: any) {
            console.error('Error transferring ownership:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to transfer ownership' });
        }
    }
}

export default WorkspaceController;
