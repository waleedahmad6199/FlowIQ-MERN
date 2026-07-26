/**
 * -------------------------------------------------------
 * File: subscription.service.ts
 *
 * Purpose:
 * Manages user subscription tiers, quotas, and billing records.
 *
 * Responsibilities:
 * - Initialize free tiers for new users automatically
 * - Track and deduct AI credits or storage allocations
 * - Mutate subscription limits upon upgrade
 * - Periodically reset monthly allowances (e.g. AI credits)
 * -------------------------------------------------------
 */
import mongoose from 'mongoose';
import { SubscriptionModel, ISubscription } from '../schemas/subscription.schema';
import { BillingHistoryModel } from '../schemas/billing-history.schema';
import { PLAN_LIMITS, PlanType, isEnterprise, isUnlimited, AI_CREDIT_COST } from '../config/subscription.config';
import { bypassSubscriptionChecks } from '../utils/demo-account';

export class SubscriptionService {
    /**
     * Resolves an existing subscription or provisions a default 'free' tier if none exists.
     */
    async getOrCreate(userId: mongoose.Types.ObjectId | string, userEmail?: string): Promise<ISubscription> {
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        let sub = await SubscriptionModel.findOne({ user: id }).exec();
        if (!sub) {
            const limits = PLAN_LIMITS.free;
            sub = await SubscriptionModel.create({
                user: id,
                plan: 'free',
                status: 'active',
                renewalDate: this.nextRenewalDate(),
                aiCreditsRemaining: limits.aiCredits,
                aiCreditsUsed: 0,
                aiCreditsLimit: limits.aiCredits,
                workspaceStorageUsed: 0,
                personalStorageUsed: 0,
                workspaceCount: 0,
                workspaceProjectCount: 0,
            });
        }
        if (bypassSubscriptionChecks(userEmail)) {
            sub.aiCreditsRemaining = Infinity;
            sub.aiCreditsLimit = Infinity;
        }
        return sub;
    }

    /**
     * Fetches a subscription purely if it exists.
     */
    async get(userId: mongoose.Types.ObjectId | string): Promise<ISubscription | null> {
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        return SubscriptionModel.findOne({ user: id }).exec();
    }

    /**
     * Aggregates usage metrics against absolute plan limits for client visibility.
     */
    async getUsage(userId: mongoose.Types.ObjectId | string, userEmail?: string) {
        const sub = await this.getOrCreate(userId, userEmail);
        const limits = PLAN_LIMITS[sub.plan as PlanType] || PLAN_LIMITS.free;
        return {
            plan: sub.plan,
            status: sub.status,
            renewalDate: sub.renewalDate,
            workspace: {
                used: sub.workspaceCount,
                limit: limits.maxWorkspaces,
            },
            workspaceProjects: {
                used: sub.workspaceProjectCount,
                limit: limits.maxWorkspaceProjects,
            },
            workspaceStorage: {
                used: sub.workspaceStorageUsed,
                limit: limits.workspaceStorage,
            },
            personalStorage: {
                used: sub.personalStorageUsed,
                limit: limits.personalStorage,
            },
            aiCredits: {
                remaining: sub.aiCreditsRemaining,
                used: sub.aiCreditsUsed,
                limit: sub.aiCreditsLimit,
            },
        };
    }

    /**
     * Upserts a subscription to a higher tier and logs the billing transaction.
     */
    async upgrade(userId: mongoose.Types.ObjectId | string, plan: PlanType, userEmail?: string): Promise<ISubscription> {
        if (bypassSubscriptionChecks(userEmail)) {
            throw Object.assign(new Error('Demo account cannot change plan'), { statusCode: 400 });
        }
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        const limits = PLAN_LIMITS[plan];
        if (!limits) throw Object.assign(new Error('Invalid plan'), { statusCode: 400 });

        const sub = await SubscriptionModel.findOneAndUpdate(
            { user: id },
            {
                $set: {
                    plan,
                    status: 'active',
                    renewalDate: this.nextRenewalDate(),
                    aiCreditsRemaining: limits.aiCredits,
                    aiCreditsUsed: 0,
                    aiCreditsLimit: isEnterprise(plan) ? Infinity : limits.aiCredits,
                },
            },
            { new: true, upsert: true }
        ).exec();

        await BillingHistoryModel.create({
            user: id,
            plan,
            amount: limits.price,
            currency: 'USD',
            status: plan === 'free' ? 'succeeded' : 'pending',
            periodStart: new Date(),
            periodEnd: sub.renewalDate,
        });

        return sub;
    }

