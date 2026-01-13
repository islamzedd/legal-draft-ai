/**
 * Cross-Field Validation Rules
 * 
 * Business logic validations that span multiple fields.
 * These rules ensure data consistency across the entire form.
 * 
 * CRITICAL: All cross-field rules MUST pass before document generation.
 */

import {
  CROSS_FIELD_ERRORS,
  createError,
  formatInvestorSumError,
  formatBoardSeatsError,
  type FormattedError,
} from './errorCodes';
import { normalizeNumber } from './normalizers';

// ============================================================
// Types
// ============================================================

export interface CrossFieldRule {
  ruleId: string;
  description: string;
  validate: (responses: Record<number, unknown>) => boolean;
  getError: (responses: Record<number, unknown>) => FormattedError;
  implicated: number[];
}

// ============================================================
// Helper Functions
// ============================================================

function getNumericValue(responses: Record<number, unknown>, promptId: number): number {
  const value = responses[promptId];
  if (value === undefined || value === null || value === '') {
    return 0;
  }
  const num = normalizeNumber(value);
  return isNaN(num) ? 0 : num;
}

function getStringValue(responses: Record<number, unknown>, promptId: number): string {
  const value = responses[promptId];
  if (value === undefined || value === null) {
    return '';
  }
  return String(value);
}

function parseCount(value: unknown): number {
  if (value === undefined || value === null) return 0;
  const str = String(value);
  if (str === 'Other') return 5; // Treat "Other" as high number for validation
  return parseInt(str, 10) || 0;
}

// ============================================================
// Cross-Field Validation Rules
// ============================================================

