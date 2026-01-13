'use client';

/**
 * useErrorHandler Hook
 * 
 * Centralized error handling for API calls and async operations.
 * Provides retry functionality and user-friendly error messages.
 */

import { useState, useCallback } from 'react';
import { 
  AppError, 
  parseApiError, 
  isRetryableError,
  createAppError 
} from '@/lib/errors/errorCodes';

// ============================================================
// Types
// ============================================================

interface UseErrorHandlerOptions {
  onError?: (error: AppError) => void;
  maxRetries?: number;
  retryDelay?: number;
}

interface UseErrorHandlerReturn {
  error: AppError | null;
  isLoading: boolean;
  retryCount: number;
  clearError: () => void;
  handleError: (error: unknown) => AppError;
  executeWithErrorHandling: <T>(
    asyncFn: () => Promise<T>,
    options?: { showError?: boolean }
  ) => Promise<T | null>;
  canRetry: boolean;
}

// ============================================================
// Hook Implementation
// ============================================================

export function useErrorHandler(
  options: UseErrorHandlerOptions = {}
): UseErrorHandlerReturn {
  const { onError, maxRetries = 3, retryDelay = 1000 } = options;
  
  const [error, setError] = useState<AppError | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const clearError = useCallback(() => {
    setError(null);
    setRetryCount(0);
  }, []);

  const handleError = useCallback((err: unknown): AppError => {
    const appError = parseApiError(err);
    setError(appError);
    onError?.(appError);
    return appError;
  }, [onError]);

  const executeWithErrorHandling = useCallback(
    async <T>(
      asyncFn: () => Promise<T>,
      executeOptions: { showError?: boolean } = { showError: true }
    ): Promise<T | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await asyncFn();
        setRetryCount(0);
        return result;
      } catch (err) {
        const appError = parseApiError(err);
        
        // Check if we should retry
        if (isRetryableError(appError) && retryCount < maxRetries) {
          setRetryCount(prev => prev + 1);
          
          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, retryDelay));
          
          // Recursive retry
          return executeWithErrorHandling(asyncFn, executeOptions);
        }

        if (executeOptions.showError) {
          setError(appError);
        }
        onError?.(appError);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [maxRetries, retryDelay, retryCount, onError]
  );

  const canRetry = error ? isRetryableError(error) && retryCount < maxRetries : false;

  return {
    error,
    isLoading,
    retryCount,
    clearError,
    handleError,
    executeWithErrorHandling,
    canRetry,
  };
}

// ============================================================
// Utility Functions
// ============================================================

/**
 * Wrapper for fetch that throws on non-OK responses
 */
export async function safeFetch(
  url: string,
  options?: RequestInit
): Promise<Response> {
  let response: Response;
  
  try {
    response = await fetch(url, options);
  } catch (err) {
    throw createAppError('NETWORK_ERROR', 'Failed to connect to the server');
  }

  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`;
    
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorData.message || errorMessage;
    } catch {
      // Ignore JSON parse errors
    }

    if (response.status === 429) {
      throw createAppError('RATE_LIMITED', errorMessage);
    }
    if (response.status === 400) {
      throw createAppError('VALIDATION_ERROR', errorMessage);
    }
    if (response.status === 501) {
      throw createAppError('LIBREOFFICE_NOT_AVAILABLE', errorMessage);
    }
    if (response.status >= 500) {
      throw createAppError('GENERATION_ERROR', errorMessage);
    }
    
    throw createAppError('UNKNOWN_ERROR', errorMessage);
  }

  return response;
}

/**
 * Check if the user is online
 */
export function isOnline(): boolean {
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
}

export default useErrorHandler;
