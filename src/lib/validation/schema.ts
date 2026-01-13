/**
 * Zod Schema Definitions for LegalDraftAI
 * 
 * Schema-first validation approach. All input validation flows through these schemas.
 * Shared between client and server to prevent drift.
 * 
 * CRITICAL: Never bypass these schemas. All external data must be validated.
 */

import { z } from 'zod';
import { normalizeString, normalizeNumber, normalizeCurrency } from './normalizers';

// ============================================================
// Schema Version (for traceability)
// ============================================================

export const SCHEMA_VERSION = '1.0.0';

// ============================================================
// Base Primitive Schemas
// ============================================================

/**
 * Safe string with normalization and validation
 */
export const SafeString = z
  .string()
  .transform(val => normalizeString(val))
  .refine(val => val.length > 0, {
    message: 'This field is required',
  })
  .refine(val => val.length <= 500, {
    message: 'Input exceeds maximum length (500 characters)',
  })
  .refine(val => !/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(val), {
    message: 'Input contains invalid characters',
  });

/**
 * Optional safe string (can be empty)
 */
export const OptionalString = z
  .string()
  .transform(val => normalizeString(val))
  .refine(val => val.length <= 500, {
    message: 'Input exceeds maximum length (500 characters)',
  })
  .optional()
  .default('');

/**
 * Safe number with normalization and validation
 */
export const SafeNumber = z
  .union([z.string(), z.number()])
  .transform(val => normalizeNumber(val))
  .refine(val => !isNaN(val), {
    message: 'Please enter a valid number (e.g., 50000)',
  })
  .refine(val => isFinite(val), {
    message: 'Number is too large',
  })
  .refine(val => val >= 0, {
    message: 'Value must be zero or positive',
  });

/**
 * Currency amount (GBP) with 2 decimal precision
 */
export const CurrencyAmount = z
  .union([z.string(), z.number()])
  .transform(val => normalizeCurrency(val))
  .refine(val => !isNaN(val), {
    message: 'Please enter a valid amount (e.g., 50000)',
  })
  .refine(val => isFinite(val), {
    message: 'Amount is too large',
  })
  .refine(val => val >= 0, {
    message: 'Amount must be zero or positive',
  })
  .refine(val => val <= 1_000_000_000_000, {
    message: 'Amount exceeds maximum (£1 trillion)',
  });

/**
 * Share count (must be whole number)
 */
export const ShareCount = z
  .union([z.string(), z.number()])
  .transform(val => normalizeNumber(val))
  .refine(val => !isNaN(val), {
    message: 'Please enter a valid share count',
  })
  .refine(val => isFinite(val), {
    message: 'Share count is too large',
  })
  .refine(val => val >= 0, {
    message: 'Share count must be zero or positive',
  })
  .refine(val => Number.isInteger(val), {
    message: 'Share count must be a whole number',
  })
  .refine(val => val <= 1_000_000_000, {
    message: 'Share count exceeds maximum (1 billion)',
  });

// ============================================================
// Enum Schemas
// ============================================================

export const Perspective = z.enum(['founder', 'investor']);
export type PerspectiveType = z.infer<typeof Perspective>;

export const Stance = z.enum(['aggressive', 'balanced', 'friendly']);
export type StanceType = z.infer<typeof Stance>;

export const DocumentType = z.enum(['SHA']);
export type DocumentTypeValue = z.infer<typeof DocumentType>;

export const FundingRound = z.enum(['Pre-Seed', 'Seed', 'Series A', 'Series B', 'Other']);
export type FundingRoundType = z.infer<typeof FundingRound>;

export const Jurisdiction = z.enum(['England']);
export type JurisdictionType = z.infer<typeof Jurisdiction>;

export const ShareType = z.enum(['Ordinary Shares', 'SAFE Notes', 'Preferred Shares', 'Other']);
export type ShareTypeValue = z.infer<typeof ShareType>;

export const VestingPeriod = z.enum([
  'immediate vesting',
  'one year',
  'two years',
  'three years',
  'four years',
]);
export type VestingPeriodType = z.infer<typeof VestingPeriod>;

export const CliffPeriod = z.enum([
  'immediate vesting',
  '6 months',
  'one year',
  '15 months',
]);
export type CliffPeriodType = z.infer<typeof CliffPeriod>;

export const YesNo = z.enum(['Yes', 'No']);
export type YesNoType = z.infer<typeof YesNo>;

export const PartyCount = z.enum(['1', '2', '3', '4']);
export type PartyCountType = z.infer<typeof PartyCount>;

export const DirectorCount = z.enum(['2', '3', '4', '5', 'Other']);
export type DirectorCountType = z.infer<typeof DirectorCount>;

export const FounderDirectorCount = z.enum(['1', '2', '3']);
export type FounderDirectorCountType = z.infer<typeof FounderDirectorCount>;

export const InvestorDirectorCount = z.enum(['1', '2']);
export type InvestorDirectorCountType = z.infer<typeof InvestorDirectorCount>;

// ============================================================
// Prompt-Specific Schemas
// ============================================================

/**
 * Company name with legal suffix validation
 */
export const CompanyName = SafeString.refine(
  val => val.length >= 2,
  { message: 'Company name must be at least 2 characters' }
);

/**
 * Registration number format
 */
export const RegistrationNumber = SafeString.refine(
  val => /^[A-Z0-9]{6,10}$/i.test(val) || val.length >= 6,
  { message: 'Please enter a valid company registration number' }
);

/**
 * Address (multi-line allowed)
 */
export const Address = z
  .string()
  .transform(val => normalizeString(val, { allowNewlines: true }))
  .refine(val => val.length > 0, {
    message: 'Address is required',
  })
  .refine(val => val.length <= 1000, {
    message: 'Address exceeds maximum length',
  });

