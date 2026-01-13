/**
 * Validation Service
 * 
 * Validates user responses against the validation rules defined
 * in validationRules.json. Ensures document data integrity.
 * 
 * CRITICAL: Invalid data can produce incorrect legal documents.
 * All validations must be thorough and accurate.
 */

import { validationRules, getValidationRulesForPrompt } from '@/data';
import type { WizardResponses, ValidationError } from '@/types';

// =============================================================================
// TYPES
// =============================================================================

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationWarning {
  ruleId: string;
  promptId?: number;
  message: string;
}

// =============================================================================
// INDIVIDUAL FIELD VALIDATION
// =============================================================================

/**
 * Validates a single field value
 */
export function validateField(
  promptId: number,
  value: unknown,
  allResponses: WizardResponses
): ValidationError[] {
  const errors: ValidationError[] = [];
  const rules = getValidationRulesForPrompt(promptId);
  
  for (const rule of rules) {
    const isValid = evaluateRule(rule, allResponses);
    
    if (!isValid) {
      errors.push({
        ruleId: rule.ruleId,
        promptId,
        message: rule.errorMessage,
      });
    }
  }
  
  return errors;
}

/**
 * Evaluates a validation rule against responses
 */
function evaluateRule(
  rule: typeof validationRules.validationRules[0],
  responses: WizardResponses
): boolean {
  const { check } = rule;
  
  switch (check.type) {
    case 'required':
      return validateRequired(check.field!, responses);
      
    case 'sum_equals':
      return validateSumEquals(check, responses);
      
    case 'less_than_or_equal':
      return validateLessThanOrEqual(check, responses);
      
    case 'min_value':
      return validateMinValue(check, responses);
      
    case 'pattern':
      return validatePattern(check, responses);
      
    case 'conditional_required':
      return validateConditionalRequired(check, responses);
      
    default:
      // Unknown rule type - pass by default
      return true;
  }
}

// =============================================================================
// VALIDATION FUNCTIONS
// =============================================================================

/**
 * Validates that a required field has a value
 */
function validateRequired(fieldId: number, responses: WizardResponses): boolean {
  const value = responses[fieldId];
  
  if (value === undefined || value === null) return false;
  if (typeof value === 'string' && value.trim() === '') return false;
  
  return true;
}

/**
 * Validates that sum of fields equals a target field
 */
function validateSumEquals(
  check: { sumFields?: number[]; equalsField?: number },
  responses: WizardResponses
): boolean {
  if (!check.sumFields || !check.equalsField) return true;
  
  const sum = check.sumFields.reduce((total, fieldId) => {
    const value = responses[fieldId];
    return total + (typeof value === 'number' ? value : 0);
  }, 0);
  
  const target = responses[check.equalsField];
  const targetNum = typeof target === 'number' ? target : 0;
  
  // Allow small floating point differences
  return Math.abs(sum - targetNum) < 0.01;
}

/**
 * Validates that a field is less than or equal to another
 */
function validateLessThanOrEqual(
  check: { field?: number; maxField?: number },
  responses: WizardResponses
): boolean {
  if (!check.field || !check.maxField) return true;
  
  const value = responses[check.field];
  const max = responses[check.maxField];
  
  if (typeof value !== 'number' || typeof max !== 'number') return true;
  
  return value <= max;
}

/**
 * Validates minimum value
 */
function validateMinValue(
  check: { field?: number; minValue?: number },
  responses: WizardResponses
): boolean {
  if (!check.field || check.minValue === undefined) return true;
  
  const value = responses[check.field];
  
  if (typeof value !== 'number') return true;
  
  return value >= check.minValue;
}

/**
 * Validates against a regex pattern
 */
function validatePattern(
  check: { field?: number; pattern?: string; caseInsensitive?: boolean },
  responses: WizardResponses
): boolean {
  if (!check.field || !check.pattern) return true;
  
  const value = responses[check.field];
  
  if (typeof value !== 'string') return true;
  
  const flags = check.caseInsensitive ? 'i' : '';
  const regex = new RegExp(check.pattern, flags);
  
  return regex.test(value);
}

/**
 * Validates conditional required fields
 */
function validateConditionalRequired(
  check: { condition?: { field: number; operator: string; value: unknown }; requiredFields?: number[] },
  responses: WizardResponses
): boolean {
  if (!check.condition || !check.requiredFields) return true;
  
  const { field, operator, value } = check.condition;
  const fieldValue = responses[field];
  
  // Check if condition is met
  let conditionMet = false;
  switch (operator) {
    case 'equals':
      conditionMet = fieldValue === value;
      break;
    case 'greater_than':
      conditionMet = typeof fieldValue === 'number' && fieldValue > (value as number);
      break;
    case 'not_equals':
      conditionMet = fieldValue !== value;
      break;
  }
  
  // If condition not met, validation passes
  if (!conditionMet) return true;
  
  // If condition met, all required fields must have values
  for (const requiredField of check.requiredFields) {
    if (!validateRequired(requiredField, responses)) {
      return false;
    }
  }
  
  return true;
}

