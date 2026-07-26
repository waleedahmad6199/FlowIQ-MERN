/**
 * -------------------------------------------------------
 * File: activity-cleanup.service.ts
 *
 * Purpose:
 * Background worker for pruning historical activity logs.
 *
 * Responsibilities:
 * - Periodically scan user retention settings
 * - Delete activity entries that exceed user-configured retention thresholds
 * - Log summary records of automated cleanup operations
 * -------------------------------------------------------
 */
import { ActivityModel } from '../schemas/activity.schema';
import { UserModel } from '../schemas/user.schema';
import { logActivity } from './activity.service';

let cleanupInterval: ReturnType<typeof setInterval> | null = null;

/**
 * Initializes the background loop for purging stale activity logs.
 * Runs every 60 seconds.
 */
export function startActivityCleanup() {
    if (cleanupInterval) return;
    cleanupInterval = setInterval(performCleanup, 60_000);
    performCleanup(); // initial trigger
}

/**
 * Terminates the background cleanup loop.
 */
export function stopActivityCleanup() {
    if (cleanupInterval) {
        clearInterval(cleanupInterval);
        cleanupInterval = null;
    }
}

/**
 * Sweeps the database for old activity entries based on individual user preferences.
 */
async function performCleanup() {
    try {
        const users = await UserModel.find({
            historyRetention: { $ne: null },
            historyRetentionUpdatedAt: { $ne: null },
        }).exec();

        for (const user of users) {
            const retentionHours = user.historyRetention;
            if (!retentionHours || retentionHours <= 0) continue;

            const updatedAt = user.historyRetentionUpdatedAt;
            if (!updatedAt) continue;

            const cutoff = new Date(updatedAt.getTime() + retentionHours * 3600_000);
            // Wait until the cutoff duration has elapsed since the last update
            if (cutoff > new Date()) continue;

            const result = await ActivityModel.deleteMany({
                createdAt: { $lt: cutoff },
            }).exec();

            if (result.deletedCount > 0) {
                await logActivity({
                    entityType: 'project',
                    entityId: user._id,
                    entityName: `History auto-cleared (${formatRetention(retentionHours)})`,
                    action: 'deleted',
                    user: user._id as any,
                    details: `Cleared ${result.deletedCount} activity entries older than ${formatRetention(retentionHours)}`,
                });

                await UserModel.updateOne(
                    { _id: user._id },
                    { $set: { historyRetentionUpdatedAt: new Date() } },
                ).exec();
            }
        }
    } catch (err) {
        console.error('Activity cleanup error:', (err as Error).message);
    }
}

/**
 * Utility to map hour amounts to human-readable strings.
 */
function formatRetention(hours: number): string {
    if (hours <= 24) return '24 hours';
    if (hours <= 168) return '7 days';
    if (hours <= 720) return '1 month';
    return '1 year';
}