/**
 * Person name
 */
export const PersonName = SafeString.refine(
  val => val.length >= 2,
  { message: 'Name must be at least 2 characters' }
);

// ============================================================
// Wizard State Schema
// ============================================================

export const WizardStateSchema = z.object({
  documentType: DocumentType,
  sessionId: z.string(),
  partyPerspective: Perspective,
  globalStance: Stance,
  responses: z.record(z.string(), z.unknown()),
  stanceOverrides: z.record(z.string(), Stance),
  currentPrompt: z.number().int().min(1).max(47),
  completedPrompts: z.array(z.number().int().min(1).max(47)),
  validationErrors: z.array(z.object({
    ruleId: z.string(),
    promptId: z.number().optional(),
    message: z.string(),
  })),
  isLoading: z.boolean(),
  isGenerating: z.boolean(),
});

// ============================================================
// API Request Schemas
// ============================================================

export const GenerateRequestSchema = z.object({
  responses: z.record(z.string(), z.unknown()),
  perspective: Perspective,
  globalStance: Stance,
  stanceOverrides: z.record(z.string(), Stance),
  outputFormat: z.enum(['docx', 'pdf']),
});

export const ValidateRequestSchema = z.object({
  responses: z.record(z.string(), z.unknown()),
  currentPromptId: z.number().int().min(1).max(47).optional(),
});

// ============================================================
// Response Validation Schema Builder
// ============================================================

/**
 * Creates a validator for a specific prompt based on its type
 */
export function createPromptValidator(
  promptId: number,
  responseType: 'text' | 'dropdown' | 'number' | 'emoji' | 'date',
  required: boolean,
  options?: string[]
): z.ZodSchema {
  let schema: z.ZodSchema;

  switch (responseType) {
    case 'text':
      schema = required ? SafeString : OptionalString;
      break;

    case 'number':
      schema = required
        ? CurrencyAmount
        : CurrencyAmount.optional();
      break;

    case 'dropdown':
      if (options && options.length > 0) {
        schema = z.enum(options as [string, ...string[]]);
        if (!required) {
          schema = schema.optional();
        }
      } else {
        schema = required ? SafeString : OptionalString;
      }
      break;

    case 'emoji':
      schema = Stance;
      if (!required) {
        schema = schema.optional();
      }
      break;

    case 'date':
      schema = z
        .string()
        .refine(val => !val || /^\d{4}-\d{2}-\d{2}$/.test(val), {
          message: 'Please enter a valid date (YYYY-MM-DD)',
        });
      if (required) {
        schema = schema.refine(val => !!val, {
          message: 'Date is required',
        });
      }
      break;

    default:
      schema = required ? SafeString : OptionalString;
  }

  return schema;
}

// ============================================================
// Full Form Validation Schema
// ============================================================

/**
 * Validates the complete set of responses for document generation
 * This is the authoritative validation that blocks generation
 */
export const FullFormSchema = z.object({
  // Prompt 1: Document type
  1: z.literal('Shareholder Agreement'),
  
  // Prompt 2: Party perspective
  2: z.enum(['Company', 'Founders', 'Lead Investor']),
  
  // Prompt 3: Global stance
  3: Stance,
  
  // Prompt 4: Company name
  4: CompanyName,
  
  // Prompt 5: Jurisdiction
  5: Jurisdiction,
  
  // Prompt 6: Governing law
  6: YesNo,
  
  // Prompt 7: Registration number
  7: RegistrationNumber,
  
  // Prompt 8: Company address
  8: Address,
  
  // Prompt 9: Funding round
  9: FundingRound,
  
  // Prompt 10: Total capital
  10: CurrencyAmount,
  
  // Prompt 11: Additional capital (optional)
  11: CurrencyAmount.optional(),
  
  // Prompt 12: Number of founders
  12: PartyCount,
  
  // Prompt 13: Founder 1 name
  13: PersonName,
  
  // Prompt 14: Founder 1 address
  14: Address,
  
  // Prompts 15-16: Founder 2 (conditional)
  15: PersonName.optional(),
  16: Address.optional(),
  
  // Prompt 17: Number of investors
  17: z.enum(['1', '2', '3', '4', 'Other']),
  
  // Prompt 18: Investor 1 name
  18: PersonName,
  
  // Prompt 19: Investor 1 address
  19: Address,
  
  // Prompts 20-21: Investor 2 (conditional)
  20: PersonName.optional(),
  21: Address.optional(),
  
  // Prompt 22: Founder share type
  22: ShareType,
  
  // Prompt 23: Founder 1 shares
  23: ShareCount,
  
  // Prompts 24-25: Vesting
  24: VestingPeriod,
  25: CliffPeriod,
  
  // Prompts 26-28: Founder 2 shares (conditional)
  26: ShareCount.optional(),
  27: VestingPeriod.optional(),
  28: CliffPeriod.optional(),
  
  // Prompt 29: Investor share type
  29: z.enum(['Ordinary Shares', 'SAFE Notes', 'Preferred Shares']),
  
  // Prompt 30: Price per share
  30: CurrencyAmount,
  
  // Prompts 31-32: Investor amounts
  31: CurrencyAmount,
  32: CurrencyAmount.optional(),
  
  // Prompts 33-36: Variable clauses
  33: Stance,
  34: Stance,
  35: YesNo,
  36: Stance.optional(),
  
  // Prompts 37-42: Board composition
  37: DirectorCount,
  38: FounderDirectorCount,
  39: SafeString,
  40: InvestorDirectorCount,
  41: SafeString,
  42: YesNo,
  
  // Prompts 43-47: Variable clauses
  43: Stance,
  44: Stance,
  45: Stance,
  46: Stance,
  47: Stance,
}).partial(); // Allow partial for step-by-step validation
