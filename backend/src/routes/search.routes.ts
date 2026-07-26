/**
 * -------------------------------------------------------
 * File: search.routes.ts
 *
 * Purpose:
 * Endpoint configuration for the global omnibar search.
 *
 * Responsibilities:
 * - Route query parameters to the SearchController
 * - Require JWT authentication
 * -------------------------------------------------------
 */
import { Router } from 'express';
import SearchController from '../controllers/search.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();
const searchController = new SearchController();

router.use(authenticateToken);
router.get('/', searchController.globalSearch.bind(searchController));

export default router;
