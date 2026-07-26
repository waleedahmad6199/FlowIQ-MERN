/**
 * -------------------------------------------------------
 * File: logger.ts
 *
 * Purpose:
 * Winston-based centralized logging pipeline.
 *
 * Responsibilities:
 * - Colorize and format standard-out logs during local development
 * - Automatically route error and combined logs to persistent files
 * -------------------------------------------------------
 */
import winston from 'winston';

const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
    ),
    defaultMeta: { service: 'api-server' },
    transports: [
        // Always log errors to console (even in production)
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.timestamp(),
                winston.format.printf(({ timestamp, level, message }) => 
                    `${timestamp} ${level.toUpperCase()}: ${message}`
                )
            ),
            silent: process.env.LOG_LEVEL === 'silent' || !process.env.NODE_ENV // Only in development
        }),
        // Rotating file transport for production logs
        new winston.transports.File({
            filename: 'logs/error.log',
            level: 'error',
        }),
        new winston.transports.File({
            filename: 'logs/combined.log'
        })
    ]
});

export default logger;
