/**
 * Structured Error Codes for Validation
 * 
 * All validation errors have a unique code for:
 * - Programmatic handling
 * - Logging and auditing
 * - Internationalization support
 * - Consistent error messages
 */

// ============================================================
// Error Code Types
// ============================================================

export interface ValidationErrorCode {
  code: string;
  message: string;
  severity: 'error' | 'warning';
  category: 'field' | 'cross-field' | 'system';
}

// ============================================================
// Field-Level Error Codes
// ============================================================

export const FIELD_ERRORS = {
  // Required field errors
  REQUIRED: {
    code: 'FIELD_REQUIRED',
    message: 'This field is required',
    severity: 'error' as const,
    category: 'field' as const,
  },
  
  // String errors
  STRING_TOO_SHORT: {
    code: 'STRING_TOO_SHORT',
    message: 'Input is too short',
    severity: 'error' as const,
    category: 'field' as const,
  },
  STRING_TOO_LONG: {
    code: 'STRING_TOO_LONG',
    message: 'Input exceeds maximum length (500 characters)',
    severity: 'error' as const,
    category: 'field' as const,
  },
  STRING_INVALID_CHARS: {
    code: 'STRING_INVALID_CHARS',
    message: 'Input contains invalid characters',
    severity: 'error' as const,
    category: 'field' as const,
  },
  
  // Number errors
  NUMBER_INVALID: {
    code: 'NUMBER_INVALID',
    message: 'Please enter a valid number (e.g., 50000)',
    severity: 'error' as const,
    category: 'field' as const,
  },
  NUMBER_NEGATIVE: {
    code: 'NUMBER_NEGATIVE',
    message: 'Value must be zero or positive',
    severity: 'error' as const,
    category: 'field' as const,
  },
  NUMBER_TOO_LARGE: {
    code: 'NUMBER_TOO_LARGE',
    message: 'Value exceeds maximum allowed',
    severity: 'error' as const,
    category: 'field' as const,
  },
  NUMBER_TOO_SMALL: {
    code: 'NUMBER_TOO_SMALL',
    message: 'Value is below minimum allowed',
    severity: 'error' as const,
    category: 'field' as const,
  },
  NUMBER_NOT_INTEGER: {
    code: 'NUMBER_NOT_INTEGER',
    message: 'Value must be a whole number',
    severity: 'error' as const,
    category: 'field' as const,
  },
  NUMBER_TOO_MANY_DECIMALS: {
    code: 'NUMBER_TOO_MANY_DECIMALS',
    message: 'Maximum 2 decimal places allowed',
    severity: 'error' as const,
    category: 'field' as const,
  },
  
  // Enum/Selection errors
  INVALID_SELECTION: {
    code: 'INVALID_SELECTION',
    message: 'Please select a valid option',
    severity: 'error' as const,
    category: 'field' as const,
  },
  
  // Date errors
  DATE_INVALID: {
    code: 'DATE_INVALID',
    message: 'Please enter a valid date',
    severity: 'error' as const,
    category: 'field' as const,
  },
  DATE_IN_FUTURE: {
    code: 'DATE_IN_FUTURE',
    message: 'Date cannot be in the future',
    severity: 'error' as const,
    category: 'field' as const,
  },
  DATE_TOO_OLD: {
    code: 'DATE_TOO_OLD',
    message: 'Date is too far in the past',
    severity: 'error' as const,
    category: 'field' as const,
  },
} as const;

// ============================================================
// Cross-Field Error Codes
// ============================================================

