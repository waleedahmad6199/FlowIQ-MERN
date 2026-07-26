/**
 * -------------------------------------------------------
 * File: analytics.service.ts
 *
 * Purpose:
 * Extracts business intelligence metrics for dashboard rendering.
 *
 * Responsibilities:
 * - Aggregate task completion rates across all projects within a workspace
 * -------------------------------------------------------
 */
import { taskRepo } from "@/repositories/task.repo";
import { projectRepo } from "@/repositories/project.repo";

export const analyticsService = {
  /** 
   * Compiles high-level task completion statistics for a workspace.
   * 
   * @param workspaceId the target workspace to analyze
   * @returns An object containing total tasks, completed tasks, and a percentage
   */
  async workspaceSummary(workspaceId: string) {
    const projects = await projectRepo.findByWorkspaceId(workspaceId);
    const projectIds = projects.map((p: any) => p.id);

    const tasks = await taskRepo.findByProjectIds(projectIds);
    const total = tasks.length;
    const completed = tasks.filter((t: any) => t.status === "done").length;

    return {
      total,
      completed,
      completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
    };
  },
};
