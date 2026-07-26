/**
 * -------------------------------------------------------
 * File: project-comment.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for discussion threads at the project level.
 *
 * Responsibilities:
 * - Map text comments to a project and an authoring user
 * - Allow timeline-based sorting of project discussions
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';

const projectCommentSchema = new Schema({
    project: {
        type: Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true
    }
}, { timestamps: true });

// Optimize timeline generation for a project's discussion feed
projectCommentSchema.index({ project: 1, createdAt: -1 });

export const ProjectCommentModel = mongoose.models['ProjectComment'] ?? mongoose.model('ProjectComment', projectCommentSchema);
export default ProjectCommentModel;
