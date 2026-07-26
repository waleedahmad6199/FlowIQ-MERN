/**
 * -------------------------------------------------------
 * File: login.validator.ts
 *
 * Purpose:
 * Validation schema for user login requests.
 *
 * Responsibilities:
 * - Verify presence and format of email and password
 * - Normalize email inputs for consistency
 * -------------------------------------------------------
 */
import { Schema } from "express-validator";

export const loginValidator: Schema = {
  email: {
    in: ["body"],
    isEmail: { errorMessage: "Valid email required" },
    normalizeEmail: true,
  },
  password: {
    in: ["body"],
    notEmpty: { errorMessage: "Password is required" },
    isLength: { options: { min: 8 }, errorMessage: "Password must be at least 8 characters" },
  },
};
