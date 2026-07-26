/**
 * -------------------------------------------------------
 * File: rateLimiter.middleware.ts
 *
 * Purpose:
 * Prevents abuse and throttles excessive requests using Express Rate Limit.
 *
 * Responsibilities:
 * - Define a global rate limiter for general endpoint protection
 * - Define strict limiters for high-value targets (e.g., Auth)
 * - Apply moderate limiters to general API calls
 * -------------------------------------------------------
 */
import rateLimit from 'express-rate-limit';

/**
 * Sweeping baseline limiter for the entire application.
 */
export const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200, // limit each IP to 200 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests from this IP. Please try again later.' }
});

/**
 * Aggressive limiter guarding authentication and credential endpoints.
 */
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // strict limit on login/register attempts per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts. Please try again in a few minutes.' }
});

/**
 * Tailored limiter for core API interactions.
 */
export const apiLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100, // moderate limit for general API calls
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please slow down.' }
});

export default { globalLimiter, authLimiter, apiLimiter };
