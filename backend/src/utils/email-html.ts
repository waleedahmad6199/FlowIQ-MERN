/**
 * -------------------------------------------------------
 * File: email-html.ts
 *
 * Purpose:
 * Inline generator for transactional HTML emails.
 *
 * Responsibilities:
 * - Export template functions for verification, passwords, and invites
 * -------------------------------------------------------
 */
export function generateVerificationEmailTemplate(name: string, token: string): string {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8"/>
            <title>Email Verification</title>
        </head>
        <body style="font-family: Arial, sans-serif; margin: 0;">
            <div style="max-width: 600px; margin: auto; padding: 20px;">
                <h1>Welcome to FlowIQ!</h1>
                <p>${name},</p>
                <p>Please verify your email address by clicking the link below:</p>
                <a href="https://projectflow.app/verify?token=${token}" 
                   style="display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 6px;">
                    Verify Email
                </a>
                <p>This link will expire in 24 hours.</p>
            </div>
        </body>
        </html>`;
}

export function generatePasswordResetTemplate(name: string, token: string): string {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8"/>
            <title>Password Reset</title>
        </head>
        <body style="font-family: Arial, sans-serif; margin: 0;">
            <div style="max-width: 600px; margin: auto; padding: 20px;">
                <h1>Password Reset Request</h1>
                <p>${name},</p>
                <p>You requested a password reset. Click the button below to set a new password:</p>
                <a href="https://projectflow.app/reset-password?token=${token}" 
                   style="display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 6px;">
                    Reset Password
                </a>
                <p>This link will expire in 1 hour.</p>
            </div>
        </body>
        </html>`;
}

export function generateInviteEmailTemplate(inviterName: string, workspaceName: string): string {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8"/>
            <title>Workspace Invitation</title>
        </head>
        <body style="font-family: Arial, sans-serif; margin: 0;">
            <div style="max-width: 600px; margin: auto; padding: 20px;">
                <h1>You've been invited to join a workspace</h1>
                <p>${inviterName} has invited you to collaborate on "${workspaceName}".</p>
                <a href="https://projectflow.app/accept-invite" 
                   style="display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 6px;">
                    Join Workspace
                </a>
            </div>
        </body>
        </html>`;
}

export default { generateVerificationEmailTemplate, generatePasswordResetTemplate, generateInviteEmailTemplate };
