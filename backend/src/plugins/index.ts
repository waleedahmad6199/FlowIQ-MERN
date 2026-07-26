/**
 * -------------------------------------------------------
 * File: index.ts (Plugins)
 *
 * Purpose:
 * GLOBAL PLUGINS CONFIGURATION
 *
 * Responsibilities:
 * - Defines reusable hooks (Timestamps, Soft Delete, Audit) that apply to Mongoose Models.
 * - Exports defaultSchemaOptions used consistently across multiple schemas
 * -------------------------------------------------------
 */
import { Schema } from 'mongoose';

/**
 * Adds Timestamps (createdAt, updatedAt) to every model automatically.
 */
export const addTimestamp = (schema: Schema): void => {
  if (!schema.options.timestamps) {
    schema.set('timestamps', true);
  }

  schema.pre('save', function (this: any, next) {
    const now = new Date();
    if (!this.isModified('createdAt')) {
      this.createdAt = this.createdAt || now;
    }
    if (!this.isModified('updatedAt')) {
      this.updatedAt = now;
    }
    if (this.isModified('deletedAt')) {
      this.updatedAt = now;
    }
    next();
  });
};

/**
 * Soft Delete Logic Implementation
 */
export const addSoftDeleteLogic = (schema: Schema): void => {
  schema.virtual('isDeleted').get(function (this: any) {
    if (!this.deletedAt) return false;
    return new Date(this.deletedAt) < new Date();
  });
};

/**
 * Audit Log Hook (no-op placeholder)
 */
export const addAuditLogging = (_schema: Schema): void => {
  // placeholder - activity logger to be added later
};

/**
 * Default Schema Options (Applied globally)
 */
export const defaultSchemaOptions: any = {
  timestamps: true,
  strict: true,
  toObject: { virtuals: true },
  toJSON: { virtuals: true },
};

export default {
  addTimestamp,
  addSoftDeleteLogic,
  addAuditLogging,
  defaultSchemaOptions,
};
