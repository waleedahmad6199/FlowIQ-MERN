/**
 * -------------------------------------------------------
 * File: project.repo.ts
 *
 * Purpose:
 * Data access operations mapped to the Project schema.
 *
 * Responsibilities:
 * - Query projects intersecting with specific workspaces or users
 * - Manage archive status toggles
 * -------------------------------------------------------
 */
import { BaseRepository } from "./base.repo";
import ProjectModel from "../schemas/project.schema";

export class ProjectRepository extends BaseRepository<any> {
  constructor() { super(ProjectModel); }

  /**
   * Fetches all projects assigned to a single workspace.
   */
  async findByWorkspaceId(workspaceId: string) {
    return this.model.find?.({ workspaceId }).exec?.() ?? [];
  }

  /**
   * Fetches all projects mapping to an array of workspaces.
   */
  async findByWorkspaceIds(ids: string[]) {
    return this.model.find?.({ workspaceId: { $in: ids } }).exec?.() ?? [];
  }

  /**
   * Hydrates all non-deleted projects the user is a member of.
   */
  async findActiveProjects(userId: string) {
    return this.model.find?.({ members: userId, deletedAt: null }).exec?.() ?? [];
  }

  /**
   * Soft deletes a project by migrating its status.
   */
  async archive(projectId: string) {
    return this.model.findByIdAndUpdate?.(projectId, { status: 'archived' }).exec?.();
  }

  /**
   * Stub for deep-copying project hierarchies.
   */
  async duplicate(_projectId: string) {
    // TODO: implement deep copy
    return null;
  }
}

export const projectRepo = new ProjectRepository();
export default ProjectRepository;
