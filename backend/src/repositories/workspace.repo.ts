/**
 * -------------------------------------------------------
 * File: workspace.repo.ts
 *
 * Purpose:
 * Data access logic specifically tailored to Workspaces.
 *
 * Responsibilities:
 * - Query active instances tied to a given user
 * - Resolve workspaces by URL-friendly slug
 * -------------------------------------------------------
 */
import { BaseRepository } from './base.repo';
import WorkspaceSchema from '../schemas/workspace.schema';
import mongoose from 'mongoose';

// Register model once, guard against hot-reload re-registration
const WorkspaceModel = mongoose.models['Workspace'] ?? mongoose.model('Workspace', WorkspaceSchema);

export class WorkspaceRepository extends BaseRepository<any> {
  constructor() {
    super(WorkspaceModel);
  }

  /**
   * Resolves a workspace instance by its human-readable URL slug.
   */
  async findBySlug(slug: string) {
    return this.model.findOne?.({ slug }).exec?.() ?? null;
  }

  /**
   * Fetches all non-deleted workspaces where the given user is a recognized member.
   */
  async findActiveWorkspaces(userId: string): Promise<any[]> {
    return this.model.find?.({ members: userId, deletedAt: null }).exec?.() ?? [];
  }

  /**
   * Evaluates the absolute headcount of members in an active workspace.
   */
  async getMemberCount(workspaceId: string): Promise<number> {
    return (await this.model.countDocuments?.({ _id: workspaceId, deletedAt: null }).exec?.()) ?? 0;
  }
}

export const workspaceRepo = new WorkspaceRepository();
export default WorkspaceRepository;
