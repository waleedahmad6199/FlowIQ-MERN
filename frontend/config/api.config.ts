/**
 * -------------------------------------------------------
 * File: api.config.ts
 *
 * Purpose:
 * Centralizes API endpoint paths and request configuration constants.
 *
 * Responsibilities:
 * - Define BASE_URL and fallback timeout limits
 * - Export a strictly typed dictionary of backend routes
 * -------------------------------------------------------
 */
export const API_CONFIG = {
    BASE_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1",
    TIMEOUT: 30_000,
    ENDPOINTS: {
        AUTH: {
            LOGIN: "/auth/login",
            REGISTER: "/auth/register",
            FORGOT_PASSWORD: "/auth/forgot-password",
            RESET_PASSWORD: (token: string) => `/auth/reset-password/${token}`,
            CHANGE_PASSWORD: "/auth/change-password",
            REFRESH_TOKEN: "/auth/refresh-token"
        },
        USERS: {
            PROFILE: "/users/profile",
            UPDATE_PROFILE: "/users/profile",
            CHANGE_PASSWORD: "/users/password/change",
            DELETE_ACCOUNT: "/users/account",
            AVATAR: "/users/avatar"
        },
        WORKSPACES: {
            CREATE: "/workspaces/create",
            PROFILE: (workspaceId?: string) => `/workspaces/profile${workspaceId ? `?workspaceId=${workspaceId}` : ""}`,
            UPDATE: "/workspaces/profile",
            DELETE: "/workspaces/profile",
            INVITE: "/workspaces/invite",
            JOIN: "/workspaces/join"
        },
        PROJECTS: {
            CREATE: "/projects/create",
            LIST: (workspaceId?: string) => `/projects${workspaceId ? `?workspaceId=${workspaceId}` : ""}`,
            GET: "/projects/:id",
            UPDATE: "/projects/:id",
            DELETE: "/projects/:id"
        },
        TASKS: {
            CREATE: "/tasks/create",
            LIST: (projectId?: string) => `/tasks${projectId ? `?projectId=${projectId}` : ""}`,
            GET: "/tasks/:id",
            UPDATE: "/tasks/:id",
            DELETE: "/tasks/:id"
        }
    }
} as const;

export type ApiConfig = typeof API_CONFIG;
