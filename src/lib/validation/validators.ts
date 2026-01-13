/**
 * Field-Level Validators
 * 
 * Individual field validation functions that provide immediate feedback.
 * Used for on-blur and on-change validation in the UI.
 * 
 * CRITICAL: These must be consistent with schema.ts definitions.
 */

import { z } from 'zod';
import {
  SafeString,
  CurrencyAmount,
  ShareCount,
  CompanyName,
  RegistrationNumber,
  Address,
  PersonName,
  Stance,
  YesNo,
  createPromptValidator,
} from './schema';
import { normalizeString, normalizeNumber } from './normalizers';
import { FIELD_ERRORS, createError, type FormattedError } from './errorCodes';

// ============================================================
// Validation Result Type
// ============================================================

export interface ValidationResult {
  isValid: boolean;
  normalizedValue: unknown;
  error?: FormattedError;
}

// ============================================================
// Generic Schema Validator
// ============================================================

export function validateWithSchema(
  value: unknown,
  schema: z.ZodSchema,
  promptId?: number
): ValidationResult {
  const result = schema.safeParse(value);
  
  if (result.success) {
    return {
      isValid: true,
      normalizedValue: result.data,
    };
  }
  
  // Get the first error message from ZodError issues
  const firstIssue = result.error.issues[0];
  
  return {
    isValid: false,
    normalizedValue: value,
    error: createError(FIELD_ERRORS.REQUIRED, {
      promptId,
      messageOverride: firstIssue?.message || 'Invalid input',
    }),
  };
}

// ============================================================
// Text Field Validators
// ============================================================

export function validateRequired(
  value: unknown,
  promptId?: number
): ValidationResult {
  const normalized = normalizeString(value);
  
  if (normalized.length === 0) {
    return {
      isValid: false,
      normalizedValue: normalized,
      error: createError(FIELD_ERRORS.REQUIRED, { promptId }),
    };
  }
  
  return {
    isValid: true,
    normalizedValue: normalized,
  };
}

export function validateText(
  value: unknown,
  options: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    promptId?: number;
  } = {}
): ValidationResult {
  const { required = true, minLength = 0, maxLength = 500, promptId } = options;
  const normalized = normalizeString(value);
  
  // Required check
  if (required && normalized.length === 0) {
    return {
      isValid: false,
      normalizedValue: normalized,
      error: createError(FIELD_ERRORS.REQUIRED, { promptId }),
    };
  }
  
  // Allow empty for optional fields
  if (!required && normalized.length === 0) {
    return {
      isValid: true,
      normalizedValue: normalized,
    };
  }
  
  // Min length check
  if (normalized.length < minLength) {
    return {
      isValid: false,
      normalizedValue: normalized,
      error: createError(FIELD_ERRORS.STRING_TOO_SHORT, {
        promptId,
        messageOverride: `Input must be at least ${minLength} characters`,
      }),
    };
  }
  
  // Max length check
  if (normalized.length > maxLength) {
    return {
      isValid: false,
      normalizedValue: normalized,
      error: createError(FIELD_ERRORS.STRING_TOO_LONG, {
        promptId,
        messageOverride: `Input must be at most ${maxLength} characters`,
      }),
    };
  }
  
  return {
    isValid: true,
    normalizedValue: normalized,
  };
}

export function validateCompanyName(
  value: unknown,
  promptId?: number
): ValidationResult {
  return validateWithSchema(value, CompanyName, promptId);
}

export function validatePersonName(
  value: unknown,
  promptId?: number
): ValidationResult {
  return validateWithSchema(value, PersonName, promptId);
}

export function validateAddress(
  value: unknown,
  promptId?: number
): ValidationResult {
  return validateWithSchema(value, Address, promptId);
}

export function validateRegistrationNumber(
  value: unknown,
  promptId?: number
): ValidationResult {
  return validateWithSchema(value, RegistrationNumber, promptId);
}

// ============================================================
// Number Field Validators
// ============================================================

export function validateNumber(
  value: unknown,
  options: {
    required?: boolean;
    min?: number;
    max?: number;
    integer?: boolean;
    promptId?: number;
  } = {}
): ValidationResult {
  const { required = true, min, max, integer = false, promptId } = options;
  const normalized = normalizeNumber(value);
  
  // Empty check
  if (value === undefined || value === null || value === '') {
    if (required) {
      return {
        isValid: false,
        normalizedValue: NaN,
        error: createError(FIELD_ERRORS.REQUIRED, { promptId }),
      };
    }
    return {
      isValid: true,
      normalizedValue: undefined,
    };
  }
  
  // Valid number check
  if (isNaN(normalized)) {
    return {
      isValid: false,
      normalizedValue: NaN,
      error: createError(FIELD_ERRORS.NUMBER_INVALID, { promptId }),
    };
  }
  
  // Finite check
  if (!isFinite(normalized)) {
    return {
      isValid: false,
      normalizedValue: normalized,
      error: createError(FIELD_ERRORS.NUMBER_TOO_LARGE, { promptId }),
    };
  }
  
  // Min check
  if (min !== undefined && normalized < min) {
    return {
      isValid: false,
      normalizedValue: normalized,
      error: createError(FIELD_ERRORS.NUMBER_TOO_SMALL, {
        promptId,
        messageOverride: `Value must be at least ${min}`,
      }),
    };
  }
  
  // Max check
  if (max !== undefined && normalized > max) {
    return {
      isValid: false,
      normalizedValue: normalized,
      error: createError(FIELD_ERRORS.NUMBER_TOO_LARGE, {
        promptId,
        messageOverride: `Value must be at most ${max}`,
      }),
    };
  }
  
  // Integer check
  if (integer && !Number.isInteger(normalized)) {
    return {
      isValid: false,
      normalizedValue: normalized,
      error: createError(FIELD_ERRORS.NUMBER_NOT_INTEGER, { promptId }),
    };
  }
  
  return {
    isValid: true,
    normalizedValue: normalized,
  };
}

