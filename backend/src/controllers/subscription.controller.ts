/**
 * -------------------------------------------------------
 * File: subscription.controller.ts
 *
 * Purpose:
 * HTTP controller wrapping the Subscription Service logic.
 *
 * Responsibilities:
 * - Retrieve user subscription states, limits, and usage
 * - Perform plan upgrades and log billing histories
 * - Expose plan tier definitions to the frontend
 * -------------------------------------------------------
 */
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { subscriptionService } from '../services/subscription.service';
import { PLAN_LIMITS, PlanType } from '../config/subscription.config';

function getUserId(req: Request): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId((req.user as any).id);
}

function getUserEmail(req: Request): string | undefined {
    return (req.user as any)?.email;
}

export class SubscriptionController {
    
    /**
     * Gets the active subscription profile for the current user.
     */
    async getSubscription(req: Request, res: Response): Promise<any> {
        try {
            const userId = getUserId(req);
            const userEmail = getUserEmail(req);
            const sub = await subscriptionService.getOrCreate(userId, userEmail);
            return res.status(200).json({
                success: true,
                data: {
                    plan: sub.plan,
                    status: sub.status,
                    renewalDate: sub.renewalDate,
                    aiCreditsRemaining: sub.aiCreditsRemaining,
                    aiCreditsUsed: sub.aiCreditsUsed,
                    aiCreditsLimit: sub.aiCreditsLimit,
                    workspaceCount: sub.workspaceCount,
                    workspaceStorageUsed: sub.workspaceStorageUsed,
                    personalStorageUsed: sub.personalStorageUsed,
                    workspaceProjectCount: sub.workspaceProjectCount,
                    createdAt: sub.createdAt,
                },
            });
        } catch (error: any) {
            console.error('Error fetching subscription:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to fetch subscription' });
        }
    }

    /**
     * Exposes usage metrics for rendering progress bars in the UI.
     */
    async getUsage(req: Request, res: Response): Promise<any> {
        try {
            const userId = getUserId(req);
            const userEmail = getUserEmail(req);
            const usage = await subscriptionService.getUsage(userId, userEmail);
            return res.status(200).json({ success: true, data: usage });
        } catch (error: any) {
            console.error('Error fetching usage:', error.message);
            return res.status(500).json({ success: false, error: 'Failed to fetch usage' });
        }
    }

    /**
     * Upgrades the user's active plan tier.
     */
    async upgrade(req: Request, res: Response): Promise<any> {
        try {
            const userId = getUserId(req);
            const userEmail = getUserEmail(req);
            const { plan } = req.body;

            if (!plan || !['free', 'professional', 'enterprise'].includes(plan)) {
                return res.status(400).json({ success: false, error: 'Invalid plan selected' });
            }

            const sub = await subscriptionService.upgrade(userId, plan as PlanType, userEmail);
            return res.status(200).json({
                success: true,
                message: plan === 'free' ? 'Plan changed to Free' : `Upgraded to ${plan} plan`,
                data: { plan: sub.plan, status: sub.status, renewalDate: sub.renewalDate },
            });
        } catch (error: any) {
            console.error('Error upgrading subscription:', error.message);
            return res.status(error.statusCode || 500).json({ success: false, error: error.message || 'Failed to upgrade subscription' });
        }
    }

    /**
     * Provides the hardcoded limits definitions for the pricing page.
     */
    async getPlans(_req: Request, res: Response): Promise<any> {
        try {
            const plans = Object.entries(PLAN_LIMITS).map(([key, limits]) => ({
                id: key,
                name: limits.label,
                price: limits.price,
                maxWorkspaces: limits.maxWorkspaces,
                maxWorkspaceProjects: limits.maxWorkspaceProjects,
                workspaceStorage: limits.workspaceStorage,
                personalStorage: limits.personalStorage,
                aiCredits: limits.aiCredits,
            }));
            return res.status(200).json({ success: true, data: plans });
        } catch (error: any) {
            return res.status(500).json({ success: false, error: 'Failed to fetch plans' });
        }
    }

    /**
     * Fetches historical ledger of billing updates.
     */
    async getHistory(req: Request, res: Response): Promise<any> {
        try {
            const userId = getUserId(req);
            const history = await subscriptionService.getBillingHistory(userId);
            return res.status(200).json({ success: true, data: history });
        } catch (error: any) {
            return res.status(500).json({ success: false, error: 'Failed to fetch billing history' });
        }
    }

    /**
     * Stub endpoint for routing enterprise inquiries.
     */
    async contactSales(_req: Request, res: Response): Promise<any> {
        return res.status(200).json({
            success: true,
            message: 'Enterprise sales inquiry received. Our team will contact you shortly.',
        });
    }
}
