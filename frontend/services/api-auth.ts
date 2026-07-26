/**
 * -------------------------------------------------------
 * File: api-auth.ts
 *
 * Purpose:
 * API client service handling all authentication related requests.
 *
 * Responsibilities:
 * - Wrap backend endpoints for login, registration, and logout
 * - Handle email verification and password reset flows
 * - Retrieve and update the current user's profile
 * -------------------------------------------------------
 */
import { apiClient } from "@/axios";
import { ApiResponse, User } from "@/types";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export const authService = {
  sendVerificationCode: async (email: string): Promise<ApiResponse<{ message: string }>> => {
    return apiClient.post<ApiResponse<{ message: string }>>("/auth/send-verification-code", { email });
  },
  verifyAndRegister: async (data: RegisterRequest & { code: string }): Promise<ApiResponse<LoginResponse>> => {
    return apiClient.post<ApiResponse<LoginResponse>>("/auth/verify-and-register", data);
  },
  login: async (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    return apiClient.post<ApiResponse<LoginResponse>>("/auth/login", data);
  },
  register: async (data: RegisterRequest): Promise<ApiResponse<User>> => {
    return apiClient.post<ApiResponse<User>>("/auth/register", data);
  },
  forgotPassword: async (email: string): Promise<ApiResponse<{ message: string }>> => {
    return apiClient.post<ApiResponse<{ message: string }>>("/auth/forgot-password", { email });
  },
  verifyResetCode: async (email: string, code: string, password: string): Promise<ApiResponse<{ message: string }>> => {
    return apiClient.post<ApiResponse<{ message: string }>>("/auth/verify-reset-code", { email, code, password });
  },
  resetPassword: async (
    token: string,
    password: string,
  ): Promise<ApiResponse<User>> => {
    return apiClient.post<ApiResponse<User>>("/auth/reset-password", {
      token,
      password,
    });
  },
  me: async (): Promise<ApiResponse<User>> => {
    return apiClient.get<ApiResponse<User>>("/auth/me");
  },
  logout: async (): Promise<void> => {
    await apiClient.post("/auth/logout");
  },
  changePassword: async (
    currentPassword: string,
    newPassword: string,
  ): Promise<ApiResponse<void>> => {
    return apiClient.patch<ApiResponse<void>>("/auth/change-password", {
      currentPassword,
      newPassword,
    });
  },
  updateProfile: async (
    name?: string | null,
    avatarUrl?: string | null,
  ): Promise<ApiResponse<User>> => {
    return apiClient.put<ApiResponse<User>>("/auth/profile", {
      name,
      avatarUrl,
    });
  },
  resendVerificationEmail: async (): Promise<void> => {
    await apiClient.post("/auth/resend-verification");
  },
};

export default authService;
