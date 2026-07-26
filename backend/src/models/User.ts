/**
 * -------------------------------------------------------
 * File: User.ts
 *
 * Purpose:
 * Alternative Mongoose model definition for Users.
 * Note: Appears redundant alongside backend/src/schemas/user.schema.ts.
 *
 * Responsibilities:
 * - Define user attributes, roles, and status enums
 * - Handle pre-save password hashing and verification
 * -------------------------------------------------------
 */
import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import { defaultSchemaOptions } from '../plugins/index';

export interface IUser {
  name: string;
  email: string;
  password?: string;
  avatar?: string;
  status: 'active' | 'inactive' | 'suspended';
  role: 'admin' | 'owner' | 'member';
  lastLoginAt?: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  deletedAt?: Date;
}

interface IUserDocument extends Document, IUser {
  _id: mongoose.Types.ObjectId;
  comparePassword(candidatePassword: string): Promise<boolean>;
  updateLastLogin(): Promise<IUserDocument>;
}

const userSchema = new Schema<IUserDocument>({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    index: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required during registration'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false,
  },
  avatar: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active',
  },
  role: {
    type: String,
    enum: ['admin', 'owner', 'member'],
    default: 'member',
  },
  lastLoginAt: {
    type: Date,
    select: false,
  },
  resetPasswordToken: {
    type: String,
    sparse: true,
  },
  resetPasswordExpires: {
    type: Date,
    select: false,
  },
  deletedAt: {
    type: Date,
    default: null,
  },
}, defaultSchemaOptions);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  this.resetPasswordToken = undefined;
  this.resetPasswordExpires = undefined;
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.updateLastLogin = function () {
  this.lastLoginAt = new Date();
  return this.save();
};

userSchema.index({ email: 1 });
userSchema.index({ status: 1, role: 1 });

const User = mongoose.model<IUserDocument>('users', userSchema);

export default User;

export const getUserFilters = () => ({
  deletedAt: null,
  status: 'active',
});
