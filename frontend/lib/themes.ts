/**
 * -------------------------------------------------------
 * File: themes.ts
 *
 * Purpose:
 * Defines global theme tokens mapping to CSS custom properties.
 *
 * Responsibilities:
 * - Provide centralized color palettes for light and dark modes
 * - Export ThemeConfig for strict typing in components
 * -------------------------------------------------------
 */
export const themes = {
    light: {
        background: "#ffffff",
        foreground: "#09090b",
        primary: "#6366f1",
        "primary-foreground": "#ffffff",
        secondary: "#f4f4f5",
        "secondary-foreground": "#171717",
        destructive: "#ef4444",
        "destructive-foreground": "#ffffff",
        muted: "#f9fafb",
        "muted-foreground": "#a1a1aa",
        accent: "#eff6ff",
        "accent-foreground": "#2563eb",
        card: "#ffffff",
        "card-foreground": "#09090b"
    },
    dark: {
        background: "#0c0c0d",
        foreground: "#fafafa",
        primary: "#818cf8",
        "primary-foreground": "#ffffff",
        secondary: "#1e1e24",
        "secondary-foreground": "#a6adc8",
        destructive: "#f87171",
        "destructive-foreground": "#000000",
        muted: "#3f3f46",
        "muted-foreground": "#9ca3af",
        accent: "#2563eb",
        "accent-foreground": "#ffffff",
        card: "#18181b",
        "card-foreground": "#fafafa"
    }
} as const;

export type ThemeConfig = typeof themes;
