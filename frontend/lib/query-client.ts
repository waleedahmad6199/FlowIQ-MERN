/**
 * -------------------------------------------------------
 * File: query-client.ts
 *
 * Purpose:
 * Singleton configuration instance for React Query.
 *
 * Responsibilities:
 * - Establish default behaviors for query staleness and refetching
 * - Export a globally available queryClient instance
 * -------------------------------------------------------
 */
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
