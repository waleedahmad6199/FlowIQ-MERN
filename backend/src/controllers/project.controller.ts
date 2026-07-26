/**
 * -------------------------------------------------------
 * File: project.controller.ts
 *
 * Purpose:
 * Core controller managing project lifecycles, configuration, and memberships.
 *
 * Responsibilities:
 * - Handle project creation, optionally triggering AI-assisted task generation
 * - Restrict updates and deletions via access control utilities
 * - Bridge project structures with workspace boundaries
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import ProjectRepository from '../repositories/project.repo';
import { workspaceRepo } from '../repositories/workspace.repo';
import mongoose from 'mongoose';
import { getIO } from '../services/socket.io';
import { UserModel } from '../schemas/user.schema';
import { logActivity } from '../services/activity.service';
import { checkProjectRestricted } from '../utils/project-access';
import ProjectModel from '../schemas/project.schema';
import TaskModel from '../schemas/task.schema';
import { aiService } from '../services/ai.service';
import { subscriptionService } from '../services/subscription.service';

/**
 * Normalizes user ID extraction from Express Request
 */
function getUserId(req: Request): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId((req.user as any).id);
}

export class ProjectController {
    private projectRepository: any;

    constructor() {
        this.projectRepository = new ProjectRepository();
    }

    /**
     * Helper to transform MongoDB project documents into standardized API output.
     */
    private formatProject(project: any) {
        const ws = project.workspace;
        const workspaceName = ws && typeof ws === 'object' && ws.name ? ws.name : '';
        return {
            id: project._id.toString(),
            name: project.name,
            description: project.description || '',
            workspaceId: ws && typeof ws === 'object' ? ws._id?.toString() || '' : ws?.toString() || '',
            workspaceName,
            status: project.status || 'active',
            restricted: !!project.restricted,
            createdBy: project.createdBy?.toString?.() || project.createdBy || null,
            createdAt: project.createdAt?.toISOString?.() || project.createdAt,
            updatedAt: project.updatedAt?.toISOString?.() || project.updatedAt,
        };
    }

    /**
     * Helper to fetch array of workspace IDs that the user is a member of.
     */
    private async getUserWorkspaceIds(userId: mongoose.Types.ObjectId): Promise<mongoose.Types.ObjectId[]> {
        const workspaces = await workspaceRepo.findAll({ 'members.userRef': userId });
        return workspaces.map((ws: any) => ws._id);
    }

