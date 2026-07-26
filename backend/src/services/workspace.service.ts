/**
 * -------------------------------------------------------
 * File: workspace.service.ts
 *
 * Purpose:
 * Core business routines for top-level organizational boundaries.
 *
 * Responsibilities:
 * - Bootstrap workspaces assigned to their creators
 * - Hydrate active workspace sets for a user's context
 * - Provide fail-fast CRUD mechanisms wrapper for the data access layer
 * -------------------------------------------------------
 */
import { workspaceRepo } from '../repositories/workspace.repo';

export const workspaceService = {
  /**
   * Scaffolds a new workspace, linking the instigating user as the owner.
   */
  async create(userId: string, payload: { name: string; description?: string }) {
    return workspaceRepo.create({ ...payload, ownerId: userId });
  },

  /**
   * Filters out deleted workspaces and returns the user's active instances.
   */
  async findAllByUser(userId: string) {
    return workspaceRepo.findActiveWorkspaces(userId);
  },

  /**
   * Resolves a workspace by ID, throwing a standardized 404 if not found.
   */
  async findById(id: string) {
    const ws = await workspaceRepo.findById(id);
    if (!ws) throw Object.assign(new Error('Workspace not found'), { statusCode: 404 });
    return ws;
  },

  /**
   * Injects partial metadata modifications onto a workspace.
   */
  async update(id: string, payload: Partial<{ name: string; description: string }>) {
    return workspaceRepo.update(id, payload);
  },

  /**
   * Logically severs the workspace from the system.
   */
  async remove(id: string) {
    return workspaceRepo.delete(id);
  },
};
