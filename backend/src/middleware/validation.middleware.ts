/**
 * -------------------------------------------------------
 * File: validation.middleware.ts
 *
 * Purpose:
 * Consolidates Express-Validator result evaluations.
 *
 * Responsibilities:
 * - Intercept requests after express-validator chains
 * - Extract and format validation errors for consistent client responses
 * -------------------------------------------------------
 */
import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';

/**
 * Checks for anomalies surfaced by preceding express-validator logic.
 * Returns 400 Bad Request mapped to specific problematic fields.
 */
export function handleValidation(req: Request, res: Response, next: NextFunction): void {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            message: 'Validation failed',
            details: errors.array().map((err: any) => ({
                field: err.path ?? err.param,
                message: err.msg
            }))
        });
        return;
    }

    next();
}

/**
 * Alias for `handleValidation` ensuring legacy integrations aren't broken.
 */
export const validate = handleValidation;

export default { handleValidation, validate };
