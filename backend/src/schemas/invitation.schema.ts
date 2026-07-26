/**
 * -------------------------------------------------------
 * File: invitation.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for workspace invites.
 *
 * Responsibilities:
 * - Track the lifecycle of an invite (pending, accepted, rejected)
 * - Map the invite to the initiating user, target user, and destination workspace
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';

const invitationSchema = new Schema({
    workspace: {
        type: Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true
    },
    inviter: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    invitee: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    role: {
        type: String,
        default: 'member'
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    }
}, { timestamps: true });

// Optimize lookups for pending invites directed at a specific user
invitationSchema.index({ invitee: 1, status: 1 });
invitationSchema.index({ workspace: 1, invitee: 1 });

export const InvitationModel = mongoose.models['Invitation'] ?? mongoose.model('Invitation', invitationSchema);
export default InvitationModel;
