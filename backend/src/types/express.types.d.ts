/**
 * -------------------------------------------------------
 * File: express.types.d.ts
 *
 * Purpose:
 * TypeScript module augmentations for Express.
 *
 * Responsibilities:
 * - Extend the Express Request object to include authenticated user details
 * - Align `id` and `_id` usage for controller compatibility
 * -------------------------------------------------------
 */
import "express";

declare global {
  namespace Express {
    interface Request {
      /** Attached by `authenticate` middleware after JWT verification */
      user?: {
        id: string;
        _id: string;   // alias for compatibility with Mongoose-style code
        email: string;
        role?: string;
      };
    }
  }
}
