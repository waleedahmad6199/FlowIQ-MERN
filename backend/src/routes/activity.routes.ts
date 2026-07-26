/**
 * -------------------------------------------------------
 * File: activity.routes.ts
 *
 * Purpose:
 * Route definitions for system-wide activity feeds.
 *
 * Responsibilities:
 * - Map HTTP GET requests to the ActivityController's list method
 * - Enforce global authentication for all activity routes
 * -------------------------------------------------------
 */
import { Router } from 'express';
import ActivityController from '../controllers/activity.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const activityController = new ActivityController();

router.use(authenticate);
router.get('/', activityController.list.bind(activityController));

export default router;
