/**
 * -------------------------------------------------------
 * File: user.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for Users.
 *
 * Responsibilities:
 * - Persist credentials and application preferences
 * - Execute secure bcrypt hashing before saves
 * - Enable soft deletes via plugins
 * - Define virtual relationships to workspaces and teams
 * -------------------------------------------------------
 */
import mongoose, { Schema, model, Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import softDeletePlugin from '../plugins/soft-delete';

export enum UserRole {
  ADMIN = 'admin',
  MEMBER = 'member',
  GUEST = 'guest',
}

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
  role: UserRole;
  isActive: boolean;
  isVerified: boolean;
  isDemoAccount: boolean;
  lastLoginAt: Date | null;
  deletedAt: Date | null;
  historyRetention: number | null;
  historyRetentionUpdatedAt: Date | null;
  notificationPrefs: {
    emailTaskAssigned: boolean;
    emailComments: boolean;
    emailMentions: boolean;
    emailDigest: boolean;
    pushTaskAssigned: boolean;
    pushComments: boolean;
    pushMentions: boolean;
    inAppAll: boolean;
  };
  comparePassword(candidate: string): Promise<boolean>;
  softDelete(): Promise<void>;
  restore(): Promise<void>;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    firstName: { type: String, required: true, trim: true },
    lastName:  { type: String, required: true, trim: true },
    avatar:    { type: String, default: null },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.MEMBER,
    },
    isActive:    { type: Boolean, default: true },
    isVerified:  { type: Boolean, default: false },
    isDemoAccount: { type: Boolean, default: false },
    lastLoginAt: { type: Date, default: null },
    historyRetention: { type: Number, default: null },
    historyRetentionUpdatedAt: { type: Date, default: null },
    notificationPrefs: {
      emailTaskAssigned: { type: Boolean, default: true },
      emailComments: { type: Boolean, default: true },
      emailMentions: { type: Boolean, default: true },
      emailDigest: { type: Boolean, default: false },
      pushTaskAssigned: { type: Boolean, default: true },
      pushComments: { type: Boolean, default: false },
      pushMentions: { type: Boolean, default: true },
      inAppAll: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
    toJSON:   { virtuals: true },
    toObject: { virtuals: true },
  },
);

// ── Plugins ──────────────────────────────────────────────────────────────────
UserSchema.plugin(softDeletePlugin);

// ── Password hashing ─────────────────────────────────────────────────────────
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (err) {
    next(err as Error);
  }
});

// ── Instance methods ──────────────────────────────────────────────────────────
UserSchema.methods.comparePassword = function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

// ── Virtuals ──────────────────────────────────────────────────────────────────
UserSchema.virtual('workspaces', {
  ref: 'Workspace',
  localField: '_id',
  foreignField: 'members.userRef',
});

UserSchema.virtual('teams', {
  ref: 'Team',
  localField: '_id',
  foreignField: 'members.userRef',
});

// ── Indexes ───────────────────────────────────────────────────────────────────
UserSchema.index({ email: 1, isVerified: 1 });

// ── Model (guard against recompilation in hot-reload) ────────────────────────
export const UserModel =
  (mongoose.models.User as mongoose.Model<IUser>) ??
  model<IUser>('User', UserSchema);