    /**
     * Initializes a new project. 
     * If `aiAssist` is true, calls the Groq service to scaffold initial tasks.
     */
    async createProject(req: Request, res: Response): Promise<any> {
        try {
            let { workspaceId, name, description, aiAssist } = req.body;
            const userId = getUserId(req);

            if (!name) {
                return res.status(400).json({
                    success: false,
                    error: 'Name is required',
                    statusCode: 400
                });
            }

            if (aiAssist && !description) {
                return res.status(400).json({
                    success: false,
                    error: 'Description is required when AI-assisted task generation is enabled',
                    statusCode: 400
                });
            }

            // ---------------------------
            // Base Project Creation
            // ---------------------------
            const project = await this.projectRepository.create({
                workspace: workspaceId || null,
                name,
                description: description || '',
                visibility: 'private',
                members: [userId],
                createdBy: userId,
            });

            if (workspaceId) {
                try { getIO().to(`workspace:${workspaceId}`).emit('workspace:project-created', this.formatProject(project)); } catch {}
                try { await subscriptionService.incrementProjectCount(userId); } catch {}
            }
            logActivity({ entityType: 'project', entityId: project._id, entityName: project.name, action: 'created', user: userId, project: project._id });

            // ---------------------------
            // AI Scaffolding Integration
            // ---------------------------
            let generatedTasks: any[] = [];
            if (aiAssist && description) {
                try {
                    const tasks = await aiService.generateTasks(description);
                    const projectId = project._id.toString();
                    const maxOrderTask = await TaskModel.findOne({ project: projectId, status: 'todo' }).sort({ order: -1 }).exec();
                    let nextOrder = (maxOrderTask?.order ?? -1) + 1;
                    const nameToId: Record<string, string> = {};
                    
                    // First pass: generate records
                    for (const task of tasks) {
                        const createdTask = await TaskModel.create({
                            name: task.name,
                            project: projectId,
                            description: task.description,
                            priority: task.priority,
                            status: 'todo',
                            reporter: userId,
                            assignees: [userId],
                            order: nextOrder++,
                            startDate: task.startDate ? new Date(task.startDate) : undefined,
                            dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
                            delayedAt: task.delayedAt ? new Date(task.delayedAt) : null,
                            createdAt: new Date(),
                        });
                        nameToId[task.name] = createdTask._id.toString();
                        const formatted = {
                            id: createdTask._id.toString(),
                            name: createdTask.name,
                            description: createdTask.description || '',
                            status: createdTask.status,
                            priority: createdTask.priority,
                            project: projectId,
                            reporter: userId.toString(),
                            assignees: [userId.toString()],
                            order: createdTask.order ?? 0,
                            createdAt: createdTask.createdAt?.toISOString?.() || createdTask.createdAt,
                            updatedAt: createdTask.updatedAt?.toISOString?.() || createdTask.updatedAt,
                        };
                        generatedTasks.push(formatted);
                        try { getIO().to(`project:${projectId}`).emit('task:created', formatted); } catch {}
                        logActivity({ entityType: 'task', entityId: createdTask._id, entityName: createdTask.name, action: 'created', user: userId, project: projectId });
                    }
                    
                    // Second pass: stitch dependencies
                    for (const task of tasks) {
                        if (task.dependsOn && task.dependsOn.length > 0 && nameToId[task.name]) {
                            const depIds = task.dependsOn
                                .filter((depName) => nameToId[depName] && nameToId[depName] !== nameToId[task.name])
                                .map((depName) => ({ taskId: nameToId[depName], dependencyType: 'blockers' as const }));
                            if (depIds.length > 0) {
                                await TaskModel.findByIdAndUpdate(nameToId[task.name], { $push: { dependencies: { $each: depIds } } }).exec();
                            }
                        }
                    }
                } catch (aiError: any) {
                    console.error('AI task generation failed (project still created):', aiError.message);
                }
            }

            return res.status(201).json({
                success: true,
                message: aiAssist ? 'Project created with AI-generated tasks' : 'Project created successfully',
                data: {
                    ...this.formatProject(project),
                    generatedTasks,
                },
            });
        } catch (error: any) {
            console.error('Error creating project:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to create project'
            });
        }
    }

    /**
     * Retrieves specific project metadata.
     */
    async getProject(req: Request, res: Response): Promise<any> {
        try {
            const projectId = req.params.id;

            if (!projectId) {
                return res.status(400).json({ success: false, error: 'Project ID is required' });
            }

            const project = await this.projectRepository.findById(projectId);

            if (!project) {
                return res.status(404).json({ success: false, error: 'Project not found' });
            }

            const projectWithWs = await ProjectModel.findById(project._id).populate('workspace', 'name').exec();

            return res.status(200).json({
                success: true,
                data: this.formatProject(projectWithWs || project),
            });
        } catch (error: any) {
            console.error('Error fetching project:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to fetch project'
            });
        }
    }

    /**
     * Edits project properties, enforcing restricted checks for non-creators.
     */
    async updateProject(req: Request, res: Response): Promise<any> {
        try {
            const projectId = req.params.id;
            const { name, description, status, visibility, restricted } = req.body;
            const userId = getUserId(req);

            if (!projectId) {
                return res.status(400).json({ success: false, error: 'Project ID is required' });
            }

            const { isCreator } = await checkProjectRestricted(projectId, userId);

            const oldProject = await this.projectRepository.findById(projectId);

            const updateData: any = { name, description, status, visibility };
            if (restricted !== undefined && isCreator) {
                updateData.restricted = restricted;
            }

            const updated = await this.projectRepository.update(projectId, updateData);

            if (!updated) {
                return res.status(404).json({ success: false, error: 'Project not found' });
            }

            const details: string[] = [];
            if (oldProject && name && name !== oldProject.name) {
                details.push(`Name changed from "${oldProject.name}" to "${name}"`);
            }
            if (oldProject && description !== undefined && description !== oldProject.description) {
                details.push('Description changed');
            }
            if (oldProject && status && status !== oldProject.status) {
                details.push(`Status changed from "${oldProject.status}" to "${status}"`);
            }
            if (restricted !== undefined && oldProject && restricted !== oldProject.restricted) {
                details.push(restricted ? 'Project restricted' : 'Project un-restricted');
            }

            logActivity({
                entityType: 'project',
                entityId: updated._id,
                entityName: oldProject?.name || updated.name,
                action: 'updated',
                user: userId,
                project: updated._id,
                details: details.join('; ') || undefined,
            });

            return res.status(200).json({
                success: true,
                message: 'Project updated successfully',
                data: this.formatProject(updated),
            });
        } catch (error: any) {
            console.error('Error updating project:', error.message);
            return res.status(error.statusCode || 400).json({
                success: false,
                error: 'Failed to update project'
            });
        }
    }

    /**
     * Soft deletes a project and cascades cleanup logic.
     */
    async deleteProject(req: Request, res: Response): Promise<any> {
        try {
            const projectId = req.params.id;
            const userId = getUserId(req);

            if (!projectId) {
                return res.status(400).json({ success: false, error: 'Project ID is required' });
            }

            const { isCreator, project } = await checkProjectRestricted(projectId, userId);

            if (!isCreator) {
                return res.status(403).json({ success: false, error: 'Only the project creator can delete this project' });
            }

            await this.projectRepository.delete(projectId);

            try { await subscriptionService.decrementProjectCount(userId); } catch {}

            logActivity({ entityType: 'project', entityId: projectId, entityName: (project as any).name, action: 'deleted', user: userId, project: projectId });

            return res.status(200).json({
                success: true,
                message: 'Project deleted successfully',
            });
        } catch (error: any) {
            console.error('Error deleting project:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to delete project'
            });
        }
    }

    /**
     * Moves an active project to the archive bin.
     */
    async archiveProject(req: Request, res: Response): Promise<any> {
        try {
            const { projectId } = req.body;

            if (!projectId) {
                return res.status(400).json({ success: false, error: 'Project ID is required' });
            }

            const archived = await this.projectRepository.archive(projectId);

            return res.status(200).json({
                success: true,
                message: 'Project archived successfully',
                data: archived ? this.formatProject(archived) : null,
            });
        } catch (error: any) {
            console.error('Error archiving project:', error.message);
            return res.status(error.statusCode || 400).json({
                success: false,
                error: 'Failed to archive project'
            });
        }
    }

    /**
     * Clones an existing project configuration.
     */
    async duplicateProject(req: Request, res: Response): Promise<any> {
        try {
            const { projectId } = req.body;

            if (!projectId) {
                return res.status(400).json({ success: false, error: 'Project ID is required' });
            }

            const project = await this.projectRepository.findById(projectId);
            if (!project) {
                return res.status(404).json({ success: false, error: 'Project not found' });
            }

            const duplicated = await this.projectRepository.create({
                workspace: project.workspace,
                name: project.name + ' (copy)',
                description: project.description,
                visibility: project.visibility,
                members: project.members || [],
            });

            return res.status(201).json({
                success: true,
                message: 'Project duplicated successfully',
                data: this.formatProject(duplicated),
            });
        } catch (error: any) {
            console.error('Error duplicating project:', error.message);
            return res.status(error.statusCode || 400).json({
                success: false,
                error: 'Failed to duplicate project'
            });
        }
    }

    /**
     * Retrieves all projects, optionally constrained by a workspace filter.
     */
    async getProjects(req: Request, res: Response): Promise<any> {
        try {
            const userId = getUserId(req);
            const workspaceId = req.query.workspaceId as string;

            if (workspaceId) {
                const userWorkspaces = await this.getUserWorkspaceIds(userId);
                const isMember = userWorkspaces.some((id) => id.toString() === workspaceId);
                if (!isMember) {
                    return res.status(403).json({ success: false, error: 'Access denied' });
                }
                const projects = await ProjectModel.find({
                    workspace: new mongoose.Types.ObjectId(workspaceId),
                }).populate('workspace', 'name').exec();
                const page = parseInt(req.query.page as string) || 1;
                const limit = parseInt(req.query.limit as string) || 20;
                return res.status(200).json({
                    success: true,
                    data: {
                        data: projects.map((p: any) => this.formatProject(p)),
                        pagination: { page, limit, total: projects.length, totalPages: Math.ceil(projects.length / limit) },
                    },
                });
            }

            const userWorkspaceIds = await this.getUserWorkspaceIds(userId);
            const projects = await ProjectModel.find({
                $or: [
                    { members: userId, workspace: null },
                    { workspace: { $in: userWorkspaceIds } },
                ],
            }).populate('workspace', 'name').exec();

            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 20;
            return res.status(200).json({
                success: true,
                data: {
                    data: projects.map((p: any) => this.formatProject(p)),
                    pagination: { page, limit, total: projects.length, totalPages: Math.ceil(projects.length / limit) },
                },
            });
        } catch (error: any) {
            console.error('Error fetching projects:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to fetch projects'
            });
        }
    }

    /**
     * Issues an invitation to collaborate on a discrete project.
     * Stubbed logic.
     */
    async inviteMemberToProject(req: Request, res: Response): Promise<any> {
        try {
            const { projectId, email, role } = req.body;

            if (!projectId || !email || !role) {
                return res.status(400).json({
                    success: false,
                    error: 'Project ID, email and role are required',
                    statusCode: 400
                });
            }

            console.log(`Inviting ${email} to project ${projectId} with role: ${role}`);

            return res.status(200).json({
                success: true,
                message: 'Invitation sent successfully',
            });
        } catch (error: any) {
            console.error('Error inviting member to project:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to send invitation'
            });
        }
    }

    /**
     * Handles acceptance of project invitations.
     */
    async joinProject(req: Request, res: Response): Promise<any> {
        try {
            const { projectId } = req.body;
            const userId = getUserId(req);

            if (!projectId) {
                return res.status(400).json({ success: false, error: 'Project ID is required' });
            }

            await this.projectRepository.update(projectId, {
                $addToSet: { members: userId }
            });

            return res.status(200).json({
                success: true,
                message: 'Successfully joined project',
                projectId
            });
        } catch (error: any) {
            console.error('Error joining project:', error.message);
            return res.status(error.statusCode || 400).json({
                success: false,
                error: 'Failed to join project'
            });
        }
    }

    /**
     * Compiles a unique set of members encompassing direct assignees and inherited workspace users.
     */
    async getMembers(req: Request, res: Response): Promise<any> {
        try {
            const projectId = req.params.id;

            if (!projectId) {
                return res.status(400).json({ success: false, error: 'Project ID is required' });
            }

            const project = await this.projectRepository.model.findById(projectId).populate('members', 'firstName lastName email username').exec();

            if (!project) {
                return res.status(404).json({ success: false, error: 'Project not found' });
            }

            const seen = new Set<string>();
            const memberList: { userId: string; name: string; email: string }[] = [];

            // 1. Direct project members
            for (const m of (project.members || [])) {
                const userId = m._id?.toString?.() || m.toString?.() || m;
                if (!seen.has(userId)) {
                    seen.add(userId);
                    memberList.push({
                        userId,
                        name: `${(m as any).firstName || ''} ${(m as any).lastName || ''}`.trim() || (m as any).username || (m as any).email || 'Unknown',
                        email: (m as any).email || '',
                    });
                }
            }

            // 2. Inherited workspace members
            const workspaceId = project.workspace?.toString?.() || project.workspace;
            if (workspaceId) {
                const workspace = await mongoose.model('Workspace').findById(workspaceId).populate('members.userRef', 'firstName lastName email username').exec();
                if (workspace) {
                    for (const m of (workspace.members || [])) {
                        const user = m.userRef;
                        if (!user) continue;
                        const userId = user._id?.toString?.() || user.toString?.() || user;
                        if (!seen.has(userId)) {
                            seen.add(userId);
                            memberList.push({
                                userId,
                                name: `${(user as any).firstName || ''} ${(user as any).lastName || ''}`.trim() || (user as any).username || (user as any).email || 'Unknown',
                                email: (user as any).email || '',
                            });
                        }
                    }
                }
            }

            return res.status(200).json({ success: true, data: memberList });
        } catch (error: any) {
            console.error('Error fetching project members:', error.message);
            return res.status(error.statusCode || 500).json({ success: false, error: 'Failed to fetch members' });
        }
    }
}

export default ProjectController;
