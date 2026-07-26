/**
 * -------------------------------------------------------
 * File: notification.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for user activity alerts.
 *
 * Responsibilities:
 * - Track reads versus unreads
 * - Categorize notifications by strongly-typed event enums
 * - Store polymorphic references to the contextual entities (tasks, projects, etc.)
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';

const notificationSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    task: {
        type: Schema.Types.ObjectId,
        ref: 'Task'
    },
    board: {
        type: Schema.Types.ObjectId,
        ref: 'Board'
    },
    project: {
        type: Schema.Types.ObjectId,
        ref: 'Project'
    },
    sender: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    workspace: {
        type: Schema.Types.ObjectId,
        ref: 'Workspace'
    },
    type: {
        type: String,
        enum: ['comment', 'assignment', 'mention', 'priority_change', 'status_change', 'workspace_invite', 'invitation_response'],
        required: [true, 'Notification type is required']
    },
    message: {
        type: String,
        default: ''
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

// Indexes for performance on dashboard alert feeds
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ type: 1, isRead: 1 });

export default mongoose.model('Notification', notificationSchema);
