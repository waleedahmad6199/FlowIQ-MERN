/**
 * -------------------------------------------------------
 * File: password.reset.validator.ts
 *
 * Purpose:
 * Validation schema for password reset operations.
 *
 * Responsibilities:
 * - Ensure token presence and validate new password constraints
 * -------------------------------------------------------
 */
import { Schema } from "express-validator";

export const passwordResetValidator: Schema = {
  token: {
    in: ["body"],
    notEmpty: { errorMessage: "Reset token is required" },
  },
  password: {
    in: ["body"],
    isLength: { options: { min: 8, max: 128 }, errorMessage: "Password must be 8–128 characters" },
  },
};
