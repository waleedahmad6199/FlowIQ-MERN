/**
 * -------------------------------------------------------
 * File: common.schema.ts
 *
 * Purpose:
 * Utilities for standardizing Mongoose schema configurations.
 *
 * Responsibilities:
 * - Provide a base configuration enforcing timestamps and disabling version keys
 * - Expose helpers for injecting soft-delete fields into arbitrary schemas
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';

export const commonSchema = new Schema({}, {
    timestamps: true,
    versionKey: false
});

export interface CommonFields {
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Mutates an existing Mongoose schema to include a `deletedAt` field for soft deletion logic.
 */
export function addSoftDeleteFields(schema: any) {
    schema.add({
        deletedAt: {
            type: Date,
            default: null
        }
    });
    
    return schema;
}
