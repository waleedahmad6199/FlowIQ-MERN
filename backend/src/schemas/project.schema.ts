/**
 * -------------------------------------------------------
 * File: project.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for the primary Project entity.
 *
 * Responsibilities:
 * - Link projects up to their enclosing workspaces and teams
 * - Manage visibility states, member lists, and structural boundaries
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';

const projectSchema = new Schema({
    workspace: {
        type: Schema.Types.ObjectId,
        ref: 'Workspace',
        default: null
    },
    team: {
        type: Schema.Types.ObjectId,
        ref: 'Team'
    },
    name: {
        type: String,
        required: [true, 'Project name is required'],
        trim: true,
        minlength: 3,
        maxlength: 100
    },
    description: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['active', 'archived'],
        default: 'active'
    },
    visibility: {
        type: String,
        enum: ['private', 'public', 'team-only'],
        default: 'private'
    },
    board: {
        type: Schema.Types.ObjectId,
        ref: 'Board'
    },
    members: [
        {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    ],
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    restricted: {
        type: Boolean,
        default: false
    },
    archivedAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false });

// Indexes for text searching and dashboard queries
projectSchema.index({ workspace: 1, status: 1 });
projectSchema.index({ name: 'text', description: 'text' });

export default mongoose.model('Project', projectSchema);
