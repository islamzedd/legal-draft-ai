/**
 * Core TypeScript type definitions for LegalDraftAI
 * 
 * This file contains all shared types used across the application.
 * Keep types organized by domain: Wizard, Document, Prompts, etc.
 */

// ============================================================
// Stance & Perspective Types
// ============================================================

export type Stance = 'aggressive' | 'balanced' | 'friendly';

export type Perspective = 'founder' | 'investor';

export type DocumentType = 'SHA'; // Shareholder Agreement

// ============================================================
// Prompt Types
// ============================================================

export type ResponseType = 'text' | 'dropdown' | 'number' | 'emoji' | 'date';

export interface EmojiOptions {
  aggressive: string;
  balanced: string;
  friendly: string;
}

export interface EmojiLabels {
  founderDraft: { aggressive: string; balanced: string; friendly: string };
  investorDraft: { aggressive: string; balanced: string; friendly: string };
}

export interface ConditionalOn {
  promptId: number;
  minValue?: number;
  equals?: string;
}

export interface PromptValidation {
  maxRef?: number;
  sumWithRef?: number;
  equalsRef?: number;
  rule?: string;
}

export interface Prompt {
  id: number;
  text: string;
  responseType: ResponseType;
  options?: string[];
  emojiOptions?: EmojiOptions;
  emojiLabels?: EmojiLabels;
  invertForInvestor: boolean;
  explanation?: string;
  clauseRefs: string[];
  required: boolean;
  placeholder?: string;
  currency?: string;
  validation?: PromptValidation | string;
  conditionalOn?: ConditionalOn;
}

// ============================================================
// Clause Types
// ============================================================

export interface ClauseVariants {
  aggressive: string;
  balanced: string;
  friendly: string;
}

export interface ClauseVariant {
  clauseId: string;
  name: string;
  description: string;
  variants: ClauseVariants;
  invertForInvestor: boolean;
}

// ============================================================
// Mapping Types
// ============================================================

export type MappingType = 'insert' | 'conditional' | 'variant' | 'calculated';

export interface MappingTarget {
  location: string;
  type: MappingType;
  field?: string;
}

export interface PromptClauseMapping {
  promptId: number;
  targets: MappingTarget[];
}

// ============================================================
// Explanation Types
// ============================================================

export interface ExplanationWarnings {
  aggressive?: string;
  friendly?: string;
}

export interface Explanation {
  promptId: number;
  title: string;
  summary: string;
  details: string;
  marketNorm?: string;
  warnings?: ExplanationWarnings;
}

// ============================================================
// Validation Types
// ============================================================

export interface ValidationRule {
  ruleId: string;
  description: string;
  promptDependencies: number[];
  errorMessage: string;
}

export interface ValidationError {
  ruleId: string;
  promptId?: number;
  message: string;
}

// ============================================================
// Wizard State Types
// ============================================================

export interface WizardResponses {
  [promptId: number]: string | number | boolean | string[];
}

export interface StanceOverrides {
  [promptId: number]: Stance;
}

export interface WizardState {
  // Core identification
  documentType: DocumentType;
  sessionId: string;
  
  // Party configuration
  partyPerspective: Perspective;
  globalStance: Stance;
  
  // Response data
  responses: WizardResponses;
  stanceOverrides: StanceOverrides;
  
  // Progress tracking
  currentPrompt: number;
  completedPrompts: number[];
  validationErrors: ValidationError[];
  
  // UI state
  isLoading: boolean;
  isGenerating: boolean;
}

// ============================================================
// Document Generation Types
// ============================================================

export type OutputFormat = 'docx' | 'pdf';

export interface GenerateDocumentRequest {
  responses: WizardResponses;
  perspective: Perspective;
  globalStance: Stance;
  stanceOverrides: StanceOverrides;
  outputFormat: OutputFormat;
}

export interface GenerateDocumentResponse {
  success: boolean;
  documentUrl?: string;
  documentName?: string;
  error?: string;
}

// ============================================================
// API Types
// ============================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ValidateRequest {
  responses: Partial<WizardResponses>;
  currentPromptId?: number;
}

export interface ValidateResponse {
  isValid: boolean;
  errors: ValidationError[];
}

// ============================================================
// Cross-Reference Types
// ============================================================

export type RefFormat = 'number' | 'full';

export interface CrossReference {
  token: string;
  targetClause: string;
  format: RefFormat;
}

export interface ClauseNumberMap {
  [clauseId: string]: string; // e.g., { 'drag_along': '11' }
}

// ============================================================
// Party Types (for dynamic forms)
// ============================================================

export interface Founder {
  name: string;
  address: string;
  shares: number;
  percentage: number;
}

export interface Investor {
  name: string;
  address: string;
  investmentAmount: number;
  shares: number;
  percentage: number;
}

export interface CompanyDetails {
  name: string;
  registrationNumber: string;
  registeredAddress: string;
  incorporationDate: string;
}
