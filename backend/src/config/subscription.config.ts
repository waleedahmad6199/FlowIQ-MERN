/**
 * -------------------------------------------------------
 * File: subscription.config.ts
 *
 * Purpose:
 * Defines the tiered plan limitations, features, and pricing structures.
 *
 * Responsibilities:
 * - Provide a centralized source of truth for plan limits (workspaces, storage)
 * - Provide helper functions to check plan bounds
 * -------------------------------------------------------
 */

/**
 * Hardcoded limit definitions for each subscription tier.
 */
export const PLAN_LIMITS = {
    free: {
        maxWorkspaces: 3,
        maxWorkspaceProjects: 10,
        workspaceStorage: 2 * 1024 * 1024 * 1024,
        personalStorage: 1 * 1024 * 1024 * 1024,
        aiCredits: 25,
        label: 'Free',
        price: 0,
    },
    professional: {
        maxWorkspaces: 20,
        maxWorkspaceProjects: 100,
        workspaceStorage: 20 * 1024 * 1024 * 1024,
        personalStorage: 5 * 1024 * 1024 * 1024,
        aiCredits: 200,
        label: 'Professional',
        price: 15,
    },
    enterprise: {
        maxWorkspaces: Infinity,
        maxWorkspaceProjects: Infinity,
        workspaceStorage: Infinity,
        personalStorage: Infinity,
        aiCredits: Infinity,
        label: 'Enterprise',
        price: -1, // Custom pricing flag
    },
} as const;

export type PlanType = keyof typeof PLAN_LIMITS;
export type SubscriptionStatus = 'active' | 'past_due' | 'canceled' | 'expired';

/**
 * AI credit cost deductions per action type.
 */
export const AI_CREDIT_COST = {
    generateTasks: 1,
    generateProjectSummary: 1,
    aiChat: 1,
} as const;

/**
 * Checks if the current plan type is Enterprise.
 * @param plan The string representing the plan type.
 */
export function isEnterprise(plan: PlanType): boolean {
    return plan === 'enterprise';
}

/**
 * Checks if a specific limit is unbounded (Infinity).
 * @param val The numeric limit value to check.
 */
export function isUnlimited(val: number): boolean {
    return val === Infinity;
}
