/**
 * -------------------------------------------------------
 * File: cors.middleware.ts
 *
 * Purpose:
 * Configures Cross-Origin Resource Sharing (CORS) rules.
 *
 * Responsibilities:
 * - Restrict API access to whitelisted origins defined in environment variables
 * - Define acceptable HTTP methods and headers
 * -------------------------------------------------------
 */
import cors, { CorsOptions } from "cors";

// Parse allowed origins from environment or default to localhost for development
const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3000").split(",");

const corsOptions: CorsOptions = {
  /**
   * Origin verification callback.
   * Allows requests with no origin (e.g., mobile apps or curl) or strictly matching origins.
   */
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: Origin ${origin} is not allowed`));
    }
  },
  credentials: true, // Allow cookies and authorization headers
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

export const corsMiddleware = cors(corsOptions);
