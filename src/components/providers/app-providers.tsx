'use client';

import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import { ReactQueryProvider } from '@/components/providers/react-query-provider';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ReactQueryProvider>
      {children}
      <Toaster richColors position="bottom-right" closeButton />
    </ReactQueryProvider>
  );
}
