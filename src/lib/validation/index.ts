/**
 * Validation Module - Central Exports
 * 
 * This module provides all validation functionality for LegalDraftAI.
 * Import from this file for consistent access to validation tools.
 * 
 * Usage:
 * import { validateText, validateCrossFieldRules, SCHEMA_VERSION } from '@/lib/validation';
 */

// ============================================================
// Schema & Types
// ============================================================

export {
  SCHEMA_VERSION,
  // Primitive schemas
  SafeString,
  OptionalString,
  SafeNumber,
  CurrencyAmount,
  ShareCount,
  // Enum schemas
  Perspective,
  Stance,
  DocumentType,
  FundingRound,
  Jurisdiction,
  ShareType,
  VestingPeriod,
  CliffPeriod,
  YesNo,
  PartyCount,
  DirectorCount,
  FounderDirectorCount,
  InvestorDirectorCount,
  // Prompt-specific schemas
  CompanyName,
  RegistrationNumber,
  Address,
  PersonName,
  // Composite schemas
  WizardStateSchema,
  GenerateRequestSchema,
  ValidateRequestSchema,
  FullFormSchema,
  // Schema builder
  createPromptValidator,
  // Types
  type PerspectiveType,
  type StanceType,
  type DocumentTypeValue,
  type FundingRoundType,
  type JurisdictionType,
  type ShareTypeValue,
  type VestingPeriodType,
  type CliffPeriodType,
  type YesNoType,
  type PartyCountType,
  type DirectorCountType,
  type FounderDirectorCountType,
  type InvestorDirectorCountType,
} from './schema';

// ============================================================
// Normalizers
// ============================================================

export {
  normalizeString,
  normalizeCompanyName,
  normalizeAddress,
  normalizePersonName,
  normalizeNumber,
  normalizeCurrency,
  normalizeShareCount,
  normalizePercentage,
  normalizeEnum,
  normalizeDate,
  normalizeResponses,
} from './normalizers';

// ============================================================
// Validators
// ============================================================

export {
  // Types
  type ValidationResult,
  // Generic validator
  validateWithSchema,
  // Text validators
  validateRequired,
  validateText,
  validateCompanyName,
  validatePersonName,
  validateAddress,
  validateRegistrationNumber,
  // Number validators
  validateNumber,
  validateCurrency,
  validateShareCount,
  // Selection validators
  validateDropdown,
  validateStance,
  validateYesNo,
  // Dynamic validator
  validatePromptResponse,
  // Batch validators
  validateAllResponses,
  hasValidationErrors,
  getValidationErrors,
} from './validators';

// ============================================================
// Cross-Field Rules
// ============================================================

export {
  type CrossFieldRule,
  crossFieldRules,
  validateCrossFieldRules,
  getRulesForPrompt,
  getBlockingErrors,
  getWarnings,
} from './crossFieldRules';

// ============================================================
// Error Codes
// ============================================================

export {
  type ValidationErrorCode,
  type FormattedError,
  FIELD_ERRORS,
  CROSS_FIELD_ERRORS,
  SYSTEM_ERRORS,
  createError,
  formatInvestorSumError,
  formatBoardSeatsError,
  formatRangeError,
} from './errorCodes';

// ============================================================
// Convenience Functions
// ============================================================

import type { FormattedError as FormattedErrorType } from './errorCodes';

/**
 * Validates a complete form for document generation
 * Runs both field-level and cross-field validations
 * Returns blocking errors that prevent generation
 */
export function validateForGeneration(
  responses: Record<number, unknown>
): FormattedErrorType[] {
  const errors: FormattedErrorType[] = [];
  
  // Import here to avoid circular dependencies
  const { validateCrossFieldRules, getBlockingErrors } = require('./crossFieldRules');
  const { FullFormSchema } = require('./schema');
  
  // Run schema validation
  const schemaResult = FullFormSchema.safeParse(responses);
  if (!schemaResult.success) {
    for (const issue of schemaResult.error.issues) {
      errors.push({
        code: 'SCHEMA_VALIDATION_FAILED',
        message: issue.message,
        severity: 'error',
        category: 'field',
        promptId: typeof issue.path[0] === 'number' ? issue.path[0] : undefined,
      });
    }
  }
  
  // Run cross-field validation
  const crossFieldErrors = validateCrossFieldRules(responses);
  const blockingErrors = getBlockingErrors(crossFieldErrors);
  
  return [...errors, ...blockingErrors];
}

/**
 * Checks if the form can proceed to document generation
 */
export function canGenerate(responses: Record<number, unknown>): boolean {
  const errors = validateForGeneration(responses);
  return errors.length === 0;
}

/**
 * Gets a summary of validation status for UI display
 */
export function getValidationSummary(
  responses: Record<number, unknown>
): {
  canProceed: boolean;
  errorCount: number;
  warningCount: number;
  errors: FormattedErrorType[];
  warnings: FormattedErrorType[];
} {
  const { validateCrossFieldRules, getBlockingErrors, getWarnings } = require('./crossFieldRules');
  
  const allErrors = validateCrossFieldRules(responses);
  const errors = getBlockingErrors(allErrors);
  const warnings = getWarnings(allErrors);
  
  return {
    canProceed: errors.length === 0,
    errorCount: errors.length,
    warningCount: warnings.length,
    errors,
    warnings,
  };
}
