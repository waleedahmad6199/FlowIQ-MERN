/**
 * -------------------------------------------------------
 * File: ui-store.ts
 *
 * Purpose:
 * Global state management for generic user interface toggles.
 *
 * Responsibilities:
 * - Persist layout preferences (sidebar, mobile menu, dark mode)
 * - Track notification counters globally
 * - Maintain user subscription plan info to gate features
 * -------------------------------------------------------
 */
import { create } from 'zustand';
import type { PlanType } from '@/services/api-subscription';

interface UIState {
  isMobileMenuOpen: boolean;
  isDarkMode: boolean;
  sidebarCollapsed: boolean;
  activeNotificationCount: number;
  plan: PlanType | null;
  setMobileMenuOpen: (open: boolean) => void;
  setIsDarkMode: (dark: boolean) => void;
  toggleSidebar: () => void;
  setActiveNotificationCount: (count: number | ((prev: number) => number)) => void;
  setPlan: (plan: PlanType | null) => void;
}

const getInitialDarkMode = (): boolean => {
  if (typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
};

export const useUIStore = create<UIState>((set) => ({
  isMobileMenuOpen: false,
  isDarkMode: getInitialDarkMode(),
  sidebarCollapsed: false,
  activeNotificationCount: 0,
  plan: null,
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
  setIsDarkMode: (dark) => set({ isDarkMode: dark }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setActiveNotificationCount: (count) => set((state) => ({
    activeNotificationCount: typeof count === 'function' ? count(state.activeNotificationCount) : count,
  })),
  setPlan: (plan) => set({ plan }),
}));
