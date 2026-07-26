/**
 * -------------------------------------------------------
 * File: register.validator.ts
 *
 * Purpose:
 * Validation schema for new user registrations.
 *
 * Responsibilities:
 * - Enforce requirements for name, email, and password during sign-up
 * -------------------------------------------------------
 */
import { Schema } from "express-validator";

export const registerValidator: Schema = {
  name: {
    in: ["body"],
    notEmpty: { errorMessage: "Name is required" },
    isLength: { options: { min: 2 }, errorMessage: "Name must be at least 2 characters" },
  },
  email: {
    in: ["body"],
    isEmail: { errorMessage: "Valid email required" },
    normalizeEmail: true,
  },
  password: {
    in: ["body"],
    isLength: { options: { min: 8, max: 128 }, errorMessage: "Password must be 8–128 characters" },
  },
};
