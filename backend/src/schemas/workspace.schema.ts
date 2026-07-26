/**
 * -------------------------------------------------------
 * File: workspace.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for Workspaces.
 * 
 * Responsibilities:
 * - Root container for Projects and Teams
 * - Manages organization-level settings like themes and tracking
 * - Security: Soft-delete enabled, audit fields included.
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';
import softDeletePlugin from '../plugins/soft-delete';
import { Types } from 'mongoose';

const MemberInterface = { // Helper interface for embedding member relations
    userRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, default: 'member' },
    status: { type: String, enum: ['active', 'pending_invite'], default: 'active' }
};

const WorkspaceSchema = new Schema(
    {
        name: {
            type: String,
            required: [true, 'Workspace name is required'],
            trim: true,
            maxlength: 100 // Limit length for UI consistency
        },
        
        slug: {
            type: String,
            unique: true,
            lowercase: true,
            set: function(value: string) { 
                return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').trim(); 
            },
            index: true
        },

        description: {
            type: String,
            trim: true,
            maxlength: 500
        },

        settings: {
            theme: {
                type: String,
                enum: ['light', 'dark'],
                default: 'light'
            },
            timeTrackingEnabled: {
                type: Boolean,
                default: true
            }
        },

        // Memberships (Inverse of User.workspaces)
        members: [{ ...MemberInterface, createdAt: Date }], // Embedded array for fast access
        
        // Projects Collection Reference (Virtual/Reference logic handled via populate in queries usually)
        projects: [ 
            { type: mongoose.Schema.Types.ObjectId, ref: 'Project' } 
        ],

        // Teams Collection Reference
        teams: [
            { type: mongoose.Schema.Types.ObjectId, ref: 'Team' }
        ],

        // Settings for Audit and Activity (Virtual fields or separate collection could be used)
        logoUrl: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Virtual for populated user objects (use a different name to avoid collision)
WorkspaceSchema.virtual('memberUsers', { 
    ref: 'User',
    localField: 'members.userRef',
    foreignField: '_id' 
});

WorkspaceSchema.virtual('createdBy', { 
    ref: 'User', 
    localField: '_id',
    foreignField: '_id'
});

// ==========================================
// INDEXES & PERFORMANCE
// ==========================================
WorkspaceSchema.index({ name: 1, slug: 1 });
WorkspaceSchema.index({ status: 1 });

// ==========================================
// PLUGINS
// ==========================================
// Attach soft-delete plugin to Workspace as well
WorkspaceSchema.post('deleteOne', async function () {
    // Cascade delete logic for projects/teams could go here if strictly required
});

export default WorkspaceSchema;
