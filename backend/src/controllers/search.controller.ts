/**
 * -------------------------------------------------------
 * File: search.controller.ts
 *
 * Purpose:
 * Provides a global search capability across projects and tasks.
 *
 * Responsibilities:
 * - Search by text matching (RegEx) against Project names and Task names
 * - Ensure access controls only expose results the user has permission to view
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import ProjectModel from '../schemas/project.schema';
import TaskModel from '../schemas/task.schema';
import { workspaceRepo } from '../repositories/workspace.repo';

function getUserId(req: Request): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId((req.user as any).id);
}

export class SearchController {
    
    /**
     * Executes a regex-based lookup for projects and tasks available to the user.
     */
    async globalSearch(req: Request, res: Response): Promise<any> {
        try {
            const userId = getUserId(req);
            const query = (req.query.q as string || '').trim();

            if (!query) {
                return res.status(200).json({ success: true, data: { projects: [], tasks: [] } });
            }

            // Secure against regex injection attacks
            const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

            // ---------------------------
            // Scope Evaluation
            // ---------------------------
            const userWorkspaces = await workspaceRepo.findAll({ 'members.userRef': userId });
            const workspaceIds = userWorkspaces.map((ws: any) => ws._id);

            // Fetch matching projects
            const projects = await ProjectModel.find({
                $and: [
                    { deletedAt: null },
                    {
                        $or: [
                            { members: userId },
                            { workspace: { $in: workspaceIds } },
                        ],
                    },
                    { name: regex },
                ],
            })
                .select('_id name description workspace createdAt')
                .limit(20)
                .exec();

            const projectIds = projects.map((p: any) => p._id);

            // Fetch matching tasks within the user's scope
            const tasks = await TaskModel.find({
                $and: [
                    {
                        $or: [
                            { assignees: userId },
                            { project: { $in: projectIds } },
                        ],
                    },
                    { name: regex },
                ],
            })
                .select('_id name status project')
                .populate('project', 'name')
                .limit(20)
                .exec();

            return res.status(200).json({
                success: true,
                data: {
                    projects: projects.map((p: any) => ({
                        id: p._id.toString(),
                        name: p.name,
                        description: p.description || '',
                        workspaceId: p.workspace?.toString?.() || null,
                        createdAt: p.createdAt?.toISOString?.() || p.createdAt,
                    })),
                    tasks: tasks.map((t: any) => ({
                        id: t._id.toString(),
                        name: t.name,
                        status: t.status,
                        projectId: t.project?._id?.toString?.() || t.project?.toString?.() || null,
                        projectName: t.project?.name || '',
                    })),
                },
            });
        } catch (error: any) {
            console.error('Search error:', error.message);
            return res.status(500).json({ success: false, error: 'Search failed' });
        }
    }
}

export default SearchController;
