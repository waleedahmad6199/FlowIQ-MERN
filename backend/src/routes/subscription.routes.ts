/**
 * -------------------------------------------------------
 * File: subscription.routes.ts
 *
 * Purpose:
 * API endpoints for managing billing, plans, and quota usage.
 *
 * Responsibilities:
 * - Handle upgrades, usage lookups, and plan retrieval
 * - Apply JWT authentication to secure billing histories
 * -------------------------------------------------------
 */
import { Router } from 'express';
import { SubscriptionController } from '../controllers/subscription.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();
const subscriptionController = new SubscriptionController();

router.use(authenticateToken);

router.get('/', (req, res) => subscriptionController.getSubscription(req, res));
router.get('/usage', (req, res) => subscriptionController.getUsage(req, res));
router.post('/upgrade', (req, res) => subscriptionController.upgrade(req, res));
router.get('/plans', (req, res) => subscriptionController.getPlans(req, res));
router.get('/history', (req, res) => subscriptionController.getHistory(req, res));
router.post('/contact-sales', (req, res) => subscriptionController.contactSales(req, res));

export default router;
