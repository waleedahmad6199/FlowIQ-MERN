/**
 * -------------------------------------------------------
 * File: subscription.middleware.ts
 *
 * Purpose:
 * Enforces subscription-based business rules at the HTTP routing layer.
 *
 * Responsibilities:
 * - Guard workspace and project creation limits
 * - Meter storage utilization and block uploads if quotas are exceeded
 * - Track and validate AI credit expenditure
 * - Ensure active subscription standings (prevent expired access)
 * -------------------------------------------------------
 */
import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { PLAN_LIMITS, PlanType, isEnterprise } from '../config/subscription.config';
import { bypassSubscriptionChecks } from '../utils/demo-account';
import { subscriptionService } from '../services/subscription.service';

function getUserId(req: Request): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId((req.user as any).id);
}

function getUserEmail(req: Request): string | undefined {
    return (req.user as any)?.email;
}

/**
 * Validates that the user's workspace count has not exceeded their plan limits.
 */
export async function checkWorkspaceLimit(req: Request, res: Response, next: NextFunction): Promise<void> {
    if (bypassSubscriptionChecks(getUserEmail(req))) { next(); return; }
    try {
        const userId = getUserId(req);
        const sub = await subscriptionService.getOrCreate(userId, getUserEmail(req));
        const limits = PLAN_LIMITS[sub.plan as PlanType] || PLAN_LIMITS.free;
        if (isEnterprise(sub.plan as PlanType)) { next(); return; }
        if (sub.workspaceCount >= limits.maxWorkspaces) {
            res.status(403).json({ success: false, error: 'You have reached your workspace limit. Please upgrade your plan.' });
            return;
        }
        next();
    } catch { next(); }
}

/**
 * Validates that the workspace's project count has not exceeded their plan limits.
 */
export async function checkProjectLimit(req: Request, res: Response, next: NextFunction): Promise<void> {
    if (bypassSubscriptionChecks(getUserEmail(req))) { next(); return; }
    try {
        const userId = getUserId(req);
        const sub = await subscriptionService.getOrCreate(userId, getUserEmail(req));
        const limits = PLAN_LIMITS[sub.plan as PlanType] || PLAN_LIMITS.free;
        if (isEnterprise(sub.plan as PlanType)) { next(); return; }
        if (sub.workspaceProjectCount >= limits.maxWorkspaceProjects) {
            res.status(403).json({ success: false, error: 'You have reached your project limit. Please upgrade your plan.' });
            return;
        }
        next();
    } catch { next(); }
}

/**
 * Validates incoming file sizes against remaining storage allocations.
 * Factory function supporting either personal or workspace-scoped constraints.
 */
export function checkStorageLimit(scope: 'workspace' | 'personal') {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        if (bypassSubscriptionChecks(getUserEmail(req))) { next(); return; }
        try {
            const userId = getUserId(req);
            const sub = await subscriptionService.getOrCreate(userId, getUserEmail(req));
            const limits = PLAN_LIMITS[sub.plan as PlanType] || PLAN_LIMITS.free;
            if (isEnterprise(sub.plan as PlanType)) { next(); return; }

            const fileSize = parseInt(req.headers['content-length'] || '0');
            if (fileSize <= 0) { next(); return; }

            const used = scope === 'workspace' ? sub.workspaceStorageUsed : sub.personalStorageUsed;
            const limit = scope === 'workspace' ? limits.workspaceStorage : limits.personalStorage;

            if (used + fileSize > limit) {
                res.status(403).json({
                    success: false,
                    error: `You have reached your ${scope === 'workspace' ? 'workspace' : 'personal'} storage limit. Please upgrade your plan or free up space.`
                });
                return;
            }
            next();
        } catch { next(); }
    };
}

/**
 * Asserts the availability of AI compute credits before passing to AI service logic.
 */
export async function checkAICredits(req: Request, res: Response, next: NextFunction): Promise<void> {
    if (bypassSubscriptionChecks(getUserEmail(req))) { next(); return; }
    try {
        const userId = getUserId(req);
        const sub = await subscriptionService.getOrCreate(userId, getUserEmail(req));
        if (isEnterprise(sub.plan as PlanType)) { next(); return; }
        if (sub.aiCreditsRemaining < 1) {
            res.status(402).json({ success: false, error: 'No AI credits remaining. Please upgrade your plan or wait for the monthly reset.' });
            return;
        }
        next();
    } catch { next(); }
}

/**
 * Validates the overarching status of a subscription is active and in good standing.
 */
export async function checkSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
    if (bypassSubscriptionChecks(getUserEmail(req))) { next(); return; }
    try {
        const userId = getUserId(req);
        const sub = await subscriptionService.getOrCreate(userId, getUserEmail(req));
        if (sub.status === 'expired') {
            res.status(403).json({ success: false, error: 'Your subscription has expired. Please renew to continue.' });
            return;
        }
        if (sub.status === 'past_due') {
            res.status(403).json({ success: false, error: 'Your subscription payment is past due. Please update your payment method.' });
            return;
        }
        next();
    } catch { next(); }
}
