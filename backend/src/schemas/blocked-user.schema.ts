/**
 * -------------------------------------------------------
 * File: blocked-user.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for user blocking relationships.
 *
 * Responsibilities:
 * - Track which users have blocked other specific users
 * - Enforce uniqueness so a block relationship is only recorded once
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';

const blockedUserSchema = new Schema({
    blocker: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    blocked: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

// Prevent duplicate block entries and optimize lookups
blockedUserSchema.index({ blocker: 1, blocked: 1 }, { unique: true });
blockedUserSchema.index({ blocker: 1 });

export const BlockedUserModel = mongoose.models['BlockedUser'] ?? mongoose.model('BlockedUser', blockedUserSchema);
export default BlockedUserModel;
