/**
 * Data Layer Index
 * Phase 2 - Central export for all data files
 */

// Import JSON data
import promptsData from './prompts.json';
import promptClauseMappingData from './promptClauseMapping.json';
import clauseVariantsData from './clauseVariants.json';
import validationRulesData from './validationRules.json';

// Import explanations module
export {
  explanationsData,
  getExplanation,
  getAllExplanations,
} from './explanations';
export type { Explanation, ExplanationsData } from './explanations';

// Type definitions for prompts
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
  rule?: string;
  sumWithRef?: number;
  equalsRef?: number;
}

export interface Prompt {
  id: number;
  text: string;
  responseType: 'dropdown' | 'text' | 'number' | 'emoji';
  options?: string[];
  currency?: string;
  emojiOptions?: EmojiOptions;
  emojiLabels?: EmojiLabels;
  invertForInvestor: boolean;
  clauseRefs: string[];
  required: boolean;
  conditionalOn?: ConditionalOn;
  validation?: PromptValidation;
}

export interface PromptsData {
  version: string;
  documentType: string;
  totalPrompts: number;
  prompts: Prompt[];
}

// Type definitions for clause mapping
export interface MappingTarget {
  location: string;
  type: 'insert' | 'conditional' | 'variant' | 'calculated' | 'perspective' | 'stance';
  field: string;
}

export interface PromptClauseMapping {
  promptId: number;
  targets: MappingTarget[];
}

export interface PromptClauseMappingData {
  version: string;
  documentType: string;
  mappings: PromptClauseMapping[];
}

// Type definitions for clause variants
export interface ClauseVariantContent {
  label: string;
  [key: string]: string | number | boolean | undefined;
}

export interface ClauseVariant {
  clauseId: string;
  name: string;
  promptId: number;
  clauseRefs: string[];
  invertForInvestor: boolean;
  variants: {
    aggressive: ClauseVariantContent;
    balanced: ClauseVariantContent;
    friendly: ClauseVariantContent;
  };
  investorVariants?: {
    aggressive: ClauseVariantContent;
    balanced: ClauseVariantContent;
    friendly: ClauseVariantContent;
  };
}

export interface ClauseVariantsData {
  version: string;
  documentType: string;
  clauseVariants: ClauseVariant[];
}

// Type definitions for validation rules
export interface ValidationCheck {
  type: string;
  field?: number;
  fields?: number[];
  sumFields?: number[];
  equalsField?: number;
  maxField?: number;
  minValue?: number;
  pattern?: string;
  caseInsensitive?: boolean;
  minLength?: number;
  condition?: {
    field: number;
    operator: string;
    value: number | string;
  };
  requiredFields?: number[];
  conditionalFields?: Record<string, { dependsOn: number; minValue: number }>;
  adjustments?: Record<string, { value: string; add: number }>;
  vestingField?: number;
  cliffField?: number;
  checkField?: number;
  dividendFields?: number[];
  divisorField?: number;
}

export interface ValidationRule {
  ruleId: string;
  name: string;
  description: string;
  severity: 'error' | 'warning';
  promptDependencies: number[];
  check: ValidationCheck;
  errorMessage: string;
}

export interface ValidationGroup {
  groupId: string;
  name: string;
  ruleIds: string[];
}

export interface ValidationRulesData {
  version: string;
  documentType: string;
  validationRules: ValidationRule[];
  validationGroups: ValidationGroup[];
}

// Export typed data
export const prompts = promptsData as PromptsData;
export const promptClauseMapping = promptClauseMappingData as PromptClauseMappingData;
export const clauseVariants = clauseVariantsData as ClauseVariantsData;
export const validationRules = validationRulesData as ValidationRulesData;

// Helper functions
export function getPromptById(id: number): Prompt | undefined {
  return prompts.prompts.find((p) => p.id === id);
}

export function getPromptsForClause(clauseRef: string): Prompt[] {
  return prompts.prompts.filter((p) => p.clauseRefs.includes(clauseRef));
}

export function getMappingForPrompt(promptId: number): PromptClauseMapping | undefined {
  return promptClauseMapping.mappings.find((m) => m.promptId === promptId);
}

export function getClauseVariant(clauseId: string): ClauseVariant | undefined {
  return clauseVariants.clauseVariants.find((cv) => cv.clauseId === clauseId);
}

export function getValidationRulesForPrompt(promptId: number): ValidationRule[] {
  return validationRules.validationRules.filter((rule) =>
    rule.promptDependencies.includes(promptId)
  );
}

export function getValidationRulesByGroup(groupId: string): ValidationRule[] {
  const group = validationRules.validationGroups.find((g) => g.groupId === groupId);
  if (!group) return [];
  return validationRules.validationRules.filter((rule) =>
    group.ruleIds.includes(rule.ruleId)
  );
}

// Default export with all data
export default {
  prompts,
  promptClauseMapping,
  clauseVariants,
  validationRules,
};
