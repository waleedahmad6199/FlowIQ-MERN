/**
 * -------------------------------------------------------
 * File: task.controller.ts
 *
 * Purpose:
 * Core controller managing task lifecycles, assignments, and hierarchies.
 *
 * Responsibilities:
 * - Handle CRUD operations for individual tasks
 * - Support complex metadata like dependencies, subtasks, and order for boards
 * - Emit real-time events upon updates and send notifications to assigned users
 * - Optionally trigger AI to automatically generate and link task structures
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import TaskRepository from '../repositories/task.repo';
import mongoose from 'mongoose';
import { getIO } from '../services/socket.io';
import { logActivity } from '../services/activity.service';
import { checkProjectRestricted } from '../utils/project-access';
import { UserModel } from '../schemas/user.schema';
import NotificationModel from '../schemas/notification.schema';
import { aiService } from '../services/ai.service';

/**
 * Normalizes user ID extraction from Express Request
 */
function getUserId(req: Request): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId((req.user as any).id);
}

/**
 * Helper to notify newly assigned users of a task.
 * Respects user notification preferences.
 */
async function sendAssignmentNotifications(assignees: mongoose.Types.ObjectId[], taskName: string, projectId: string, taskId: string, actorId: mongoose.Types.ObjectId): Promise<void> {
    for (const assigneeId of assignees) {
        if (assigneeId.toString() === actorId.toString()) continue;
        try {
            const user = await UserModel.findById(assigneeId).exec();
            if (!user) continue;
            const prefs = (user as any).notificationPrefs || {};
            if (Object.keys(prefs).length > 0 && !prefs.inAppAll && !prefs.pushTaskAssigned) continue;
            await NotificationModel.create({
                user: assigneeId,
                sender: actorId,
                project: projectId,
                type: 'assignment',
                message: `You have been assigned to task "${taskName}"`,
                isRead: false,
            });
            try { getIO().to(`user:${assigneeId}`).emit('notification', { type: 'assignment', message: `You have been assigned to task "${taskName}"` }); } catch {}
        } catch {}
    }
}

export class TaskController {
    private taskRepository: any;

    constructor() {
        this.taskRepository = new TaskRepository();
    }

    /**
     * Helper to transform MongoDB task documents into standardized API output.
     */
    private formatTask(task: any) {
        const now = new Date();
        const dueDate = task.dueDate ? new Date(task.dueDate) : null;
        const isOverdue = !!dueDate && dueDate < now && !task.isCompleted && task.status !== 'done';
        return {
            id: task._id.toString(),
            name: task.name,
            description: task.description || '',
            status: task.status,
            priority: task.priority,
            project: task.project?.toString?.() || task.project,
            board: task.board?.toString?.() || task.board,
            reporter: task.reporter?.toString?.() || task.reporter,
            assignees: task.assignees?.map?.((a: any) => a?.toString?.() || a) || [],
            labels: task.labels?.map?.((l: any) => l?.toString?.() || l) || [],
            dueDate: task.dueDate?.toISOString?.() || task.dueDate || null,
            startDate: task.startDate?.toISOString?.() || task.startDate || null,
            estimatedHours: task.estimatedHours || 0,
            actualHours: task.actualHours || 0,
            subtasks: task.subtasks || [],
            dependencies: task.dependencies || [],
            attachments: task.attachments || [],
            comments: task.comments || [],
            isCompleted: task.isCompleted || false,
            archivedAt: task.archivedAt?.toISOString?.() || task.archivedAt || null,
            order: task.order ?? 0,
            delayedAt: task.delayedAt?.toISOString?.() || task.delayedAt || null,
            isDelayed: isOverdue || !!task.delayedAt,
            createdAt: task.createdAt?.toISOString?.() || task.createdAt,
            updatedAt: task.updatedAt?.toISOString?.() || task.updatedAt,
        };
    }

    /**
     * Gatekeeper to ensure a user is allowed to modify a given project's tasks.
     */
    private async enforceProjectAccess(projectId: string, userId: mongoose.Types.ObjectId): Promise<void> {
        const { restricted, isCreator } = await checkProjectRestricted(projectId, userId);
        if (restricted && !isCreator) {
            throw Object.assign(new Error('This project is restricted. Only the project creator can make changes.'), { statusCode: 403 });
        }
    }

