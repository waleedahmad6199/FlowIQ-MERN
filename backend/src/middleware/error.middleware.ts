/**
 * -------------------------------------------------------
 * File: error.middleware.ts
 *
 * Purpose:
 * Global error interception and formatting.
 *
 * Responsibilities:
 * - Catch unhandled synchronous errors and format a uniform JSON response
 * - Catch unhandled asynchronous rejections when wrapped
 * - Log stack traces contextually (suppressed in production)
 * -------------------------------------------------------
 */
import { Request, Response, NextFunction } from 'express';
import winston from '../utils/logger';

/**
 * Specialized Error class for operational issues, mapped to specific HTTP status codes.
 */
class AppError extends Error {
    public statusCode: number;
    public isOperational: boolean = true;

    constructor(message: string, statusCode: number = 500) {
        super(message);
        this.statusCode = statusCode;
    }
}

/**
 * Primary error handling boundary for Express requests.
 */
export function errorHandler(
    err: any,
    _req: Request,
    res: Response,
    _next: NextFunction
): void {
    // Log error with context for debugging
    winston.error(`Unhandled error: ${err.message}`, {
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
        ip: _req.ip || 'unknown',
        route: _req.originalUrl
    });

    const statusCode = err.statusCode || 500;
    // Scrub sensitive details from public responses in production
    const message = process.env.NODE_ENV === 'production' 
        ? 'Internal server error. Our team has been notified.' 
        : err.message || 'An unexpected error occurred';

    res.status(statusCode).json({
        success: false,
        error: message,
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
    });
}

/**
 * Utility wrapper to capture unhandled promise rejections inside async route handlers.
 */
export function asyncErrorHandler(
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    // Catch errors from async/await handlers
    errorHandler(err, req, res, next);
}

export default { AppError, errorHandler, asyncErrorHandler };
