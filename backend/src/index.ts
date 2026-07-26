/**
 * -------------------------------------------------------
 * File: index.ts
 *
 * Purpose:
 * Core application setup for the backend Express server.
 *
 * Responsibilities:
 * - Construct the Express application instance
 * - Register global middleware (CORS, Helmet, Body Parsers, Rate Limits)
 * - Mount API routers and health checks
 * - Attach the unified error handler (must be last)
 * -------------------------------------------------------
 */
import express from "express";
import { corsMiddleware } from "./middleware/cors.middleware";
import { helmetMiddleware } from "./middleware/helmet.middleware";
import { apiLimiter } from "./middleware/rateLimiter.middleware";
import { errorHandler } from "./middleware/error.middleware";
import apiRouter from "./routes/index";

/**
 * createApp — constructs the Express application without starting the server.
 * Kept separate from `main.ts` for easier testing.
 */
export function createApp() {
  const app = express();

  // Security headers
  app.use(helmetMiddleware);
  app.use(corsMiddleware);

  // Body parsing
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Rate limiting
  app.use("/api", apiLimiter);

  // Routes
  app.use("/api/v1", apiRouter);

  // Health check
  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  // Unified error handler — must be last
  app.use(errorHandler);

  return app;
}
