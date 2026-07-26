/**
 * -------------------------------------------------------
 * File: subscription.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for user SaaS subscriptions.
 *
 * Responsibilities:
 * - Define billing boundaries (e.g. storage limits, workspace counts, AI credits)
 * - Map to external payment provider states (e.g. Stripe IDs)
 * -------------------------------------------------------
 */
import mongoose, { Schema, model, Document } from 'mongoose';
import { PlanType, SubscriptionStatus } from '../config/subscription.config';

export interface ISubscription extends Document {
    user: mongoose.Types.ObjectId;
    plan: PlanType;
    status: SubscriptionStatus;
    renewalDate: Date;
    aiCreditsRemaining: number;
    aiCreditsUsed: number;
    aiCreditsLimit: number;
    workspaceStorageUsed: number;
    personalStorageUsed: number;
    workspaceCount: number;
    workspaceProjectCount: number;
    paymentProvider: string | null;
    paymentProviderSubscriptionId: string | null;
    paymentProviderCustomerId: string | null;
    canceledAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscription>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        plan: {
            type: String,
            enum: ['free', 'professional', 'enterprise'],
            default: 'free',
        },
        status: {
            type: String,
            enum: ['active', 'past_due', 'canceled', 'expired'],
            default: 'active',
        },
        renewalDate: { type: Date, default: () => {
            const d = new Date();
            d.setMonth(d.getMonth() + 1);
            d.setDate(1);
            d.setHours(0, 0, 0, 0);
            return d;
        }},
        aiCreditsRemaining: { type: Number, default: 0 },
        aiCreditsUsed: { type: Number, default: 0 },
        aiCreditsLimit: { type: Number, default: 0 },
        workspaceStorageUsed: { type: Number, default: 0 },
        personalStorageUsed: { type: Number, default: 0 },
        workspaceCount: { type: Number, default: 0 },
        workspaceProjectCount: { type: Number, default: 0 },
        paymentProvider: { type: String, default: null },
        paymentProviderSubscriptionId: { type: String, default: null },
        paymentProviderCustomerId: { type: String, default: null },
        canceledAt: { type: Date, default: null },
    },
    { timestamps: true, versionKey: false }
);

SubscriptionSchema.index({ user: 1 });

export const SubscriptionModel =
    (mongoose.models.Subscription as mongoose.Model<ISubscription>) ??
    model<ISubscription>('Subscription', SubscriptionSchema);
