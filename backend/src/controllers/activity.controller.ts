/**
 * -------------------------------------------------------
 * File: activity.controller.ts
 *
 * Purpose:
 * Handles incoming HTTP requests related to audit logs and activity streams.
 *
 * Responsibilities:
 * - Fetch a paginated list of user and workspace activities
 * - Ensure users only see activities for projects/workspaces they have access to
 * -------------------------------------------------------
 */
import { Request, Response } from "express";
import mongoose from "mongoose";
import { ActivityModel } from "../schemas/activity.schema";
import ProjectModel from "../schemas/project.schema";
import { workspaceRepo } from "../repositories/workspace.repo";

/**
 * Extracts the user ID from the authenticated request object.
 * @param req Express request containing the JWT payload
 */
function getUserId(req: Request): mongoose.Types.ObjectId {
  return new mongoose.Types.ObjectId((req.user as any).id);
}

export class ActivityController {
  
  /**
   * Retrieves a paginated list of activities based on accessible workspaces and projects.
   * 
   * @param req Express Request (query params: projectId, entityType, limit, offset)
   * @param res Express Response
   */
  async list(req: Request, res: Response): Promise<any> {
    try {
      const userId = getUserId(req);
      const { projectId, entityType, limit: queryLimit, offset } = req.query;

      // ---------------------------
      // Access Resolution
      // ---------------------------
      // 1. Resolve workspaces the user is a member of
      const userWorkspaces = await workspaceRepo.findAll({
        "members.userRef": userId,
      });
      const workspaceIds = userWorkspaces.map((ws: any) => ws._id);

      // 2. Resolve accessible projects (explicitly joined OR inherited via workspace)
      const accessibleProjects = await ProjectModel.find({
        $and: [
          { deletedAt: null },
          {
            $or: [{ members: userId }, { workspace: { $in: workspaceIds } }],
          },
        ],
      })
        .select("_id")
        .exec();

      const accessibleProjectIds = accessibleProjects.map((p: any) => p._id);

      // ---------------------------
      // Dynamic Query Building
      // ---------------------------
      // Baseline filter: Actions performed by the user, OR on accessible projects, 
      // OR workspace-level files
      const filter: any = {
        $or: [
          { user: userId },
          { project: { $in: accessibleProjectIds } },
          { entityType: { $in: ["workspace_file", "workspace", "workspace_member"] }, workspace: { $in: workspaceIds } },
        ],
      };

      // Optional filters
      if (projectId) {
        const pid = new mongoose.Types.ObjectId(projectId as string);
        filter.$or = [{ user: userId, project: pid }, { project: pid }];
      }
      if (entityType) {
        filter.entityType = entityType;
      }

      // Pagination safeguards
      const pageSize = Math.min(parseInt(queryLimit as string) || 50, 100);
      const skip = parseInt(offset as string) || 0;

      // ---------------------------
      // Execution & Mapping
      // ---------------------------
      const activities = await ActivityModel.find(filter)
        .populate("user", "firstName lastName email")
        .sort({ createdAt: -1 }) // Newest first
        .skip(skip)
        .limit(pageSize)
        .exec();

      const total = await ActivityModel.countDocuments(filter);

      // Sanitize out sensitive fields and ensure safe population fallbacks
      const data = activities.map((a: any) => ({
        id: a._id.toString(),
        entityType: a.entityType,
        entityId: a.entityId?.toString?.() || a.entityId,
        entityName: a.entityName,
        action: a.action,
        user: a.user
          ? {
              id: a.user._id.toString(),
              name:
                `${(a.user as any).firstName || ""} ${(a.user as any).lastName || ""}`.trim() ||
                (a.user as any).email ||
                "Unknown",
            }
          : { id: "", name: "Unknown" },
        project: a.project?.toString?.() || a.project || null,
        details: a.details || "",
        createdAt: a.createdAt?.toISOString?.() || a.createdAt,
      }));

      return res.status(200).json({
        success: true,
        data,
        total,
        limit: pageSize,
        offset: skip,
      });
    } catch (error: any) {
      console.error("Error listing activities:", error.message);
      return res
        .status(500)
        .json({ success: false, error: "Failed to fetch activities" });
    }
  }
}

export default ActivityController;
