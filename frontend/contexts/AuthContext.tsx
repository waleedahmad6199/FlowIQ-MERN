/**
 * -------------------------------------------------------
 * File: AuthContext.tsx
 *
 * Purpose:
 * React context definition for providing global authentication state.
 *
 * Responsibilities:
 * - Define the shape of authentication data shared across the app
 * - Expose `useAuthContext` hook for easy consumption
 * -------------------------------------------------------
 */
'use client';

import { createContext, useContext } from 'react';

interface AuthContextValue {
  isAuthenticated: boolean;
  user: any;
}

const AuthContext = createContext<AuthContextValue>({
  isAuthenticated: false,
  user: null,
});

export function useAuthContext() {
  return useContext(AuthContext);
}

export { AuthContext };