export const crossFieldRules: CrossFieldRule[] = [
  // ============================================================
  // RULE: Investor amounts must equal total round
  // ============================================================
  {
    ruleId: 'INVESTOR_SUM',
    description: 'Investor subscription amounts must equal total round amount',
    implicated: [10, 31, 32],
    
    validate: (responses) => {
      const totalRound = getNumericValue(responses, 10);
      const investorCount = parseCount(responses[17]);
      
      // If no total round set, skip (will be caught by field validation)
      if (totalRound === 0) return true;
      
      let investorSum = 0;
      
      // Investor 1 (always required if we have investors)
      investorSum += getNumericValue(responses, 31);
      
      // Investor 2 (only if count >= 2)
      if (investorCount >= 2) {
        investorSum += getNumericValue(responses, 32);
      }
      
      // Allow small floating point tolerance (1 penny)
      return Math.abs(investorSum - totalRound) < 0.01;
    },
    
    getError: (responses) => {
      const totalRound = getNumericValue(responses, 10);
      const investorCount = parseCount(responses[17]);
      
      let investorSum = getNumericValue(responses, 31);
      if (investorCount >= 2) {
        investorSum += getNumericValue(responses, 32);
      }
      
      return createError(CROSS_FIELD_ERRORS.INVESTOR_SUM_MISMATCH, {
        implicated: [10, 31, 32],
        messageOverride: formatInvestorSumError(investorSum, totalRound),
        details: { investorSum, totalRound },
      });
    },
  },

  // ============================================================
  // RULE: Board seats cannot exceed total directors
  // ============================================================
  {
    ruleId: 'BOARD_SEATS',
    description: 'Founder + Investor board seats cannot exceed total directors',
    implicated: [37, 38, 40],
    
    validate: (responses) => {
      const totalDirectors = parseCount(responses[37]);
      const founderSeats = parseCount(responses[38]);
      const investorSeats = parseCount(responses[40]);
      
      // Skip if not all values set
      if (totalDirectors === 0) return true;
      
      return (founderSeats + investorSeats) <= totalDirectors;
    },
    
    getError: (responses) => {
      const totalDirectors = parseCount(responses[37]);
      const founderSeats = parseCount(responses[38]);
      const investorSeats = parseCount(responses[40]);
      
      return createError(CROSS_FIELD_ERRORS.BOARD_SEATS_EXCEEDED, {
        implicated: [37, 38, 40],
        messageOverride: formatBoardSeatsError(founderSeats, investorSeats, totalDirectors),
        details: { totalDirectors, founderSeats, investorSeats },
      });
    },
  },

  // ============================================================
  // RULE: Cliff period cannot exceed vesting period (Founder 1)
  // ============================================================
  {
    ruleId: 'CLIFF_VESTING_F1',
    description: 'Founder 1 cliff period cannot exceed vesting period',
    implicated: [24, 25],
    
    validate: (responses) => {
      const vesting = getStringValue(responses, 24);
      const cliff = getStringValue(responses, 25);
      
      // Skip if not set
      if (!vesting || !cliff) return true;
      
      // Convert to months for comparison
      const vestingMonths = vestingToMonths(vesting);
      const cliffMonths = cliffToMonths(cliff);
      
      return cliffMonths <= vestingMonths;
    },
    
    getError: (responses) => {
      const vesting = getStringValue(responses, 24);
      const cliff = getStringValue(responses, 25);
      
      return createError(CROSS_FIELD_ERRORS.CLIFF_EXCEEDS_VESTING, {
        implicated: [24, 25],
        messageOverride: `Cliff period (${cliff}) cannot exceed vesting period (${vesting})`,
        details: { vesting, cliff },
      });
    },
  },

  // ============================================================
  // RULE: Cliff period cannot exceed vesting period (Founder 2)
  // ============================================================
  {
    ruleId: 'CLIFF_VESTING_F2',
    description: 'Founder 2 cliff period cannot exceed vesting period',
    implicated: [27, 28],
    
    validate: (responses) => {
      const founderCount = parseCount(responses[12]);
      
      // Only validate if founder 2 exists
      if (founderCount < 2) return true;
      
      const vesting = getStringValue(responses, 27);
      const cliff = getStringValue(responses, 28);
      
      // Skip if not set
      if (!vesting || !cliff) return true;
      
      const vestingMonths = vestingToMonths(vesting);
      const cliffMonths = cliffToMonths(cliff);
      
      return cliffMonths <= vestingMonths;
    },
    
    getError: (responses) => {
      const vesting = getStringValue(responses, 27);
      const cliff = getStringValue(responses, 28);
      
      return createError(CROSS_FIELD_ERRORS.CLIFF_EXCEEDS_VESTING, {
        implicated: [27, 28],
        messageOverride: `Founder 2 cliff period (${cliff}) cannot exceed vesting period (${vesting})`,
        details: { vesting, cliff },
      });
    },
  },

  // ============================================================
  // RULE: Founder 2 fields required if founder count >= 2
  // ============================================================
  {
    ruleId: 'FOUNDER_2_REQUIRED',
    description: 'Founder 2 details required when 2+ founders selected',
    implicated: [12, 15, 16, 26],
    
    validate: (responses) => {
      const founderCount = parseCount(responses[12]);
      
      if (founderCount < 2) return true;
      
      // Check that founder 2 details are provided
      const founder2Name = getStringValue(responses, 15);
      const founder2Address = getStringValue(responses, 16);
      const founder2Shares = getNumericValue(responses, 23);
      
      return founder2Name.length > 0 && founder2Address.length > 0;
    },
    
    getError: () => {
      return createError(CROSS_FIELD_ERRORS.DEPENDENCY_NOT_MET, {
        implicated: [12, 15, 16],
        messageOverride: 'Founder 2 name and address are required when 2 or more founders are selected',
      });
    },
  },

  // ============================================================
  // RULE: Investor 2 fields required if investor count >= 2
  // ============================================================
  {
    ruleId: 'INVESTOR_2_REQUIRED',
    description: 'Investor 2 details required when 2+ investors selected',
    implicated: [17, 20, 21, 32],
    
    validate: (responses) => {
      const investorCount = parseCount(responses[17]);
      
      if (investorCount < 2) return true;
      
      // Check that investor 2 details are provided
      const investor2Name = getStringValue(responses, 20);
      const investor2Address = getStringValue(responses, 21);
      const investor2Amount = getNumericValue(responses, 32);
      
      return investor2Name.length > 0 && investor2Address.length > 0 && investor2Amount > 0;
    },
    
    getError: () => {
      return createError(CROSS_FIELD_ERRORS.DEPENDENCY_NOT_MET, {
        implicated: [17, 20, 21, 32],
        messageOverride: 'Investor 2 name, address, and investment amount are required when 2 or more investors are selected',
      });
    },
  },

  // ============================================================
  // RULE: ESOP percentage required if ESOP is selected
  // ============================================================
  {
    ruleId: 'ESOP_PERCENTAGE_REQUIRED',
    description: 'ESOP percentage required when ESOP is enabled',
    implicated: [35, 36],
    
    validate: (responses) => {
      const hasEsop = getStringValue(responses, 35);
      
      if (hasEsop !== 'Yes') return true;
      
      // ESOP percentage must be set
      const esopPercentage = getStringValue(responses, 36);
      return esopPercentage.length > 0;
    },
    
    getError: () => {
      return createError(CROSS_FIELD_ERRORS.DEPENDENCY_NOT_MET, {
        implicated: [35, 36],
        messageOverride: 'ESOP percentage must be selected when ESOP is enabled',
      });
    },
  },

  // ============================================================
  // RULE: Hidden fields should not contain data
  // ============================================================
  {
    ruleId: 'HIDDEN_FIELD_FOUNDER_2',
    description: 'Founder 2 fields should be empty when only 1 founder',
    implicated: [12, 15, 16, 26, 27, 28],
    
    validate: (responses) => {
      const founderCount = parseCount(responses[12]);
      
      // If 2+ founders, this rule doesn't apply
      if (founderCount >= 2) return true;
      
      // Check that founder 2 fields are empty
      const hasFounder2Data = 
        getStringValue(responses, 15).length > 0 ||
        getStringValue(responses, 16).length > 0 ||
        getNumericValue(responses, 26) > 0;
      
      // Warning level - we'll clear the data, not block
      return !hasFounder2Data;
    },
    
    getError: () => {
      return createError(CROSS_FIELD_ERRORS.HIDDEN_FIELD_HAS_DATA, {
        implicated: [15, 16, 26, 27, 28],
        messageOverride: 'Founder 2 fields contain data but only 1 founder is selected. This data will be cleared.',
      });
    },
  },

  // ============================================================
  // RULE: Price per share should result in valid share calculation
  // ============================================================
  {
    ruleId: 'SHARE_CALCULATION_VALID',
    description: 'Investment amount must be divisible by price per share',
    implicated: [30, 31],
    
    validate: (responses) => {
      const pricePerShare = getNumericValue(responses, 30);
      const investment1 = getNumericValue(responses, 31);
      
      // Skip if not set
      if (pricePerShare === 0 || investment1 === 0) return true;
      
      // Check if division results in whole number of shares
      const shares = investment1 / pricePerShare;
      const isWholeNumber = Math.abs(shares - Math.round(shares)) < 0.0001;
      
      return isWholeNumber;
    },
    
    getError: (responses) => {
      const pricePerShare = getNumericValue(responses, 30);
      const investment1 = getNumericValue(responses, 31);
      const shares = investment1 / pricePerShare;
      
      const formatter = new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency: 'GBP',
      });
      
      return createError(CROSS_FIELD_ERRORS.SHARES_EXCEED_TOTAL, {
        implicated: [30, 31],
        messageOverride: `Investment (${formatter.format(investment1)}) ÷ price per share (${formatter.format(pricePerShare)}) = ${shares.toFixed(4)} shares. Result must be a whole number.`,
        details: { pricePerShare, investment: investment1, shares },
      });
    },
  },
];

