/**
 * -------------------------------------------------------
 * File: project.service.ts
 *
 * Purpose:
 * Streamlines interactions for creating and managing projects.
 *
 * Responsibilities:
 * - Wrap underlying repository calls for standard CRUD
 * - Inject safety checks around 'Not Found' paradigms
 * -------------------------------------------------------
 */
import { projectRepo } from "@/repositories/project.repo";

export const projectService = {
  /**
   * Bootstraps a fresh project inside an existing workspace.
   */
  async create(payload: { name: string; workspaceId: string }) {
    return projectRepo.create(payload);
  },

  /**
   * Lists all projects hierarchically bound to a given workspace.
   */
  async findByWorkspace(workspaceId: string) {
    return projectRepo.findByWorkspaceId(workspaceId);
  },

  /**
   * Retrieves a precise project, or throws an operational error if missing.
   */
  async findById(id: string) {
    const project = await projectRepo.findById(id);
    if (!project) throw Object.assign(new Error("Project not found"), { statusCode: 404 });
    return project;
  },

  /**
   * Merges partial alterations into a project.
   */
  async update(id: string, payload: Partial<{ name: string; description: string }>) {
    return projectRepo.update(id, payload);
  },

  /**
   * Irreversibly drops a project from persistence.
   */
  async remove(id: string) {
    return projectRepo.delete(id);
  }
};
