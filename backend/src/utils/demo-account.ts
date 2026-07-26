/**
 * -------------------------------------------------------
 * File: demo-account.ts
 *
 * Purpose:
 * Centralizes logic for the globally available public demo account.
 *
 * Responsibilities:
 * - Identify whether an active session maps to the demo account
 * - Expose functions to bypass standard billing/quota gates for demo paths
 * -------------------------------------------------------
 */
import { UserModel } from '../schemas/user.schema';

const DEMO_USER_EMAIL = process.env.DEMO_ACCOUNT_EMAIL || 'demo@flowiq.app';

/**
 * Validates against the known demo email.
 */
export function isDemoAccount(userEmail?: string): boolean {
    if (!userEmail) return false;
    return userEmail.toLowerCase().trim() === DEMO_USER_EMAIL.toLowerCase().trim();
}

/**
 * Gate check mapped exclusively to demo account rules.
 */
export function bypassSubscriptionChecks(userEmail?: string): boolean {
    return isDemoAccount(userEmail);
}

/**
 * Database-backed validation checking the explicit `isDemoAccount` flag.
 */
export async function isDemoAccountById(userId: string): Promise<boolean> {
    try {
        const user = await UserModel.findById(userId).select('isDemoAccount email').lean().exec();
        if (!user) return false;
        if ((user as any)?.isDemoAccount) return true;
        return isDemoAccount((user as any)?.email);
    } catch {
        return false;
    }
}

export { DEMO_USER_EMAIL };
