/**
 * -------------------------------------------------------
 * File: auth.routes.ts
 *
 * Purpose:
 * Central routing logic for all authentication and authorization flows.
 *
 * Responsibilities:
 * - Route login, registration, and logout operations
 * - Manage endpoints for JWT refreshing and password reset workflows
 * - Selectively enforce authentication (e.g., only on password change)
 * -------------------------------------------------------
 */
import { Router } from 'express';
import AuthController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const authController = new AuthController();

router.post('/send-verification-code',      authController.sendVerificationCode.bind(authController));
router.post('/verify-and-register',         authController.verifyAndRegister.bind(authController));
router.post('/login',                       authController.login.bind(authController));
router.post('/register',                    authController.register.bind(authController));
router.post('/forgot-password',             authController.forgotPassword.bind(authController));
router.post('/verify-reset-code',           authController.verifyResetCodeAndResetPassword.bind(authController));
router.post('/logout',                      authController.logout.bind(authController));
router.post('/refresh',                     authController.refreshAccessToken.bind(authController));
router.post('/change-password',             authenticate, authController.changePassword.bind(authController));

export default router;
