/**
 * -------------------------------------------------------
 * File: project-file.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for file attachments mapped to projects.
 *
 * Responsibilities:
 * - Track original filenames alongside actual stored object keys
 * - Maintain metadata on MIME types and byte sizes for quota enforcement
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';

const projectFileSchema = new Schema({
    project: {
        type: Schema.Types.ObjectId,
        ref: 'Project',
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

// Optimize lookup for file galleries within a specific project
projectFileSchema.index({ project: 1, createdAt: -1 });

export const ProjectFileModel = mongoose.models['ProjectFile'] ?? mongoose.model('ProjectFile', projectFileSchema);
export default ProjectFileModel;
