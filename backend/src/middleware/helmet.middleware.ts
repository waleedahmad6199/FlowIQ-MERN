/**
 * -------------------------------------------------------
 * File: helmet.middleware.ts
 *
 * Purpose:
 * Integrates Helmet to harden the application.
 *
 * Responsibilities:
 * - Attach secure HTTP headers
 * - Mitigate common vulnerabilities (e.g., XSS, sniffing)
 * -------------------------------------------------------
 */
import helmet from "helmet";

/**
 * Initializes Helmet with configurations tailored for cross-origin setups.
 */
export const helmetMiddleware = helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
});
