/**
 * -------------------------------------------------------
 * File: Session.ts
 *
 * Purpose:
 * Mongoose model definition for user authentication sessions.
 *
 * Responsibilities:
 * - Store hashed refresh tokens for secure session tracking
 * - Validate session state against token expiration and user soft-deletes
 * - Provide methods to revoke active sessions
 * -------------------------------------------------------
 */
import mongoose, { Schema, Document } from 'mongoose';
import { defaultSchemaOptions } from '../plugins/index';

export interface ISessionDocument extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  refreshTokenHash: string;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
  status: 'active' | 'revoked';
}

const sessionSchema = new Schema<ISessionDocument>({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'users',
    required: true,
    index: true,
  },
  refreshTokenHash: {
    type: String,
    required: [true, 'Refresh token hash is required'],
    select: false,
  },
  expiresAt: {
    type: Date,
    required: [true, 'Refresh token must have expiry date'],
    index: true,
    select: false,
  },
  status: {
    type: String,
    enum: ['active', 'revoked'],
    default: 'active',
  },
}, defaultSchemaOptions);

sessionSchema.methods.validateSession = async function (): Promise<boolean> {
  const now = new Date();
  if (this.expiresAt < now) return false;
  if (this.status === 'revoked') return false;

  const user = await mongoose.models.users.findById(this.userId).select('status deletedAt');
  if (!user || user.status !== 'active') {
    this.status = 'revoked';
    return false;
  }

  if (user.deletedAt && user.deletedAt.getTime() < Date.now() - 86400000 * 30) {
    this.status = 'revoked';
    return false;
  }

  return true;
};

sessionSchema.methods.revoke = async function (): Promise<ISessionDocument> {
  this.status = 'revoked';
  return await this.save();
};

sessionSchema.index({ userId: 1 });
sessionSchema.index({ refreshTokenHash: 1 });
sessionSchema.index({ expiresAt: 1 });

const Session = mongoose.model<ISessionDocument>('sessions', sessionSchema);

export default Session;

export const isValidSessionId = (id: string): boolean => mongoose.Types.ObjectId.isValid(id);

export const revokeAllUserSessions = async (userId: mongoose.Types.ObjectId): Promise<void> => {
  await Session.updateMany(
    { userId, status: 'active' },
    { $set: { status: 'revoked', updatedAt: new Date() } },
  );
};
