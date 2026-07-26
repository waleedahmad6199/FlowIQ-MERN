/**
 * -------------------------------------------------------
 * File: id-generator.ts
 *
 * Purpose:
 * Cryptographically secure ID and token generation logic.
 *
 * Responsibilities:
 * - Generate universally unique v4 UUIDs
 * - Yield random hex strings for generic tokens
 * -------------------------------------------------------
 */
import crypto from 'crypto';

/**
 * Dispenses a standard v4 UUID string.
 */
export function generateId(): string {
    return crypto.randomUUID(); // Returns a v4 UUID like "550e8400-e29b-41d4-a716-446655440000"
}

/**
 * Computes a random hexadecimal byte sequence.
 */
export function generateVerificationToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
}

export default { generateId, generateVerificationToken };
