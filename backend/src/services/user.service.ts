/**
 * -------------------------------------------------------
 * File: user.service.ts
 *
 * Purpose:
 * Higher-level abstraction for mutating user records and integrating third-party APIs.
 *
 * Responsibilities:
 * - Handle avatar file uploads directly to Cloudinary
 * - Retrieve user details and enforce existence checks
 * - Wrap repository updates
 * -------------------------------------------------------
 */
import { userRepo } from '../repositories/user.repo';
import { v2 as cloudinaryV2 } from 'cloudinary';
import { cloudinaryConfig } from '../config/cloudinary.config';

// Initialize Cloudinary with credentials from config
cloudinaryV2.config({
  cloud_name: cloudinaryConfig.cloudName,
  api_key: cloudinaryConfig.apiKey,
  api_secret: cloudinaryConfig.apiSecret,
});

export const userService = {
  /**
   * Retrieves a user by their system ID, failing fast if absent.
   */
  async findById(id: string) {
    const user = await userRepo.findById(id);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    return user;
  },

  /**
   * Pushes partial updates to a user's core profile.
   */
  async updateProfile(id: string, payload: Record<string, unknown>) {
    return userRepo.update(id, payload);
  },

  /**
   * Streams a binary buffer payload to Cloudinary and persists the resulting CDN URL to the user record.
   */
  async uploadAvatar(userId: string, file: Express.Multer.File) {
    const result = await cloudinaryV2.uploader.upload(
      file.path,
      { 
        folder: 'flowiq/avatars', 
        public_id: userId,
        overwrite: true,
        transformation: [
          { width: 500, height: 500, crop: "limit" },
          { quality: "auto", fetch_format: "auto" }
        ]
      },
    );
    await userRepo.update(userId, { avatar: result.secure_url });
    return { avatarUrl: result.secure_url };
  },
};
