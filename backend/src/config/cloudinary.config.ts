/**
 * -------------------------------------------------------
 * File: cloudinary.config.ts
 *
 * Purpose:
 * Stores configuration settings for the Cloudinary integration.
 *
 * Responsibilities:
 * - Provide strongly typed environment variables for Cloudinary SDK
 * - Ensure API keys and secrets are loaded gracefully
 * -------------------------------------------------------
 */
import 'dotenv/config';

/**
 * Cloudinary configuration interface.
 */
export interface CloudinaryConfig {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
}

/**
 * Singleton configuration object containing Cloudinary credentials.
 * Falls back to empty strings if environment variables are missing.
 */
const cloudinaryConfig: CloudinaryConfig = {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || ''
};

export { cloudinaryConfig };
