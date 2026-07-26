/**
 * -------------------------------------------------------
 * File: axios.ts
 *
 * Purpose:
 * Core API client configured to handle standard HTTP requests and interceptors.
 *
 * Responsibilities:
 * - Inject JWT Bearer tokens onto every outgoing request
 * - Automatically intercept 401 errors to perform token refresh
 * - Expose `apiClient` with strictly typed HTTP methods
 * -------------------------------------------------------
 */
import axios, { type AxiosRequestConfig, type AxiosResponse } from 'axios';
import { useAuthStore } from '@/store/auth-store';

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '',
  timeout: 30000,
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue: Array<{ resolve: Function; reject: Function }> = [];

axiosInstance.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && useAuthStore.getState().accessToken) {
      isRefreshing = true;

      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL || ''}/auth/refresh`,
          {},
          { withCredentials: true },
        );

        if (response.data?.success && response.data?.data?.accessToken) {
          const newToken = response.data.data.accessToken;
          useAuthStore.getState().setAccessToken(newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          failedQueue.forEach(({ resolve }) => resolve());
          failedQueue = [];
          isRefreshing = false;
          return axiosInstance(originalRequest);
        }
      } catch {
        useAuthStore.getState().logout();
        failedQueue.forEach(({ reject }) => reject(error));
        failedQueue = [];
        isRefreshing = false;
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);

const apiClient = {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.get<T>(url, config)
      .then((res: AxiosResponse<T>) => res.data)
      .catch((error) => {
        if (error.response?.data && error.response?.status < 500) return error.response.data as T;
        throw error;
      });
  },
  post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.post<T>(url, data, config)
      .then((res: AxiosResponse<T>) => res.data)
      .catch((error) => {
        if (error.response?.data && error.response?.status < 500) return error.response.data as T;
        throw error;
      });
  },
  put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.put<T>(url, data, config)
      .then((res: AxiosResponse<T>) => res.data)
      .catch((error) => {
        if (error.response?.data && error.response?.status < 500) return error.response.data as T;
        throw error;
      });
  },
  patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.patch<T>(url, data, config)
      .then((res: AxiosResponse<T>) => res.data)
      .catch((error) => {
        if (error.response?.data && error.response?.status < 500) return error.response.data as T;
        throw error;
      });
  },
  delete<T = void>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return axiosInstance.delete<T>(url, config)
      .then((res: AxiosResponse<T>) => res.data)
      .catch((error) => {
        if (error.response?.data && error.response?.status < 500) return error.response.data as T;
        throw error;
      });
  },
};

export { apiClient };
export default apiClient;