// =============================================================================
// BUSINESS LOGIC VALIDATIONS
// =============================================================================

/**
 * Validates that investor amounts sum to total round amount
 * 
 * PROMPT ID MAPPING (from prompts.json):
 * - Prompt 10: Capital being closed (total round amount)
 * - Prompt 17: How many investors
 * - Prompt 31: Investor 1 subscription
 * - Prompt 32: Investor 2 subscription (conditional)
 */
export function validateInvestorSum(responses: WizardResponses): ValidationError[] {
  const errors: ValidationError[] = [];
  
  const totalRound = parseFloat(String(responses[10])) || 0;
  if (!totalRound) return errors;
  
  // Get investor count from prompt 17 (not 6)
  const investorCount = parseInt(String(responses[17])) || 1;
  
  // Sum investor subscription amounts (prompts 31, 32)
  const investorAmounts: number[] = [];
  
  // Investor 1 subscription (prompt 31)
  const amount1 = parseFloat(String(responses[31])) || 0;
  if (amount1) investorAmounts.push(amount1);
  
  // Investor 2 subscription (prompt 32, conditional)
  if (investorCount >= 2) {
    const amount2 = parseFloat(String(responses[32])) || 0;
    if (amount2) investorAmounts.push(amount2);
  }
  
  const sum = investorAmounts.reduce((a, b) => a + b, 0);
  
  if (Math.abs(sum - totalRound) > 0.01) {
    errors.push({
      ruleId: 'investor_sum',
      message: `Investor amounts (£${sum.toLocaleString()}) must equal total round amount (£${totalRound.toLocaleString()})`,
    });
  }
  
  return errors;
}

/**
 * Validates board composition is valid
 * 
 * PROMPT ID MAPPING (from prompts.json):
 * - Prompt 37: Total board directors
 * - Prompt 38: Founder directors count
 * - Prompt 40: Investor directors count
 */
export function validateBoardComposition(responses: WizardResponses): ValidationError[] {
  const errors: ValidationError[] = [];
  
  const totalDirectors = parseInt(String(responses[37])) || 0;       // Prompt 37, not 38
  const founderDirectors = parseInt(String(responses[38])) || 0;     // Prompt 38, not 39
  const investorDirectors = parseInt(String(responses[40])) || 0;    // Prompt 40 is correct
  
  if (founderDirectors + investorDirectors > totalDirectors) {
    errors.push({
      ruleId: 'board_composition',
      message: `Founder directors (${founderDirectors}) + Investor directors (${investorDirectors}) cannot exceed total directors (${totalDirectors})`,
    });
  }
  
  return errors;
}

/**
 * Validates vesting cliff is less than vesting period
 * 
 * PROMPT ID MAPPING (from prompts.json):
 * - Prompt 24: Vesting period (founder 1)
 * - Prompt 25: Initial cliff (founder 1)
 */
export function validateVestingTerms(responses: WizardResponses): ValidationError[] {
  const errors: ValidationError[] = [];
  
  const vestingPeriod = responses[24] as string | undefined;  // Prompt 24, not 20
  const vestingCliff = responses[25] as string | undefined;   // Prompt 25, not 21
  
  if (!vestingPeriod || !vestingCliff) return errors;
  
  // Convert to months for comparison
  const periodMonths = parseVestingToMonths(vestingPeriod);
  const cliffMonths = parseVestingToMonths(vestingCliff);
  
  if (cliffMonths > periodMonths) {
    errors.push({
      ruleId: 'vesting_terms',
      message: 'Vesting cliff cannot exceed vesting period',
    });
  }
  
  return errors;
}

/**
 * Converts vesting period string to months
 */
function parseVestingToMonths(value: string): number {
  const lower = value.toLowerCase();
  
  if (lower.includes('immediate')) return 0;
  if (lower.includes('6 months')) return 6;
  if (lower.includes('one year') || lower.includes('1 year')) return 12;
  if (lower.includes('two year') || lower.includes('2 year')) return 24;
  if (lower.includes('three year') || lower.includes('3 year')) return 36;
  if (lower.includes('four year') || lower.includes('4 year')) return 48;
  
  return 0;
}

// =============================================================================
// MAIN VALIDATION FUNCTION
// =============================================================================

/**
 * Validates all responses
 */
export function validateAll(responses: WizardResponses): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];
  
  // Run all validation rules
  for (const rule of validationRules.validationRules) {
    const isValid = evaluateRule(rule, responses);
    
    if (!isValid) {
      if (rule.severity === 'error') {
        errors.push({
          ruleId: rule.ruleId,
          message: rule.errorMessage,
        });
      } else {
        warnings.push({
          ruleId: rule.ruleId,
          message: rule.errorMessage,
        });
      }
    }
  }
  
  // Run business logic validations
  errors.push(...validateInvestorSum(responses));
  errors.push(...validateBoardComposition(responses));
  errors.push(...validateVestingTerms(responses));
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validates a specific prompt
 */
export function validatePrompt(
  promptId: number,
  responses: WizardResponses
): ValidationError[] {
  return validateField(promptId, responses[promptId], responses);
}
