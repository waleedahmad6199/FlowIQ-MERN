/**
 * -------------------------------------------------------
 * File: auth-store.ts
 *
 * Purpose:
 * Central Zustand store for persisting local authentication tokens.
 *
 * Responsibilities:
 * - Utilize localStorage via `persist` middleware to cache auth tokens
 * - Maintain user context payload, loading status, and auth booleans
 * - Expose actions for setting session contexts or logging out
 * -------------------------------------------------------
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  setTokens: (data: { accessToken: string; user: User }) => void;
  setAuthenticated: (isAuth: boolean) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: true,
      setUser: (user) => set({ user }),
      setAccessToken: (token) => set({ accessToken: token }),
      setTokens: (data) => set({ accessToken: data.accessToken, user: data.user, isAuthenticated: true }),
      setAuthenticated: (isAuth) => set({ isAuthenticated: isAuth }),
      setLoading: (isLoading) => set({ isLoading }),
      logout: () => set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false }),
    }),
    {
      name: 'flowiq-auth',
      partialize: (state) => ({ accessToken: state.accessToken }),
    },
  ),
);
