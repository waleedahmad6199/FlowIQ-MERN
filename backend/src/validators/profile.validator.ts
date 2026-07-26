/**
 * -------------------------------------------------------
 * File: profile.validator.ts
 *
 * Purpose:
 * Validation schema for user profile updates.
 *
 * Responsibilities:
 * - Apply optional constraints to name and email modifications
 * -------------------------------------------------------
 */
import { Schema } from "express-validator";

export const profileValidator: Schema = {
  name: {
    in: ["body"],
    optional: true,
    isLength: { options: { min: 2 }, errorMessage: "Name must be at least 2 characters" },
  },
  email: {
    in: ["body"],
    optional: true,
    isEmail: { errorMessage: "Valid email required" },
    normalizeEmail: true,
  },
};
