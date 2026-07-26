/**
 * -------------------------------------------------------
 * File: workspace-file.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for files uploaded to a generic workspace boundary.
 *
 * Responsibilities:
 * - Track original filenames and backing storage names
 * - Provide storage usage metrics (via file size) for quota checking
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';

const workspaceFileSchema = new Schema({
    workspace: {
        type: Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true
    },
    uploadedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    originalName: {
        type: String,
        required: true
    },
    storedName: {
        type: String,
        required: true
    },
    mimeType: {
        type: String,
        default: ''
    },
    size: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

workspaceFileSchema.index({ workspace: 1, createdAt: -1 });

export const WorkspaceFileModel = mongoose.models['WorkspaceFile'] ?? mongoose.model('WorkspaceFile', workspaceFileSchema);
export default WorkspaceFileModel;
