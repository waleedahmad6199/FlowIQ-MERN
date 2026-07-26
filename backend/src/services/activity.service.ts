/**
 * -------------------------------------------------------
 * File: activity.service.ts
 *
 * Purpose:
 * Centralized interface for writing activity events to the database.
 *
 * Responsibilities:
 * - Validate and construct activity log records
 * - Persist historical events for auditing and tracking
 * -------------------------------------------------------
 */
import mongoose from 'mongoose';
import { ActivityModel } from '../schemas/activity.schema';

/**
 * Inserts a new activity log entry.
 * Designed to 'fire-and-forget' and safely catch errors without disrupting main execution threads.
 * 
 * @param params Details of the event, including actor and target metadata
 */
export async function logActivity(params: {
    entityType: 'project' | 'task' | 'workspace_file' | 'project_file';
    entityId: mongoose.Types.ObjectId | string;
    entityName: string;
    action: 'created' | 'updated' | 'deleted' | 'uploaded' | 'downloaded' | 'dependency added' | 'dependency removed';
    user: mongoose.Types.ObjectId;
    project?: mongoose.Types.ObjectId | string | null;
    workspace?: mongoose.Types.ObjectId | string | null;
    details?: string;
}) {
    try {
        await ActivityModel.create({
            entityType: params.entityType,
            entityId: params.entityId,
            entityName: params.entityName,
            action: params.action,
            user: params.user,
            project: params.project || null,
            workspace: params.workspace || null,
            details: params.details || '',
        });
    } catch (err) {
        console.error('Failed to log activity:', (err as Error).message);
    }
}
