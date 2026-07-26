/**
 * -------------------------------------------------------
 * File: utils.ts
 *
 * Purpose:
 * Common utility and helper functions for frontend components.
 *
 * Responsibilities:
 * - Class name merging with Tailwind semantics via `cn`
 * - String and date formatting functions
 * - Generating quick pseudorandom unique IDs
 * -------------------------------------------------------
 */
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    }).format(new Date(date));
}

export function truncate(str: string, maxLen: number = 50): string {
    if (str.length <= maxLen) return str;
    return `${str.slice(0, maxLen)}...`;
}

export function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

export function generateId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}