// ============================================================
// Helper: Convert vesting period to months
// ============================================================

function vestingToMonths(vesting: string): number {
  const map: Record<string, number> = {
    'immediate vesting': 0,
    'one year': 12,
    'two years': 24,
    'three years': 36,
    'four years': 48,
  };
  return map[vesting] ?? 0;
}

function cliffToMonths(cliff: string): number {
  const map: Record<string, number> = {
    'immediate vesting': 0,
    '6 months': 6,
    'one year': 12,
    '15 months': 15,
  };
  return map[cliff] ?? 0;
}

// ============================================================
// Validation Runner
// ============================================================

export function validateCrossFieldRules(
  responses: Record<number, unknown>
): FormattedError[] {
  const errors: FormattedError[] = [];
  
  for (const rule of crossFieldRules) {
    try {
      const isValid = rule.validate(responses);
      if (!isValid) {
        const error = rule.getError(responses);
        errors.push(error);
      }
    } catch (e) {
      // If rule throws, treat as validation failure
      console.error(`Cross-field rule ${rule.ruleId} threw error:`, e);
      errors.push({
        code: 'RULE_ERROR',
        message: `Validation rule ${rule.ruleId} encountered an error`,
        severity: 'error',
        category: 'system',
      });
    }
  }
  
  return errors;
}

// ============================================================
// Get rules affecting a specific prompt
// ============================================================

export function getRulesForPrompt(promptId: number): CrossFieldRule[] {
  return crossFieldRules.filter(rule => rule.implicated.includes(promptId));
}

// ============================================================
// Filter errors by severity
// ============================================================

export function getBlockingErrors(errors: FormattedError[]): FormattedError[] {
  return errors.filter(e => e.severity === 'error');
}

export function getWarnings(errors: FormattedError[]): FormattedError[] {
  return errors.filter(e => e.severity === 'warning');
}
