/**
 * -------------------------------------------------------
 * File: AuthProvider.tsx
 *
 * Purpose:
 * Higher-order component to manage global authentication state boundaries.
 *
 * Responsibilities:
 * - Bootstraps session validation by calling user profile endpoint on load
 * - Redirects unauthenticated users away from protected routes
 * - Manages load states while authenticating tokens against the backend
 * -------------------------------------------------------
 */
'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { userService } from '@/services/api-users';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { accessToken, setUser, setLoading, setAuthenticated, setAccessToken } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!accessToken) {
      setUser(null);
      setAuthenticated(false);
      setLoading(false);

      if (
        pathname !== '/login' && 
        pathname !== '/register' && 
        pathname !== '/' &&
        !pathname.startsWith('/forgot-password')
      ) {
        router.replace('/login');
      }
      return;
    }

    userService.getProfile()
      .then((res) => {
        if (res.success && res.data) {
          setUser(res.data as any);
          setAuthenticated(true);
        } else {
          setAccessToken(null);
          setUser(null);
          setAuthenticated(false);
          router.replace('/login');
        }
      })
      .catch(() => {
        setAccessToken(null);
        setUser(null);
        setAuthenticated(false);
        router.replace('/login');
      })
      .finally(() => setLoading(false));
  }, [accessToken]); // eslint-disable-line react-hooks/exhaustive-deps

  return <>{children}</>;
}
