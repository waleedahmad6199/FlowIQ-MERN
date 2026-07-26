/**
 * -------------------------------------------------------
 * File: auth.middleware.ts
 *
 * Purpose:
 * Express middleware for authentication and authorization.
 *
 * Responsibilities:
 * - Verify incoming JWT Bearer tokens
 * - Attach decoded user payloads to the Express Request object
 * - Restrict endpoint access based on required user roles
 * -------------------------------------------------------
 */
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt.config';

/**
 * Verifies the Bearer token and attaches the decoded payload to `req.user`.
 * Blocks access with a 401 response if the token is missing, invalid, or expired.
 */
export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorised' });
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, jwtConfig.accessTokenSecret) as {
      id: string;
      email: string;
      role?: string;
    };
    // Attach user information to request context
    req.user = { ...payload, _id: payload.id };
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

/** 
 * @deprecated Use `authenticate` instead. Kept for backward compatibility.
 */
export const authenticateToken = authenticate;

/**
 * Curried middleware to enforce Role-Based Access Control (RBAC).
 * Assumes `authenticate` middleware has already run.
 * 
 * @param roles - A variadic list of acceptable roles
 */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes((req.user as any).role)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    next();
  };
}