export const CROSS_FIELD_ERRORS = {
  // Investment sum validation
  INVESTOR_SUM_MISMATCH: {
    code: 'INVESTOR_SUM_MISMATCH',
    message: 'Investor amounts do not equal total round amount',
    severity: 'error' as const,
    category: 'cross-field' as const,
  },
  
  // Board composition
  BOARD_SEATS_EXCEEDED: {
    code: 'BOARD_SEATS_EXCEEDED',
    message: 'Board seats (Founders + Investors) exceed total directors',
    severity: 'error' as const,
    category: 'cross-field' as const,
  },
  
  // Share validation
  SHARES_EXCEED_TOTAL: {
    code: 'SHARES_EXCEED_TOTAL',
    message: 'Total shares allocated exceed company total',
    severity: 'error' as const,
    category: 'cross-field' as const,
  },
  
  // Vesting validation
  CLIFF_EXCEEDS_VESTING: {
    code: 'CLIFF_EXCEEDS_VESTING',
    message: 'Cliff period cannot exceed vesting period',
    severity: 'error' as const,
    category: 'cross-field' as const,
  },
  
  // Conditional field issues
  HIDDEN_FIELD_HAS_DATA: {
    code: 'HIDDEN_FIELD_HAS_DATA',
    message: 'A hidden field contains data that should be cleared',
    severity: 'warning' as const,
    category: 'cross-field' as const,
  },
  
  // Dependency issues
  DEPENDENCY_NOT_MET: {
    code: 'DEPENDENCY_NOT_MET',
    message: 'This field depends on another field being set',
    severity: 'error' as const,
    category: 'cross-field' as const,
  },
} as const;

// ============================================================
// System Error Codes
// ============================================================

export const SYSTEM_ERRORS = {
  VALIDATION_FAILED: {
    code: 'VALIDATION_FAILED',
    message: 'Document validation failed. Please fix all errors.',
    severity: 'error' as const,
    category: 'system' as const,
  },
  SCHEMA_VERSION_MISMATCH: {
    code: 'SCHEMA_VERSION_MISMATCH',
    message: 'Form data does not match current schema version',
    severity: 'error' as const,
    category: 'system' as const,
  },
  SERVER_VALIDATION_FAILED: {
    code: 'SERVER_VALIDATION_FAILED',
    message: 'Server-side validation failed',
    severity: 'error' as const,
    category: 'system' as const,
  },
} as const;

// ============================================================
// Error Builder Utility
// ============================================================

export interface FormattedError {
  code: string;
  message: string;
  severity: 'error' | 'warning';
  category: 'field' | 'cross-field' | 'system';
  promptId?: number;
  implicated?: number[];
  details?: Record<string, unknown>;
}

export function createError(
  errorCode: ValidationErrorCode,
  options?: {
    promptId?: number;
    implicated?: number[];
    details?: Record<string, unknown>;
    messageOverride?: string;
  }
): FormattedError {
  return {
    code: errorCode.code,
    message: options?.messageOverride || errorCode.message,
    severity: errorCode.severity,
    category: errorCode.category,
    promptId: options?.promptId,
    implicated: options?.implicated,
    details: options?.details,
  };
}

// ============================================================
// Error Message Formatters
// ============================================================

export function formatInvestorSumError(
  actualSum: number,
  expectedTotal: number
): string {
  const formatter = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  });
  return `Investor amounts (${formatter.format(actualSum)}) do not equal round total (${formatter.format(expectedTotal)})`;
}

export function formatBoardSeatsError(
  founderSeats: number,
  investorSeats: number,
  totalDirectors: number
): string {
  return `Board seats: Founders (${founderSeats}) + Investors (${investorSeats}) = ${founderSeats + investorSeats} exceeds total directors (${totalDirectors})`;
}

export function formatRangeError(
  value: number,
  min?: number,
  max?: number
): string {
  const formatter = new Intl.NumberFormat('en-GB');
  if (min !== undefined && max !== undefined) {
    return `Value must be between ${formatter.format(min)} and ${formatter.format(max)}`;
  }
  if (min !== undefined) {
    return `Value must be at least ${formatter.format(min)}`;
  }
  if (max !== undefined) {
    return `Value must be at most ${formatter.format(max)}`;
  }
  return 'Value is out of range';
}
