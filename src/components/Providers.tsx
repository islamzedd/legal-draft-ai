'use client';

/**
 * Client-side Providers
 * 
 * Wraps the application with necessary context providers.
 * This is a client component that wraps server components.
 */

import React from 'react';
import { ToastProvider } from '@/components/ui';
import { ErrorBoundary } from '@/components/ErrorBoundary';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ErrorBoundary showDetails={process.env.NODE_ENV === 'development'}>
      <ToastProvider maxToasts={5}>
        {children}
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default Providers;
