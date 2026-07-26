/**
 * -------------------------------------------------------
 * File: api-client.ts
 *
 * Purpose:
 * Object-oriented wrapper for standard Axios HTTP calls.
 *
 * Responsibilities:
 * - Instantiate an Axios client with base configurations
 * - Intercept requests to inject JWT auth tokens
 * - Catch 401 Unauthorized responses to trigger token refresh workflows
 * - Provide typed helper methods (get, post, put, delete, patch)
 * -------------------------------------------------------
 */
import axios, { type AxiosInstance, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/auth-store';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || '',
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
      withCredentials: true,
    });

    this.client.interceptors.request.use(
      (config) => {
        const token = useAuthStore.getState().accessToken;
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      () => Promise.reject(new Error('Request error')),
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error: any) => {
        const originalConfig = error.config as InternalAxiosRequestConfig;
        if (!originalConfig) return Promise.reject(error);

        if ([401, 403].includes(error.response?.status)) {
          if (error.config.url?.includes('/auth/refresh')) return Promise.reject(error);

          try {
            await this.client.post('/auth/refresh', {}, { withCredentials: true });
            const token = useAuthStore.getState().accessToken;
            originalConfig.headers.Authorization = `Bearer ${token}`;
            return this.client(originalConfig);
          } catch (refreshError) {
            useAuthStore.getState().logout();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      },
    );
  }

  get clientInstance(): AxiosInstance {
    return this.client;
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get(url, config);
    return response.data as T;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post(url, data, config);
    return response.data as T;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put(url, data, config);
    return response.data as T;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete(url, config);
    return response.data as T;
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.patch(url, data, config);
    return response.data as T;
  }
}

export const apiClient = new ApiClient();
