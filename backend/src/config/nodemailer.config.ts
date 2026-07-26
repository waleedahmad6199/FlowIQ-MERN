/**
 * -------------------------------------------------------
 * File: nodemailer.config.ts
 *
 * Purpose:
 * Creates and configures the Nodemailer transporter instance
 * used by the email service for outbound communications.
 *
 * Responsibilities:
 * - Initialize a Nodemailer transporter from SMTP env vars
 * - Export default "from" address for outgoing emails
 * -------------------------------------------------------
 */
import nodemailer from "nodemailer";

/**
 * Pre-configured Nodemailer transport using SMTP credentials
 * from environment variables. Used by email.service.ts to send
 * verification codes, password resets, and notifications.
 */
export const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT ?? 587),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Default sender address for all outbound emails.
 * Override via the EMAIL_FROM environment variable.
 */
export const emailFrom = process.env.EMAIL_FROM ?? "no-reply@flowiq.app";
