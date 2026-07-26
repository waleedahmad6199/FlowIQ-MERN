/**
 * -------------------------------------------------------
 * File: jwt.config.ts
 *
 * Purpose:
 * Handles JSON Web Token (JWT) secret keys and expiration settings.
 *
 * Responsibilities:
 * - Expose secure configuration for generating auth tokens
 * - Maintain expiration times for access and refresh rotation
 * -------------------------------------------------------
 */
import 'dotenv/config';

/**
 * Configuration interface for JWT token lifecycles and secrets.
 */
export interface JwtConfig {
    accessTokenSecret: string;
    refreshTokenSecret: string;
    accessTokenExpiresIn: number; // seconds
    refreshTokenExpiresIn: number; // seconds
    refreshRotationEnabled: boolean;
}

/**
 * Global JWT settings populated from the environment.
 */
const jwtConfig: JwtConfig = {
    accessTokenSecret: process.env.ACCESS_TOKEN_SECRET || 'default-access-secret',
    refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET || 'default-refresh-secret',
    accessTokenExpiresIn: parseInt(process.env.ACCESS_TOKEN_EXPIRES_IN || '900', 10), // 15 minutes
    refreshTokenExpiresIn: parseInt(process.env.REFRESH_TOKEN_EXPIRES_IN || '604800', 10), // 7 days
    refreshRotationEnabled: process.env.ENABLE_REFRESH_ROTATION === 'true'
};

export { jwtConfig };
