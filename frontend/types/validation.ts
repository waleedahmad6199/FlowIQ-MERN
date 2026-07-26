/**
 * -------------------------------------------------------
 * File: validation.ts
 *
 * Purpose:
 * Zod validation schemas for forms across the application.
 *
 * Responsibilities:
 * - Provide strict client-side validation logic
 * - Ensure inputs comply with expected backend constraints
 * -------------------------------------------------------
 */
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email or username is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Z]/, 'Password must contain an uppercase letter'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').max(30).regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName: z.string().min(1, 'Last name is required').max(50),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Z]/, 'Password must contain an uppercase letter'),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Missing password reset token'),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Z]/, 'Password must contain an uppercase letter'),
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const taskFormSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(200),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  dueDate: z.string().optional(),
});

export type TaskFormInput = z.infer<typeof taskFormSchema>;

export const columnFormSchema = z.object({
  name: z.string().min(1, 'Column name is required').max(50),
});

export type ColumnFormInput = z.infer<typeof columnFormSchema>;

export const workspaceFormSchema = z.object({
  name: z.string().min(2, 'Workspace must have at least 2 characters'),
});

export type WorkspaceFormInput = z.infer<typeof workspaceFormSchema>;

export const projectFormSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(100),
  description: z.string().optional(),
});

export type ProjectFormInput = z.infer<typeof projectFormSchema>;
