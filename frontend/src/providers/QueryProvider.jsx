// src/providers/QueryProvider.jsx
'use client'; // This tells Next.js this is a Client Component

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';

export default function QueryProvider({ children }) {
  // We put this in state so the cache is preserved between route changes
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // Keep data fresh for 1 minute before refetching
        refetchOnWindowFocus: false, // Don't refetch every time the user clicks away and back
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* This adds a floating button in the bottom right for debugging APIs (only in development!) */}
      <ReactQueryDevtools initialIsOpen={false} /> 
    </QueryClientProvider>
  );
}