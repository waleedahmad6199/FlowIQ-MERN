/**
 * -------------------------------------------------------
 * File: soft-delete.ts
 *
 * Purpose:
 * Mongoose plugin for implementing soft deletion on documents.
 *
 * Responsibilities:
 * - Add a `deletedAt` field and `softDelete()` / `restore()` methods to applied schemas.
 * - Inject a pre-find hook to exclude soft-deleted docs from standard queries unless bypassed.
 * -------------------------------------------------------
 */
import { Schema } from 'mongoose';

export default function softDeletePlugin(schema: Schema): void {
  schema.add({ deletedAt: { type: Date, default: null } });

  // Exclude soft-deleted documents from all find queries by default
  schema.pre(/^find/, function (this: any, next) {
    if (!this.getOptions().withDeleted) {
      this.where({ deletedAt: null });
    }
    next();
  });

  schema.methods.softDelete = async function (): Promise<void> {
    this.deletedAt = new Date();
    await this.save();
  };

  schema.methods.restore = async function (): Promise<void> {
    this.deletedAt = null;
    await this.save();
  };
}
