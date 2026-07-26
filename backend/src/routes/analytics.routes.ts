/**
 * -------------------------------------------------------
 * File: analytics.routes.ts
 *
 * Purpose:
 * Endpoint configurations for dashboard statistics and metric reporting.
 *
 * Responsibilities:
 * - Connect dashboard overview logic and task aggregation logic to their respective HTTP endpoints
 * - Enforce JWT validation for all metric requests
 * -------------------------------------------------------
 */
import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();
const controller = new AnalyticsController();

router.use(authenticateToken);

router.get('/dashboard', controller.getDashboard);
router.get('/tasks', controller.getTasksActivity);

export default router;
