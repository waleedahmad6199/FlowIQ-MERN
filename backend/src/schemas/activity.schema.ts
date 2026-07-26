/**
 * -------------------------------------------------------
 * File: activity.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for system-wide activity logs.
 *
 * Responsibilities:
 * - Define the structure for tracking CRUD and domain events
 * - Enforce strict entity types and action enums
 * - Map actions back to the initiating user, project, or workspace
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';

const activitySchema = new Schema({
    entityType: {
        type: String,
        enum: ['project', 'task', 'workspace', 'workspace_member', 'workspace_file', 'project_file'],
        required: true
    },
    entityId: {
        type: Schema.Types.ObjectId,
        required: true
    },
    entityName: {
        type: String,
        required: true
    },
    action: {
        type: String,
        enum: ['created', 'updated', 'deleted', 'uploaded', 'downloaded', 'dependency added', 'dependency removed', 'member added', 'member removed', 'role updated'],
        required: true
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    project: {
        type: Schema.Types.ObjectId,
        ref: 'Project',
        default: null
    },
    workspace: {
        type: Schema.Types.ObjectId,
        ref: 'Workspace',
        default: null
    },
    details: {
        type: String,
        default: ''
    },
}, {
    timestamps: true,
    versionKey: false
});

export default activitySchema;
export const ActivityModel = mongoose.models['Activity'] ?? mongoose.model('Activity', activitySchema);
