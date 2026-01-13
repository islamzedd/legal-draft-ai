/**
 * Error Codes Module
 * 
 * Centralized error codes and messages for consistent error handling
 * across the application.
 */

// ============================================================
// Error Code Types
// ============================================================

export type ErrorCode = 
  | 'VALIDATION_ERROR'
  | 'GENERATION_ERROR'
  | 'NETWORK_ERROR'
  | 'PDF_CONVERSION_ERROR'
  | 'LIBREOFFICE_NOT_AVAILABLE'
  | 'INVALID_REQUEST'
  | 'MISSING_REQUIRED_FIELDS'
  | 'SESSION_EXPIRED'
  | 'RATE_LIMITED'
  | 'UNKNOWN_ERROR';

export interface AppError {
  code: ErrorCode;
  message: string;
  details?: string;
  recoverable: boolean;
  retryable: boolean;
  userMessage: string;
}

// ============================================================
// Error Definitions
// ============================================================

export const ERROR_DEFINITIONS: Record<ErrorCode, Omit<AppError, 'code' | 'details'>> = {
  VALIDATION_ERROR: {
    message: 'Validation failed',
    recoverable: true,
    retryable: false,
    userMessage: 'Please check your inputs and try again.',
  },
  GENERATION_ERROR: {
    message: 'Document generation failed',
    recoverable: true,
    retryable: true,
    userMessage: 'We encountered an issue generating your document. Please try again.',
  },
  NETWORK_ERROR: {
    message: 'Network request failed',
    recoverable: true,
    retryable: true,
    userMessage: 'Unable to connect. Please check your internet connection.',
  },
  PDF_CONVERSION_ERROR: {
    message: 'PDF conversion failed',
    recoverable: true,
    retryable: true,
    userMessage: 'PDF conversion failed. Try downloading as DOCX instead.',
  },
  LIBREOFFICE_NOT_AVAILABLE: {
    message: 'LibreOffice not installed',
    recoverable: false,
    retryable: false,
    userMessage: 'PDF format is currently unavailable. Please download as DOCX.',
  },
  INVALID_REQUEST: {
    message: 'Invalid request format',
    recoverable: true,
    retryable: false,
    userMessage: 'Invalid request. Please refresh the page and try again.',
  },
  MISSING_REQUIRED_FIELDS: {
    message: 'Required fields missing',
    recoverable: true,
    retryable: false,
    userMessage: 'Please complete all required fields before proceeding.',
  },
  SESSION_EXPIRED: {
    message: 'Session expired',
    recoverable: true,
    retryable: false,
    userMessage: 'Your session has expired. Please refresh and start again.',
  },
  RATE_LIMITED: {
    message: 'Too many requests',
    recoverable: true,
    retryable: true,
    userMessage: 'Too many requests. Please wait a moment before trying again.',
  },
  UNKNOWN_ERROR: {
    message: 'An unexpected error occurred',
    recoverable: false,
    retryable: true,
    userMessage: 'Something went wrong. Please try again or contact support.',
  },
};

// ============================================================
// Error Factory
// ============================================================

export function createAppError(code: ErrorCode, details?: string): AppError {
  const definition = ERROR_DEFINITIONS[code];
  return {
    code,
    ...definition,
    details,
  };
}

export function parseApiError(error: unknown): AppError {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    
    if (message.includes('network') || message.includes('fetch')) {
      return createAppError('NETWORK_ERROR', error.message);
    }
    if (message.includes('validation')) {
      return createAppError('VALIDATION_ERROR', error.message);
    }
    if (message.includes('libreoffice')) {
      return createAppError('LIBREOFFICE_NOT_AVAILABLE', error.message);
    }
    if (message.includes('pdf')) {
      return createAppError('PDF_CONVERSION_ERROR', error.message);
    }
    
    return createAppError('UNKNOWN_ERROR', error.message);
  }
  
  return createAppError('UNKNOWN_ERROR', String(error));
}

export function isRetryableError(error: AppError): boolean {
  return error.retryable;
}

export function isRecoverableError(error: AppError): boolean {
  return error.recoverable;
}