    /**
     * Initializes a new task in a project.
     */
    async createTask(req: Request, res: Response): Promise<any> {
        try {
            const { name, project, description, priority, status, assignees } = req.body;
            const userId = getUserId(req);

            if (!name || !project) {
                return res.status(400).json({
                    success: false,
                    error: 'Name and project are required',
                    statusCode: 400
                });
            }

            await this.enforceProjectAccess(project, userId);

            const taskAssignees = assignees && Array.isArray(assignees) && assignees.length > 0
                ? assignees.map((a: string) => new mongoose.Types.ObjectId(a))
                : [userId];

            const taskStatus = status || 'todo';
            const maxOrderTask = await this.taskRepository.model.findOne({ project, status: taskStatus }).sort({ order: -1 }).exec();
            const nextOrder = (maxOrderTask?.order ?? -1) + 1;

            const task = await this.taskRepository.create({
                name,
                project,
                description: description || '',
                priority: priority || 'medium',
                status: taskStatus,
                reporter: userId,
                assignees: taskAssignees,
                order: nextOrder,
                createdAt: new Date()
            });

            const formatted = this.formatTask(task);
            try { getIO().to(`project:${project}`).emit('task:created', formatted); } catch {}
            logActivity({ entityType: 'task', entityId: task._id, entityName: task.name, action: 'created', user: userId, project: task.project });
            sendAssignmentNotifications(taskAssignees, task.name, project, task._id.toString(), userId);

            return res.status(201).json({
                success: true,
                message: 'Task created successfully',
                data: formatted,
            });
        } catch (error: any) {
            console.error('Error creating task:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to create task'
            });
        }
    }

    /**
     * Retrieves specific task metadata, auto-flagging it as delayed if past due.
     */
    async getTask(req: Request, res: Response): Promise<any> {
        try {
            const taskId = req.params.id;

            if (!taskId) {
                return res.status(400).json({ success: false, error: 'Task ID is required' });
            }

            const task = await this.taskRepository.findById(taskId);

            if (!task) {
                return res.status(404).json({
                    success: false,
                    error: 'Task not found',
                    statusCode: 404
                });
            }

            if (!task.isCompleted && task.status !== 'done' && task.dueDate && new Date(task.dueDate) < new Date() && !task.delayedAt) {
                task.delayedAt = new Date();
                await task.save();
            }

            return res.status(200).json({
                success: true,
                data: this.formatTask(task),
            });
        } catch (error: any) {
            console.error('Error fetching task:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to fetch task'
            });
        }
    }

    /**
     * Retrieves a list of tasks matching a project, status, or assignee.
     */
    async getTasks(req: Request, res: Response): Promise<any> {
        try {
            const projectId = (req.query.project || req.query.projectId) as string;
            const status = req.query.status as string;
            const assignee = req.query.assignee as string;

            const filter: any = {};
            if (projectId) {
                filter.project = new mongoose.Types.ObjectId(projectId);
                // Background update: mark overdue tasks as delayed
                await this.taskRepository.model.updateMany(
                    { project: new mongoose.Types.ObjectId(projectId), dueDate: { $lt: new Date() }, isCompleted: false, status: { $ne: 'done' }, delayedAt: null },
                    { $set: { delayedAt: new Date() } }
                ).exec();
            }
            if (status) filter.status = status;
            if (assignee) filter.assignees = new mongoose.Types.ObjectId(assignee);

            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 20;

            const tasks = await this.taskRepository.findAll(filter, { sort: { order: 1 } });

            return res.status(200).json({
                success: true,
                data: {
                    data: tasks.map((t: any) => this.formatTask(t)),
                    pagination: {
                        page,
                        limit,
                        total: tasks.length,
                        totalPages: Math.ceil(tasks.length / limit),
                    },
                },
            });
        } catch (error: any) {
            console.error('Error fetching tasks:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to fetch tasks'
            });
        }
    }

    /**
     * Edits task properties with robust diffing for activity logs.
     */
    async updateTask(req: Request, res: Response): Promise<any> {
        try {
            const taskId = req.params.id;
            const updateData = req.body;
            const userId = getUserId(req);

            if (!taskId) {
                return res.status(400).json({ success: false, error: 'Task ID is required' });
            }

            const oldTask = await this.taskRepository.findById(taskId);
            if (oldTask) {
                const projectId = (oldTask as any).project?.toString?.() || (oldTask as any).project;
                if (projectId) await this.enforceProjectAccess(projectId, userId);
            }
            const updated = await this.taskRepository.update(taskId, updateData);

            if (!updated) {
                return res.status(404).json({
                    success: false,
                    error: 'Task not found',
                    statusCode: 404
                });
            }

            const formatted = this.formatTask(updated);
            const projectId = (updated as any).project?.toString?.() || (updated as any).project;
            try { getIO().to(`project:${projectId}`).emit('task:updated', formatted); } catch {}
            
            const details: string[] = [];
            if (updateData.name && updateData.name !== oldTask?.name) details.push('Name changed from "' + oldTask?.name + '" to "' + updateData.name + '"');
            if (updateData.status && updateData.status !== oldTask?.status) details.push('Status changed from "' + oldTask?.status + '" to "' + updateData.status + '"');
            if (updateData.priority && updateData.priority !== oldTask?.priority) details.push('Priority changed from "' + oldTask?.priority + '" to "' + updateData.priority + '"');
            logActivity({ entityType: 'task', entityId: updated._id, entityName: oldTask?.name || updated.name, action: 'updated', user: userId, project: updated.project, details: details.length > 0 ? details.join('; ') : undefined });
            
            if (updateData.assignees && Array.isArray(updateData.assignees)) {
                const newAssignees = updateData.assignees.map((a: string) => new mongoose.Types.ObjectId(a));
                sendAssignmentNotifications(newAssignees, updated.name, projectId, updated._id.toString(), userId);
            }

            return res.status(200).json({
                success: true,
                message: 'Task updated successfully',
                data: formatted,
            });
        } catch (error: any) {
            console.error('Error updating task:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to update task'
            });
        }
    }

    /**
     * Soft deletes a task.
     */
    async deleteTask(req: Request, res: Response): Promise<any> {
        try {
            const taskId = req.params.id;
            const userId = getUserId(req);

            if (!taskId) {
                return res.status(400).json({ success: false, error: 'Task ID is required' });
            }

            const task = await this.taskRepository.findById(taskId);
            if (task) {
                const projectId = (task as any).project?.toString?.() || (task as any).project;
                if (projectId) await this.enforceProjectAccess(projectId, userId);
            }
            const projectId = task?.project?.toString?.() || '';
            const deleted = await this.taskRepository.delete(taskId);

            if (!deleted) {
                return res.status(404).json({
                    success: false,
                    error: 'Task not found',
                    statusCode: 404
                });
            }

            try { getIO().to(`project:${projectId}`).emit('task:deleted', { taskId, projectId }); } catch {}
            logActivity({ entityType: 'task', entityId: taskId, entityName: task?.name || 'Unknown', action: 'deleted', user: userId, project: projectId });

            return res.status(200).json({
                success: true,
                message: 'Task deleted successfully',
            });
        } catch (error: any) {
            console.error('Error deleting task:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to delete task'
            });
        }
    }

    /**
     * Fast-path handler for shifting a task between status columns.
     */
    async updateTaskStatus(req: Request, res: Response): Promise<any> {
        try {
            const { taskId, status } = req.body;
            const userId = getUserId(req);

            if (!taskId || !status) {
                return res.status(400).json({ success: false, error: 'Task ID and status are required' });
            }

            await this.taskRepository.updateStatus(userId.toString(), taskId, status);

            const updated = await this.taskRepository.findById(taskId);
            if (updated) {
                const formatted = this.formatTask(updated);
                const projectId = (updated as any).project?.toString?.() || '';
                try { getIO().to(`project:${projectId}`).emit('task:updated', formatted); } catch {}
            }

            return res.status(200).json({
                success: true,
                message: 'Task status updated successfully',
            });
        } catch (error: any) {
            console.error('Error updating task status:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to update task status'
            });
        }
    }

    /**
     * Leaves a text comment on a specific task thread.
     */
    async addComment(req: Request, res: Response): Promise<any> {
        try {
            const { taskId, content } = req.body;
            const userId = getUserId(req);

            if (!taskId || !content) {
                return res.status(400).json({ success: false, error: 'Task ID and content are required' });
            }

            const updated = await this.taskRepository.addComment(userId.toString(), taskId, content);

            if (!updated) {
                return res.status(404).json({ success: false, error: 'Task not found' });
            }

            const comment = updated.comments?.[updated.comments.length - 1];

            const user = await UserModel.findById(userId).select('firstName lastName email').lean();
            const userName = user ? `${(user as any).firstName || ''} ${(user as any).lastName || ''}`.trim() || (user as any).email || 'Unknown' : 'Unknown';

            const commentData = {
                id: comment?._id?.toString() || '',
                taskId,
                userId: userId.toString(),
                userName,
                content,
                createdAt: comment?.createdAt?.toISOString?.() || new Date().toISOString(),
            };

            try {
                const task: any = await this.taskRepository.findById(taskId);
                if (task?.project) {
                    getIO().to(`project:${task.project}`).emit('task:commented', commentData);
                }
            } catch {}

            return res.status(200).json({
                success: true,
                data: commentData,
            });
        } catch (error: any) {
            console.error('Error adding comment:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to add comment'
            });
        }
    }

    /**
     * Hydrates comments for a specific task.
     */
    async getTaskComments(req: Request, res: Response): Promise<any> {
        try {
            const taskId = req.params.id;
            const task: any = await this.taskRepository.findById(taskId);
            if (!task) {
                return res.status(404).json({ success: false, error: 'Task not found' });
            }

            const comments = task.comments || [];

            const userIds = comments.map((c: any) => c.author).filter(Boolean);
            const users = await UserModel.find({ _id: { $in: userIds } }).select('firstName lastName email').lean();
            const userMap = new Map(users.map((u: any) => [u._id.toString(), u]));

            const data = comments.map((c: any) => {
                const authorId = c.author?.toString?.() || c.author;
                const u = userMap.get(authorId);
                return {
                    id: c._id?.toString() || '',
                    taskId,
                    userId: authorId,
                    userName: u ? `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email || 'Unknown' : 'Unknown',
                    content: c.content,
                    createdAt: c.createdAt?.toISOString?.() || c.createdAt,
                };
            });

            return res.status(200).json({ success: true, data });
        } catch (error: any) {
            console.error('Error fetching comments:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to fetch comments' });
        }
    }

    /**
     * Appends a sub-objective to a parent task.
     */
    async addSubtask(req: Request, res: Response): Promise<any> {
        try {
            const { taskId, name, assignedTo } = req.body;
            const userId = getUserId(req);

            if (!taskId || !name) {
                return res.status(400).json({ success: false, error: 'Task ID and name are required' });
            }

            await this.taskRepository.addSubtask(userId.toString(), taskId, name, assignedTo);

            return res.status(200).json({
                success: true,
                message: 'Subtask added successfully',
            });
        } catch (error: any) {
            console.error('Error adding subtask:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to add subtask'
            });
        }
    }

    /**
     * Reassigns a task to a different organizational board.
     */
    async moveTaskToBoard(req: Request, res: Response): Promise<any> {
        try {
            const { taskId, boardId, projectId } = req.body;
            const userId = getUserId(req);

            if (!taskId || !boardId || !projectId) {
                return res.status(400).json({ success: false, error: 'Task ID, board ID, and project ID are required' });
            }

            await this.taskRepository.moveToBoard(userId.toString(), taskId, boardId, projectId);

            return res.status(200).json({
                success: true,
                message: 'Task moved to board successfully',
            });
        } catch (error: any) {
            console.error('Error moving task to board:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to move task to board'
            });
        }
    }

    /**
     * Excludes a task from active views without hard deleting it.
     */
    async archiveTask(req: Request, res: Response): Promise<any> {
        try {
            const { taskId } = req.body;

            if (!taskId) {
                return res.status(400).json({ success: false, error: 'Task ID is required' });
            }

            const archived = await this.taskRepository.archive(taskId);

            return res.status(200).json({
                success: true,
                message: 'Task archived successfully',
                data: archived ? this.formatTask(archived) : null,
            });
        } catch (error: any) {
            console.error('Error archiving task:', error.message);
            return res.status(error.statusCode || 400).json({
                success: false,
                error: 'Failed to archive task'
            });
        }
    }

    /**
     * Clones an existing task with a copied schema.
     */
    async duplicateTask(req: Request, res: Response): Promise<any> {
        try {
            const { taskId } = req.body;

            if (!taskId) {
                return res.status(400).json({ success: false, error: 'Task ID is required' });
            }

            const task = await this.taskRepository.findById(taskId);
            if (!task) {
                return res.status(404).json({ success: false, error: 'Task not found' });
            }

            const duplicated = await this.taskRepository.create({
                name: task.name + ' (copy)',
                project: task.project,
                description: task.description || '',
                priority: task.priority || 'medium',
                status: 'todo',
                reporter: task.reporter,
                assignees: task.assignees || [],
                createdAt: new Date(),
            });

            return res.status(201).json({
                success: true,
                message: 'Task duplicated successfully',
                data: this.formatTask(duplicated),
            });
        } catch (error: any) {
            console.error('Error duplicating task:', error.message);
            return res.status(error.statusCode || 400).json({
                success: false,
                error: 'Failed to duplicate task'
            });
        }
    }

    /**
     * Alters the visual priority of a task.
     */
    async updateTaskPriority(req: Request, res: Response): Promise<any> {
        try {
            const { taskId, priority } = req.body;
            const userId = getUserId(req);

            if (!taskId || !priority) {
                return res.status(400).json({ success: false, error: 'Task ID and priority are required' });
            }

            await this.taskRepository.updatePriority(userId.toString(), taskId, priority);

            return res.status(200).json({
                success: true,
                message: 'Task priority updated successfully',
            });
        } catch (error: any) {
            console.error('Error updating task priority:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to update task priority'
            });
        }
    }

    /**
     * Fast-path handler for associating assignees.
     */
    async assignTask(req: Request, res: Response): Promise<any> {
        try {
            const { taskId, assignees } = req.body;
            const userId = getUserId(req);

            if (!taskId || !assignees) {
                return res.status(400).json({ success: false, error: 'Task ID and assignees are required' });
            }

            await this.taskRepository.assign(userId.toString(), taskId, assignees);

            const task = await this.taskRepository.findById(taskId);
            if (task) {
                const assigneeIds = assignees.map((a: string) => new mongoose.Types.ObjectId(a));
                const projectId = (task as any).project?.toString?.() || (task as any).project;
                sendAssignmentNotifications(assigneeIds, task.name, projectId, taskId, userId);
            }

            return res.status(200).json({
                success: true,
                message: 'Task assigned successfully',
            });
        } catch (error: any) {
            console.error('Error assigning task:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to assign task'
            });
        }
    }

    /**
     * Executes a localized search for tasks within a specific project boundary.
     */
    async searchTasks(req: Request, res: Response): Promise<any> {
        try {
            const { query, projectId } = req.query;
            const userId = getUserId(req);

            if (!query || !projectId) {
                return res.status(400).json({ success: false, error: 'Query and project ID are required' });
            }

            const tasks = await this.taskRepository.search(userId.toString(), projectId as string, query as string);

            return res.status(200).json({
                success: true,
                data: tasks.map((t: any) => this.formatTask(t)),
            });
        } catch (error: any) {
            console.error('Error searching tasks:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to search tasks'
            });
        }
    }

    /**
     * Injects an unstructured prompt to Groq AI to iteratively extract structured subtasks.
     */
    async generateTasks(req: Request, res: Response): Promise<any> {
        try {
            const { description, projectId } = req.body;
            const userId = getUserId(req);

            if (!description) {
                return res.status(400).json({ success: false, error: 'Description is required' });
            }

            if (projectId) {
                await this.enforceProjectAccess(projectId, userId);
            }

            const tasks = await aiService.generateTasks(description);

            const created: any[] = [];
            const nameToId: Record<string, string> = {};
            if (projectId) {
                const maxOrderTask = await this.taskRepository.model.findOne({ project: projectId, status: 'todo' }).sort({ order: -1 }).exec();
                let nextOrder = (maxOrderTask?.order ?? -1) + 1;
                for (const task of tasks) {
                    const createdTask = await this.taskRepository.create({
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
                    const formatted = this.formatTask(createdTask);
                    created.push(formatted);
                    try { getIO().to(`project:${projectId}`).emit('task:created', formatted); } catch {}
                    logActivity({ entityType: 'task', entityId: createdTask._id, entityName: createdTask.name, action: 'created', user: userId, project: createdTask.project });
                }
                // Dependency stitching map pass
                for (const task of tasks) {
                    if (task.dependsOn && task.dependsOn.length > 0 && nameToId[task.name]) {
                        const depIds = task.dependsOn
                            .filter((depName) => nameToId[depName] && nameToId[depName] !== nameToId[task.name])
                            .map((depName) => ({ taskId: nameToId[depName], dependencyType: 'blockers' as const }));
                        if (depIds.length > 0) {
                            await this.taskRepository.model.findByIdAndUpdate(nameToId[task.name], { $push: { dependencies: { $each: depIds } } }).exec();
                        }
                    }
                }
            }

            return res.status(200).json({
                success: true,
                data: projectId ? created : tasks,
                message: projectId ? 'Tasks created successfully' : 'Tasks generated successfully',
            });
        } catch (error: any) {
            console.error('Error generating tasks:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: error.message || 'Failed to generate tasks',
            });
        }
    }

    /**
     * Shifts task vertical indexing for Kanban rendering logic.
     */
    async reorderTask(req: Request, res: Response): Promise<any> {
        try {
            const { id } = req.params;
            const { newOrder } = req.body;
            const userId = getUserId(req);

            if (newOrder === undefined || newOrder < 0) {
                return res.status(400).json({ success: false, error: 'newOrder is required and must be >= 0' });
            }

            const task = await this.taskRepository.findById(id);
            if (!task) {
                return res.status(404).json({ success: false, error: 'Task not found' });
            }

            await this.enforceProjectAccess(task.project.toString(), userId);
            const projectId = task.project.toString();
            const status = task.status;

            const allTasks = await this.taskRepository.model.find({ project: projectId, status }).sort({ order: 1 }).exec() as any[];
            const currentIndex = allTasks.findIndex((t: any) => t._id.toString() === id);
            if (currentIndex === -1) return res.status(404).json({ success: false, error: 'Task not found in status' });

            const targetIndex = Math.min(newOrder, allTasks.length - 1);
            if (currentIndex === targetIndex) {
                return res.status(200).json({ success: true, message: 'Task already at this position' });
            }

            allTasks.splice(currentIndex, 1);
            allTasks.splice(targetIndex, 0, task);

            const updates = allTasks.map((t: any, i: number) => ({
                updateOne: { filter: { _id: t._id }, update: { $set: { order: i } } }
            }));
            await this.taskRepository.model.bulkWrite(updates);

            const reordered = await this.taskRepository.model.find({ project: projectId, status }).sort({ order: 1 }).exec();
            const formatted = reordered.map((t: any) => this.formatTask(t));

            try { getIO().to(`project:${projectId}`).emit('tasks:reordered', { status, tasks: formatted }); } catch {}

            return res.status(200).json({ success: true, data: formatted });
        } catch (error: any) {
            console.error('Error reordering task:', error.message);
            return res.status(error.statusCode || 500).json({ success: false, error: 'Failed to reorder task' });
        }
    }

    /**
     * Attaches a blocking/blocked dependency between tasks.
     */
    async addDependency(req: Request, res: Response): Promise<any> {
        try {
            const { id } = req.params;
            const { taskId, dependencyType } = req.body;
            const userId = getUserId(req);

            if (!taskId) {
                return res.status(400).json({ success: false, error: 'taskId is required' });
            }

            const task = await this.taskRepository.findById(id);
            if (!task) return res.status(404).json({ success: false, error: 'Task not found' });

            const depTask = await this.taskRepository.findById(taskId);
            if (!depTask) return res.status(404).json({ success: false, error: 'Dependency task not found' });

            if (task._id.toString() === taskId) {
                return res.status(400).json({ success: false, error: 'Task cannot depend on itself' });
            }

            await this.enforceProjectAccess(task.project.toString(), userId);

            const alreadyDep = (task.dependencies || []).some((d: any) => d.taskId?.toString?.() === taskId || d.taskId === taskId);
            if (alreadyDep) {
                return res.status(400).json({ success: false, error: 'Dependency already exists' });
            }

            await this.taskRepository.model.findByIdAndUpdate(id, {
                $push: { dependencies: { taskId, dependencyType: dependencyType || 'blockers' } }
            }).exec();

            const updated = await this.taskRepository.findById(id);
            const formatted = this.formatTask(updated);

            try { getIO().to(`project:${task.project}`).emit('task:updated', formatted); } catch {}
            logActivity({ entityType: 'task', entityId: task._id, entityName: task.name, action: 'dependency added', user: userId, project: task.project });

            return res.status(200).json({ success: true, data: formatted });
        } catch (error: any) {
            console.error('Error adding dependency:', error.message);
            return res.status(error.statusCode || 500).json({ success: false, error: 'Failed to add dependency' });
        }
    }

    /**
     * Removes a relational task dependency.
     */
    async removeDependency(req: Request, res: Response): Promise<any> {
        try {
            const { id, depId } = req.params;
            const userId = getUserId(req);

            const task = await this.taskRepository.findById(id);
            if (!task) return res.status(404).json({ success: false, error: 'Task not found' });

            await this.enforceProjectAccess(task.project.toString(), userId);

            const depIndex = (task.dependencies || []).findIndex(
                (d: any) => d.taskId?.toString?.() === depId || d.taskId === depId
            );
            if (depIndex === -1) {
                return res.status(404).json({ success: false, error: 'Dependency not found' });
            }

            (task.dependencies as any[]).splice(depIndex, 1);
            await task.save();

            const formatted = this.formatTask(task);

            try { getIO().to(`project:${task.project}`).emit('task:updated', formatted); } catch {}
            logActivity({ entityType: 'task', entityId: task._id, entityName: task.name, action: 'dependency removed', user: userId, project: task.project });

            return res.status(200).json({ success: true, data: formatted });
        } catch (error: any) {
            console.error('Error removing dependency:', error.message);
            return res.status(error.statusCode || 500).json({ success: false, error: 'Failed to remove dependency' });
        }
    }

    /**
     * Tags a task as currently delayed, indicating timeline risk.
     */
    async setDelay(req: Request, res: Response): Promise<any> {
        try {
            const { id } = req.params;
            const userId = getUserId(req);

            const task = await this.taskRepository.findById(id);
            if (!task) return res.status(404).json({ success: false, error: 'Task not found' });

            await this.enforceProjectAccess(task.project.toString(), userId);

            task.delayedAt = task.delayedAt || new Date();
            await task.save();

            const formatted = this.formatTask(task);
            try { getIO().to(`project:${task.project}`).emit('task:updated', formatted); } catch {}
            logActivity({ entityType: 'task', entityId: task._id, entityName: task.name, action: 'updated', user: userId, project: task.project, details: 'Delay set' });

            return res.status(200).json({ success: true, data: formatted });
        } catch (error: any) {
            console.error('Error setting delay:', error.message);
            return res.status(error.statusCode || 500).json({ success: false, error: 'Failed to set delay' });
        }
    }

    /**
     * Reverts a delayed flag.
     */
    async clearDelay(req: Request, res: Response): Promise<any> {
        try {
            const { id } = req.params;
            const userId = getUserId(req);

            const task = await this.taskRepository.findById(id);
            if (!task) return res.status(404).json({ success: false, error: 'Task not found' });

            await this.enforceProjectAccess(task.project.toString(), userId);

            task.delayedAt = null;
            await task.save();

            const formatted = this.formatTask(task);
            try { getIO().to(`project:${task.project}`).emit('task:updated', formatted); } catch {}
            logActivity({ entityType: 'task', entityId: task._id, entityName: task.name, action: 'updated', user: userId, project: task.project, details: 'Delay cleared' });

            return res.status(200).json({ success: true, data: formatted });
        } catch (error: any) {
            console.error('Error clearing delay:', error.message);
            return res.status(error.statusCode || 500).json({ success: false, error: 'Failed to clear delay' });
        }
    }

    /**
     * Stubs an attachment integration to link files mapped to a task.
     */
    async addAttachment(req: Request, res: Response): Promise<any> {
        try {
            const { taskId, filename, path, size } = req.body;
            const userId = getUserId(req);

            if (!taskId || !filename) {
                return res.status(400).json({ success: false, error: 'Task ID and filename are required' });
            }

            await this.taskRepository.addAttachment(userId.toString(), taskId, filename, path || '', size || 0);

            return res.status(200).json({
                success: true,
                message: 'Attachment added successfully',
            });
        } catch (error: any) {
            console.error('Error adding attachment:', error.message);
            return res.status(error.statusCode || 500).json({
                success: false,
                error: 'Failed to add attachment'
            });
        }
    }
}

export default TaskController;
