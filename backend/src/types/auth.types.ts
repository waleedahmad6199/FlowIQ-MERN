/**
 * -------------------------------------------------------
 * File: auth.types.ts
 *
 * Purpose:
 * Type definitions for authentication tokens and payloads.
 *
 * Responsibilities:
 * - Define the shape of JWT payloads and token pairs
 * -------------------------------------------------------
 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface JwtPayload {
  id: string;
  email: string;
  role?: string;
  iat?: number;
  exp?: number;
}
