/**
 * -------------------------------------------------------
 * File: auth.schema.ts
 *
 * Purpose:
 * Zod validation schemas for authentication endpoints.
 *
 * Responsibilities:
 * - Validate payloads for login, registration, and password resets
 * - Enforce strict password complexity requirements
 * - Export inferred TypeScript types for request body casting
 * -------------------------------------------------------
 */
import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required')
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
    name: z.string().min(2).max(50),
    email: z.string().email('Invalid email address'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain an uppercase letter')
        .regex(/\d/, 'Password must contain a number'),
    role: z.enum(['USER', 'ADMIN']).optional().default('USER')
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const passwordResetSchema = z.object({
    token: z.string().min(1),
    newPassword: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain an uppercase letter')
        .regex(/\d/, 'Password must contain a number')
});

export type PasswordResetInput = z.infer<typeof passwordResetSchema>;

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain an uppercase letter')
        .regex(/\d/, 'Password must contain a number'),
    confirmPassword: z.string().min(1)
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"]
});

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const tokenVerificationSchema = z.object({
    token: z.string().min(1)
});

export type TokenVerificationInput = z.infer<typeof tokenVerificationSchema>;