export function validateCurrency(
  value: unknown,
  options: {
    required?: boolean;
    min?: number;
    max?: number;
    promptId?: number;
  } = {}
): ValidationResult {
  const { required = true, min = 0, max = 1_000_000_000_000, promptId } = options;
  
  return validateWithSchema(
    value,
    required ? CurrencyAmount : CurrencyAmount.optional(),
    promptId
  );
}

export function validateShareCount(
  value: unknown,
  promptId?: number
): ValidationResult {
  return validateWithSchema(value, ShareCount, promptId);
}

// ============================================================
// Selection/Enum Validators
// ============================================================

export function validateDropdown(
  value: unknown,
  allowedValues: string[],
  options: {
    required?: boolean;
    promptId?: number;
  } = {}
): ValidationResult {
  const { required = true, promptId } = options;
  const normalized = normalizeString(value);
  
  // Empty check
  if (normalized.length === 0) {
    if (required) {
      return {
        isValid: false,
        normalizedValue: normalized,
        error: createError(FIELD_ERRORS.REQUIRED, { promptId }),
      };
    }
    return {
      isValid: true,
      normalizedValue: normalized,
    };
  }
  
  // Value in allowed list check
  if (!allowedValues.includes(normalized)) {
    // Try case-insensitive match
    const match = allowedValues.find(
      v => v.toLowerCase() === normalized.toLowerCase()
    );
    
    if (match) {
      return {
        isValid: true,
        normalizedValue: match,
      };
    }
    
    return {
      isValid: false,
      normalizedValue: normalized,
      error: createError(FIELD_ERRORS.INVALID_SELECTION, {
        promptId,
        messageOverride: `Please select a valid option: ${allowedValues.join(', ')}`,
      }),
    };
  }
  
  return {
    isValid: true,
    normalizedValue: normalized,
  };
}

export function validateStance(
  value: unknown,
  options: {
    required?: boolean;
    promptId?: number;
  } = {}
): ValidationResult {
  const { required = true, promptId } = options;
  
  return validateDropdown(
    value,
    ['aggressive', 'balanced', 'friendly'],
    { required, promptId }
  );
}

export function validateYesNo(
  value: unknown,
  options: {
    required?: boolean;
    promptId?: number;
  } = {}
): ValidationResult {
  const { required = true, promptId } = options;
  
  return validateDropdown(
    value,
    ['Yes', 'No'],
    { required, promptId }
  );
}

// ============================================================
// Dynamic Prompt Validator
// ============================================================

interface PromptConfig {
  id: number;
  responseType: 'text' | 'dropdown' | 'number' | 'emoji' | 'date';
  required: boolean;
  options?: string[];
}

export function validatePromptResponse(
  value: unknown,
  prompt: PromptConfig
): ValidationResult {
  const { id, responseType, required, options } = prompt;
  
  switch (responseType) {
    case 'text':
      return validateText(value, { required, promptId: id });
    
    case 'number':
      return validateCurrency(value, { required, promptId: id });
    
    case 'dropdown':
      if (options && options.length > 0) {
        return validateDropdown(value, options, { required, promptId: id });
      }
      return validateText(value, { required, promptId: id });
    
    case 'emoji':
      return validateStance(value, { required, promptId: id });
    
    case 'date':
      return validateText(value, { required, promptId: id }); // Basic validation
    
    default:
      return validateText(value, { required, promptId: id });
  }
}

// ============================================================
// Batch Validation
// ============================================================

export function validateAllResponses(
  responses: Record<number, unknown>,
  prompts: PromptConfig[]
): Map<number, ValidationResult> {
  const results = new Map<number, ValidationResult>();
  
  for (const prompt of prompts) {
    const value = responses[prompt.id];
    const result = validatePromptResponse(value, prompt);
    results.set(prompt.id, result);
  }
  
  return results;
}

export function hasValidationErrors(results: Map<number, ValidationResult>): boolean {
  for (const result of results.values()) {
    if (!result.isValid) {
      return true;
    }
  }
  return false;
}

export function getValidationErrors(
  results: Map<number, ValidationResult>
): FormattedError[] {
  const errors: FormattedError[] = [];
  
  for (const result of results.values()) {
    if (!result.isValid && result.error) {
      errors.push(result.error);
    }
  }
  
  return errors;
}
