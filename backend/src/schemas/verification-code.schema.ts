/**
 * -------------------------------------------------------
 * File: verification-code.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for numeric verification/reset codes.
 *
 * Responsibilities:
 * - Define TTL constraints (expiration) for security codes
 * - Ensure single-use via a boolean flag
 * -------------------------------------------------------
 */
import mongoose, { Schema, model, Document } from 'mongoose';

export interface IVerificationCode extends Document {
  email: string;
  code: string;
  expiresAt: Date;
  used: boolean;
  createdAt: Date;
}

const VerificationCodeSchema = new Schema<IVerificationCode>({
  email: { type: String, required: true, index: true },
  code: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  used: { type: Boolean, default: false },
}, { timestamps: true });

VerificationCodeSchema.index({ email: 1, code: 1 });

export const VerificationCodeModel =
  (mongoose.models.VerificationCode as mongoose.Model<IVerificationCode>) ??
  model<IVerificationCode>('VerificationCode', VerificationCodeSchema);

export default VerificationCodeModel;
