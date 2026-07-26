/**
 * -------------------------------------------------------
 * File: email.config.ts
 *
 * Purpose:
 * Consolidates SMTP server configuration for outbound emails.
 *
 * Responsibilities:
 * - Map SMTP environment variables to a strongly typed object
 * - Provide fallback values for local development
 * -------------------------------------------------------
 */
import 'dotenv/config';

/**
 * Interface defining properties required for SMTP connection.
 */
export interface EmailConfig {
    host: string;
    port: number;
    secure: boolean;
    authUser: string;
    authPass: string;
    frontendUrl: string;
}

/**
 * Standardized configuration payload injected into Nodemailer.
 */
const emailConfig: EmailConfig = {
    host: process.env.EMAIL_HOST || process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || process.env.SMTP_PORT || '587', 10),
    secure: process.env.EMAIL_SECURE === 'true' || process.env.SMTP_SECURE === 'true',
    authUser: process.env.EMAIL_USER || process.env.SMTP_USER || '',
    authPass: process.env.EMAIL_PASS || process.env.SMTP_PASS || '',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
};

export { emailConfig };