    /**
     * Decrements the available pool of AI compute tokens.
     */
    async deductAICredits(userId: mongoose.Types.ObjectId | string, cost: number = AI_CREDIT_COST.generateTasks, userEmail?: string): Promise<void> {
        if (bypassSubscriptionChecks(userEmail)) return;

        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        const sub = await SubscriptionModel.findOne({ user: id }).exec();
        if (!sub || sub.aiCreditsRemaining < cost) {
            throw Object.assign(new Error('No AI credits remaining'), { statusCode: 402 });
        }
        await SubscriptionModel.updateOne(
            { user: id },
            { $inc: { aiCreditsRemaining: -cost, aiCreditsUsed: cost } }
        ).exec();
    }

    async addWorkspaceStorage(userId: mongoose.Types.ObjectId | string, bytes: number, userEmail?: string): Promise<void> {
        if (bypassSubscriptionChecks(userEmail)) return;
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        await SubscriptionModel.updateOne({ user: id }, { $inc: { workspaceStorageUsed: bytes } }).exec();
    }

    async addPersonalStorage(userId: mongoose.Types.ObjectId | string, bytes: number, userEmail?: string): Promise<void> {
        if (bypassSubscriptionChecks(userEmail)) return;
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        await SubscriptionModel.updateOne({ user: id }, { $inc: { personalStorageUsed: bytes } }).exec();
    }

    async removeWorkspaceStorage(userId: mongoose.Types.ObjectId | string, bytes: number): Promise<void> {
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        await SubscriptionModel.updateOne({ user: id }, { $inc: { workspaceStorageUsed: -bytes } }).exec();
    }

    async removePersonalStorage(userId: mongoose.Types.ObjectId | string, bytes: number): Promise<void> {
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        await SubscriptionModel.updateOne({ user: id }, { $inc: { personalStorageUsed: -bytes } }).exec();
    }

    async incrementWorkspaceCount(userId: mongoose.Types.ObjectId | string): Promise<void> {
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        await SubscriptionModel.updateOne({ user: id }, { $inc: { workspaceCount: 1 } }).exec();
    }

    async decrementWorkspaceCount(userId: mongoose.Types.ObjectId | string): Promise<void> {
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        await SubscriptionModel.updateOne({ user: id }, { $inc: { workspaceCount: -1 } }).exec();
    }

    async incrementProjectCount(userId: mongoose.Types.ObjectId | string): Promise<void> {
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        await SubscriptionModel.updateOne({ user: id }, { $inc: { workspaceProjectCount: 1 } }).exec();
    }

    async decrementProjectCount(userId: mongoose.Types.ObjectId | string): Promise<void> {
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        await SubscriptionModel.updateOne({ user: id }, { $inc: { workspaceProjectCount: -1 } }).exec();
    }

    /**
     * Recalls an ordered ledger of previous plan changes and charges.
     */
    async getBillingHistory(userId: mongoose.Types.ObjectId | string) {
        const id = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        return BillingHistoryModel.find({ user: id }).sort({ createdAt: -1 }).limit(50).lean().exec();
    }

    /**
     * Executed via cron jobs to reset usage metrics upon cycle completion.
     */
    async resetMonthly(userId?: mongoose.Types.ObjectId | string): Promise<void> {
        const filter: any = {};
        if (userId) {
            filter.user = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;
        }
        const subscriptions = await SubscriptionModel.find(filter).exec();
        for (const sub of subscriptions) {
            const limits = PLAN_LIMITS[sub.plan as PlanType] || PLAN_LIMITS.free;
            if (sub.plan === 'enterprise') {
                sub.aiCreditsRemaining = Infinity;
                sub.aiCreditsLimit = Infinity;
            } else {
                sub.aiCreditsRemaining = limits.aiCredits;
                sub.aiCreditsLimit = limits.aiCredits;
            }
            sub.aiCreditsUsed = 0;
            sub.renewalDate = this.nextRenewalDate();
            sub.status = 'active';
            await sub.save();
        }
    }

    private nextRenewalDate(): Date {
        const d = new Date();
        d.setMonth(d.getMonth() + 1);
        d.setDate(1);
        d.setHours(0, 0, 0, 0);
        return d;
    }
}

export const subscriptionService = new SubscriptionService();
