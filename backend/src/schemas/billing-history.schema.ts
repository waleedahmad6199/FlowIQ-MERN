/**
 * -------------------------------------------------------
 * File: billing-history.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for tracking financial transactions.
 *
 * Responsibilities:
 * - Define the structure for individual billing charges
 * - Map charges to users and specific plan tiers
 * -------------------------------------------------------
 */
import mongoose, { Schema, model, Document } from 'mongoose';
import { PlanType } from '../config/subscription.config';

export interface IBillingHistory extends Document {
    user: mongoose.Types.ObjectId;
    plan: PlanType;
    amount: number;
    currency: string;
    status: 'succeeded' | 'failed' | 'pending' | 'refunded';
    paymentProvider: string | null;
    paymentProviderInvoiceId: string | null;
    periodStart: Date;
    periodEnd: Date;
    createdAt: Date;
}

const BillingHistorySchema = new Schema<IBillingHistory>(
    {
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        plan: { type: String, enum: ['free', 'professional', 'enterprise'], required: true },
        amount: { type: Number, required: true },
        currency: { type: String, default: 'USD' },
        status: {
            type: String,
            enum: ['succeeded', 'failed', 'pending', 'refunded'],
            default: 'pending',
        },
        paymentProvider: { type: String, default: null },
        paymentProviderInvoiceId: { type: String, default: null },
        periodStart: { type: Date, required: true },
        periodEnd: { type: Date, required: true },
    },
    { timestamps: true, versionKey: false }
);

// Optimize query performance for user billing tables sorted by date
BillingHistorySchema.index({ user: 1, createdAt: -1 });

export const BillingHistoryModel =
    (mongoose.models.BillingHistory as mongoose.Model<IBillingHistory>) ??
    model<IBillingHistory>('BillingHistory', BillingHistorySchema);
