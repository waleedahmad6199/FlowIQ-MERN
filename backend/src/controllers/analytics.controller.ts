/**
 * -------------------------------------------------------
 * File: analytics.controller.ts
 *
 * Purpose:
 * Aggregates high-level project and task statistics for dashboard rendering.
 *
 * Responsibilities:
 * - Calculate total, active, and completed task/project counts
 * - Determine team size based on workspace membership
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import Project from '../schemas/project.schema';
import Task from '../schemas/task.schema';
import mongoose from 'mongoose';
import { workspaceRepo } from '../repositories/workspace.repo';

export class AnalyticsController {
  
  /**
   * Generates aggregated metrics for the user's dashboard view.
   * 
   * @param req Express Request (requires authenticated user payload)
   * @param res Express Response
   */
  async getDashboard(req: Request, res: Response) {
    try {
      const userId = new mongoose.Types.ObjectId((req.user as any).id);

      // ---------------------------
      // Workspace & Project Resolution
      // ---------------------------
      const userWorkspaces = await workspaceRepo.findAll({ 'members.userRef': userId });
      const userWorkspaceIds = userWorkspaces.map((ws: any) => ws._id);

      const projects = await Project.find({
        $or: [
          { members: userId, workspace: null },
          { members: userId },
          { workspace: { $in: userWorkspaceIds } },
        ]
      }).select('_id members').lean();
      
      const projectIds = projects.map((p: any) => p._id);
      const totalProjects = projectIds.length;
      const activeProjects = await Project.countDocuments({ _id: { $in: projectIds }, status: 'active' });

      // ---------------------------
      // Task Metrics Computation
      // ---------------------------
      const allTasks = await Task.find({ project: { $in: projectIds } }).select('status dueDate createdAt updatedAt').lean();
      const completedTasks = allTasks.filter((t: any) => t.status === 'done').length;
      const inProgressTasks = allTasks.filter((t: any) => ['in_progress', 'review'].includes(t.status)).length;
      
      const overdueTasks = allTasks.filter((t: any) => 
        t.status !== 'done' && t.dueDate && new Date(t.dueDate) < new Date()
      ).length;

      // Calculate distinct team members across workspaces and projects, and team distribution
      const memberIds = new Set<string>();
      const roleCounts: Record<string, number> = {};
      
      for (const ws of userWorkspaces) {
        for (const m of (ws.members || [])) {
          const mId = (m.userRef?.toString?.() || m.userRef || '').toString();
          if (mId && !memberIds.has(mId)) {
             memberIds.add(mId);
             const role = m.role || 'member';
             roleCounts[role] = (roleCounts[role] || 0) + 1;
          }
        }
      }
      for (const p of projects) {
        for (const m of (p.members || [])) {
          const mId = (m?.toString?.() || m || '').toString();
          if (mId && !memberIds.has(mId)) {
             memberIds.add(mId);
             roleCounts['project member'] = (roleCounts['project member'] || 0) + 1;
          }
        }
      }
      
      const teamDistribution = Object.entries(roleCounts).map(([name, value]) => ({
          name: name.charAt(0).toUpperCase() + name.slice(1),
          value
      }));
      if (teamDistribution.length === 0) {
          teamDistribution.push({ name: 'You', value: 1 });
      }

      // Projects Over Time (Last 3 Quarters logic - Simplified to 3 chunks)
      const now = new Date();
      const projectsOverTime = [
          { name: 'Last Month', projects: projects.filter((p: any) => new Date(p.createdAt || Date.now()) >= new Date(now.getTime() - 60*24*60*60*1000) && new Date(p.createdAt || Date.now()) < new Date(now.getTime() - 30*24*60*60*1000)).length },
          { name: 'This Month', projects: projects.filter((p: any) => new Date(p.createdAt || Date.now()) >= new Date(now.getTime() - 30*24*60*60*1000) && new Date(p.createdAt || Date.now()) < new Date(now.getTime() - 7*24*60*60*1000)).length },
          { name: 'This Week', projects: projects.filter((p: any) => new Date(p.createdAt || Date.now()) >= new Date(now.getTime() - 7*24*60*60*1000)).length }
      ];

      // Active Tasks Trend (Mon, Wed, Fri placeholder logic using real tasks)
      // Grouping all active tasks by creation date
      const activeTasksTrend = [
          { day: '3 Days Ago', tasks: allTasks.filter((t: any) => ['in_progress', 'review'].includes(t.status) && new Date(t.createdAt || Date.now()) >= new Date(now.getTime() - 4*24*60*60*1000) && new Date(t.createdAt || Date.now()) < new Date(now.getTime() - 2*24*60*60*1000)).length },
          { day: 'Yesterday', tasks: allTasks.filter((t: any) => ['in_progress', 'review'].includes(t.status) && new Date(t.createdAt || Date.now()) >= new Date(now.getTime() - 2*24*60*60*1000) && new Date(t.createdAt || Date.now()) < new Date(now.getTime() - 1*24*60*60*1000)).length },
          { day: 'Today', tasks: allTasks.filter((t: any) => ['in_progress', 'review'].includes(t.status) && new Date(t.createdAt || Date.now()) >= new Date(now.getTime() - 1*24*60*60*1000)).length }
      ];

      // Completed Tasks Trend
      const completedTasksTrend = [
          { week: '2 Weeks Ago', completed: allTasks.filter((t: any) => t.status === 'done' && new Date(t.updatedAt || t.createdAt || Date.now()) >= new Date(now.getTime() - 21*24*60*60*1000) && new Date(t.updatedAt || t.createdAt || Date.now()) < new Date(now.getTime() - 14*24*60*60*1000)).length },
          { week: 'Last Week', completed: allTasks.filter((t: any) => t.status === 'done' && new Date(t.updatedAt || t.createdAt || Date.now()) >= new Date(now.getTime() - 14*24*60*60*1000) && new Date(t.updatedAt || t.createdAt || Date.now()) < new Date(now.getTime() - 7*24*60*60*1000)).length },
          { week: 'This Week', completed: allTasks.filter((t: any) => t.status === 'done' && new Date(t.updatedAt || t.createdAt || Date.now()) >= new Date(now.getTime() - 7*24*60*60*1000)).length }
      ];

      // Workspace Activity
      const workspaceActivity = userWorkspaces.map((ws: any) => {
          const wsTasks = allTasks.filter((t: any) => {
              const proj = projects.find((p: any) => p._id.toString() === t.project?.toString());
              return proj && proj.workspace?.toString() === ws._id.toString();
          }).length;
          return { subject: ws.name.substring(0, 10), A: wsTasks + 1 }; // Add 1 so the radar chart doesn't collapse if 0
      });

      res.status(200).json({
        success: true,
        data: {
          totalProjects,
          activeProjects,
          activeTasks: inProgressTasks,
          completedTasks,
          overdueTasks,
          teamSize: memberIds.size,
          totalWorkspaces: userWorkspaces.length,
          projectsOverTime,
          activeTasksTrend,
          completedTasksTrend,
          teamDistribution,
          workspaceActivity
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Retrieves granular activity metrics specifically tied to task lifecycle.
   * Currently stubbed for future implementation.
   * 
   * @param req Express Request
   * @param res Express Response
   */
  async getTasksActivity(req: Request, res: Response) {
    try {
      res.status(200).json({ success: true, data: [] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
