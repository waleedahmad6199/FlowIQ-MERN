/**
 * -------------------------------------------------------
 * File: chat-message.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for real-time chat transcripts.
 *
 * Responsibilities:
 * - Define constraints on message length and content
 * - Map messages to their parent workspace and sender
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';

const chatMessageSchema = new Schema({
    workspace: {
        type: Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true,
    },
    sender: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    senderName: {
        type: String,
        default: 'Anonymous',
    },
    content: {
        type: String,
        required: [true, 'Message content is required'],
        maxlength: 2000,
    },
}, { timestamps: true });

// Optimize chronological message retrieval within a workspace
chatMessageSchema.index({ workspace: 1, createdAt: -1 });

export default mongoose.model('ChatMessage', chatMessageSchema);
