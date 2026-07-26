/**
 * -------------------------------------------------------
 * File: Workspace.ts
 *
 * Purpose:
 * Alternative Mongoose model definition for Workspaces.
 * Note: Appears redundant alongside backend/src/schemas/workspace.schema.ts.
 *
 * Responsibilities:
 * - Define workspace fields (name, slug, settings, etc.)
 * - Auto-generate slugs before save if missing
 * - Provide utility queries and invite link generation
 * -------------------------------------------------------
 */
import mongoose, { Schema, Document } from 'mongoose';
import { defaultSchemaOptions } from '../plugins/index';

export interface IWorkspaceDocument extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  settings: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface IWorkspace {
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  settings: Record<string, any>;
  ownerId: mongoose.Types.ObjectId;
}

const workspaceSchema = new Schema<IWorkspaceDocument>({
  name: {
    type: String,
    required: [true, 'Workspace name is required'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters'],
  },
  slug: {
    type: String,
    required: [true, 'Slug is generated on creation'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters'],
  },
  icon: {
    type: String,
    default: '📁',
  },
  settings: {
    type: Object,
    default: () => ({
      inviteRequired: true,
      allowPublicJoin: false,
      brandingEnabled: false,
      notificationEmail: '',
    }),
  },
  deletedAt: {
    type: Date,
    default: null,
  },
}, defaultSchemaOptions);

// Auto-generate slug from name
workspaceSchema.pre('save', function (next) {
  if (!this.slug && this.name) {
    this.slug = this.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
  }
  next();
});

workspaceSchema.methods.getInviteLink = function (): string {
  const baseUrl = process.env.APP_URL || 'https://yourdomain.com';
  return `${baseUrl}/workspaces/${this.slug}/invite`;
};

workspaceSchema.index({ slug: 1 });
workspaceSchema.index({ name: 'text' });
workspaceSchema.index({ 'settings.inviteRequired': 1 });

const Workspace = mongoose.model<IWorkspaceDocument>('workspaces', workspaceSchema);

export default Workspace;

export const getWorkspaceByIdQuery = (id: string): any => ({
  _id: id,
  deletedAt: null,
});

export const getUserWorkspacesQuery = (userId: mongoose.Types.ObjectId): any => ({
  ownerId: userId,
  deletedAt: null,
});
