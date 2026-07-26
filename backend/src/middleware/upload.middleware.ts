/**
 * -------------------------------------------------------
 * File: upload.middleware.ts
 *
 * Purpose:
 * Handles multipart/form-data ingestion.
 *
 * Responsibilities:
 * - Define storage locations and renaming strategies for incoming files via Multer
 * - Set maximum buffer size boundaries to avoid payload limits
 * -------------------------------------------------------
 */
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const uploadsDir = path.join(__dirname, '..', '..', 'uploads');

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, uploadsDir);
    },
    // Remap incoming file names to universally unique identifiers to prevent collisions
    filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${uuidv4()}${ext}`);
    }
});

/**
 * Ready-to-use middleware instance governing file uploads.
 */
export const upload = multer({
    storage,
    limits: { fileSize: 100 * 1024 * 1024 }, // Cap individual files at 100MB
});

export default upload;
