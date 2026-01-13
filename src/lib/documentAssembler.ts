/**
 * Document Assembler
 * 
 * Core service for assembling the complete document data
 * from user responses, template content, and resolved variants.
 * 
 * CRITICAL: This service must produce accurate legal documents.
 * All data must be correctly assembled before DOCX generation.
 */

import { getTemplate, filterClausesByConditions, filterSchedulesByConditions } from './templateLoader';
import { resolveAllVariants, ResolvedVariants } from './stanceResolver';
import { buildClauseMap, buildScheduleMap, ClauseMap } from './clauseNumbering';
import { resolveAllReferences } from './crossRefResolver';
import {
  assemblePartyData,
  FounderData,
  InvestorData,
  PartyTemplateData,
} from './scheduleGenerator';
import type { Perspective, Stance, WizardResponses } from '@/types';
import { prompts, getPromptById } from '@/data';

// =============================================================================
// TYPES
// =============================================================================

export interface DocumentData {
  // Document metadata
  documentTitle: string;
  documentDate: string;
  perspective: Perspective;
  globalStance: Stance;
  
  // Company information
  company_name: string;
  company_number: string;
  company_address: string;
  
  // Party data
  partyData: PartyTemplateData;
  
  // Clause content
  clauseMap: ClauseMap;
  scheduleMap: Record<string, number>;
  resolvedVariants: ResolvedVariants;
  
  // Conditions for conditional sections
  conditions: Record<string, boolean>;
  
  // All placeholder values
  placeholders: Record<string, string | number | boolean>;
}

export interface AssemblyResult {
  success: boolean;
  data?: DocumentData;
  errors: string[];
}

// =============================================================================
// CONDITION EXTRACTION
// =============================================================================

/**
 * Extracts boolean conditions from user responses
 * 
 * PROMPT ID MAPPING (from prompts.json):
 * - Prompt 12: How many founders
 * - Prompt 17: How many investors
 * - Prompt 33: Liquidation preference (emoji)
 * - Prompt 34: Anti-dilution (emoji)
 * - Prompt 35: ESOP Yes/No
 * - Prompt 36: ESOP percentage (emoji, conditional)
 * - Prompt 42: Independent director Yes/No
 */
export function extractConditions(responses: WizardResponses): Record<string, boolean> {
  const conditions: Record<string, boolean> = {};
  
  // ESOP condition - check if ESOP is enabled (prompt 35) and percentage selected (prompt 36)
  const esopEnabled = responses[35] as string | undefined;
  const esopPercentage = responses[36] as string | undefined;
  conditions['has_esop'] = esopEnabled === 'Yes' && esopPercentage !== undefined;
  
  // Liquidation preference condition (prompt 33 - emoji selection)
  const liquidationPref = responses[33] as string | undefined;
  conditions['has_liquidation_preference'] = 
    liquidationPref !== undefined && liquidationPref !== '' && liquidationPref !== 'aggressive';
  
  // Anti-dilution condition (prompt 34 - emoji selection)
  const antiDilution = responses[34] as string | undefined;
  conditions['has_anti_dilution'] = 
    antiDilution !== undefined && antiDilution !== '' && antiDilution !== 'aggressive';
  
  // Preferred shares condition (linked to investor share type - prompt 29)
  const investorShareType = responses[29] as string | undefined;
  conditions['has_preferred_shares'] = investorShareType === 'Preferred Shares';
  
  // Independent director condition (prompt 42)
  const hasIndependent = responses[42] as string | undefined;
  conditions['has_independent_director'] = hasIndependent === 'Yes';
  
  // Multiple founders/investors (prompts 12 and 17)
  const founderCount = parseInt(String(responses[12])) || 1;
  const investorCount = parseInt(String(responses[17])) || 1;
  conditions['has_multiple_founders'] = founderCount > 1;
  conditions['has_multiple_investors'] = investorCount > 1;
  
  return conditions;
}

// =============================================================================
// PARTY DATA EXTRACTION
// =============================================================================

/**
 * Extracts founder data from responses
 * 
 * PROMPT ID MAPPING (from prompts.json):
 * - Prompt 12: How many founders (1-4)
 * - Prompt 13: Founder 1 name
 * - Prompt 14: Founder 1 address
 * - Prompt 15: Founder 2 name (conditional)
 * - Prompt 16: Founder 2 address (conditional)
 * - Prompt 22: Founder share type
 * - Prompt 23: Founder 1 shares
 * - Prompt 24: Vesting period (founder 1)
 * - Prompt 25: Initial cliff (founder 1)
 * - Prompt 26: Founder 2 shares (conditional)
 * - Prompt 27: Vesting period (founder 2, conditional)
 * - Prompt 28: Initial cliff (founder 2, conditional)
 */
function extractFounders(responses: WizardResponses): FounderData[] {
  const count = parseInt(String(responses[12])) || 1;
  const shareClass = (responses[22] as string) || 'Ordinary Shares';
  const founders: FounderData[] = [];
  
  // Founder 1 (always present)
  founders.push({
    name: (responses[13] as string) || 'Founder 1',
    address: (responses[14] as string) || '',
    shares: parseInt(String(responses[23])) || 0,
    shareClass: shareClass,
    vestingPeriod: (responses[24] as string) || 'four years',
    vestingCliff: (responses[25] as string) || 'one year',
  });
  
  // Founder 2 (conditional on count >= 2)
  if (count >= 2) {
    founders.push({
      name: (responses[15] as string) || 'Founder 2',
      address: (responses[16] as string) || '',
      shares: parseInt(String(responses[26])) || 0,
      shareClass: shareClass,
      vestingPeriod: (responses[27] as string) || 'four years',
      vestingCliff: (responses[28] as string) || 'one year',
    });
  }
  
  // Note: Prompts for founders 3-4 would need to be added to prompts.json
  // if more than 2 founders are supported
  
  return founders;
}

/**
 * Extracts investor data from responses
 * 
 * PROMPT ID MAPPING (from prompts.json):
 * - Prompt 17: How many investors (1-4)
 * - Prompt 18: Investor 1 name
 * - Prompt 19: Investor 1 address
 * - Prompt 20: Investor 2 name (conditional)
 * - Prompt 21: Investor 2 address (conditional)
 * - Prompt 29: Investor share type
 * - Prompt 30: Price per share
 * - Prompt 31: Investor 1 subscription
 * - Prompt 32: Investor 2 subscription (conditional)
 */
function extractInvestors(responses: WizardResponses): InvestorData[] {
  const count = parseInt(String(responses[17])) || 1;
  const pricePerShare = parseFloat(String(responses[30])) || 1;
  const shareClass = (responses[29] as string) || 'Preferred Shares';
  const investors: InvestorData[] = [];
  
  // Investor 1 (always present)
  const subscription1 = parseFloat(String(responses[31])) || 0;
  investors.push({
    name: (responses[18] as string) || 'Investor 1',
    address: (responses[19] as string) || '',
    shares: pricePerShare > 0 ? Math.floor(subscription1 / pricePerShare) : 0,
    pricePerShare,
    shareClass: shareClass,
    totalSubscription: subscription1,
  });
  
  // Investor 2 (conditional on count >= 2)
  if (count >= 2) {
    const subscription2 = parseFloat(String(responses[32])) || 0;
    investors.push({
      name: (responses[20] as string) || 'Investor 2',
      address: (responses[21] as string) || '',
      shares: pricePerShare > 0 ? Math.floor(subscription2 / pricePerShare) : 0,
      pricePerShare,
      shareClass: shareClass,
      totalSubscription: subscription2,
    });
  }
  
  // Note: Prompts for investors 3-4 would need to be added to prompts.json
  // if more than 2 investors are supported
  
  return investors;
}

// =============================================================================
// PLACEHOLDER EXTRACTION
// =============================================================================

/**
 * Extracts all placeholder values from responses
 * 
 * PROMPT ID MAPPING (from prompts.json):
 * - Prompt 4: Company name
 * - Prompt 7: Company registered number
 * - Prompt 8: Company address
 * - Prompt 9: Funding round
 * - Prompt 10: Capital being closed
 * - Prompt 30: Price per share
 */
function extractPlaceholders(
  responses: WizardResponses,
  resolvedVariants: ResolvedVariants
): Record<string, string | number | boolean> {
  const placeholders: Record<string, string | number | boolean> = {};
  
  // Iterate through all prompts and map values
  for (const prompt of prompts.prompts) {
    const value = responses[prompt.id];
    if (value !== undefined) {
      // Create placeholder key from prompt
      const key = `prompt_${prompt.id}`;
      placeholders[key] = value as string | number | boolean;
    }
  }
  
  // Add variant values
  for (const [clauseId, variant] of Object.entries(resolvedVariants)) {
    placeholders[`variant_${clauseId}`] = variant.content;
  }
  
  // Add specific named placeholders (using correct prompt IDs)
  placeholders['company_name'] = (responses[4] as string) || '';
  placeholders['company_number'] = (responses[7] as string) || '';
  placeholders['company_address'] = (responses[8] as string) || '';
  placeholders['funding_round'] = (responses[9] as string) || '';
  placeholders['total_round_amount'] = parseFloat(String(responses[10])) || 0;
  placeholders['price_per_share'] = parseFloat(String(responses[30])) || 0;  // Prompt 30, not 11
  
  return placeholders;
}

// =============================================================================
// MAIN ASSEMBLY FUNCTION
// =============================================================================

/**
 * Assembles complete document data from user responses
 */
export function assembleDocument(
  responses: WizardResponses,
  perspective: Perspective,
  globalStance: Stance,
  stanceOverrides: Record<number, Stance> = {}
): AssemblyResult {
  const errors: string[] = [];
  
  try {
    // 1. Load template
    const template = getTemplate();
    
    // 2. Extract conditions from responses
    const conditions = extractConditions(responses);
    
    // 3. Filter clauses and schedules based on conditions
    const filteredClauses = filterClausesByConditions(template.clauses, conditions);
    const filteredSchedules = filterSchedulesByConditions(template.schedules, conditions);
    
    // 4. Build clause and schedule maps for cross-references
    const clauseNodes = filteredClauses.map(c => ({
      id: c.id,
      originalNumber: c.number,
      title: c.title,
      isIncluded: true,
    }));
    
    // Build clause map (simplified - actual implementation needs full numbering)
    const clauseMap: ClauseMap = {};
    filteredClauses.forEach((c, i) => {
      clauseMap[c.id] = String(i + 1);
    });
    
    // Build schedule map
    const scheduleMap: Record<string, number> = {};
    filteredSchedules.forEach((s, i) => {
      scheduleMap[s.id] = i + 1;
    });
    
    // 5. Resolve clause variants based on stance and perspective
    const resolvedVariants = resolveAllVariants(
      perspective,
      globalStance,
      stanceOverrides
    );
    
    // 6. Extract party data
    const founders = extractFounders(responses);
    const investors = extractInvestors(responses);
    const partyData = assemblePartyData(founders, investors);
    
    // 7. Extract all placeholders
    const placeholders = extractPlaceholders(responses, resolvedVariants);
    
    // 8. Assemble final document data
    const documentData: DocumentData = {
      documentTitle: "SHAREHOLDERS' AGREEMENT",
      documentDate: new Date().toLocaleDateString('en-GB'),
      perspective,
      globalStance,
      company_name: (responses[4] as string) || '',
      company_number: (responses[7] as string) || '',
      company_address: (responses[8] as string) || '',
      partyData,
      clauseMap,
      scheduleMap,
      resolvedVariants,
      conditions,
      placeholders,
    };
    
    return {
      success: true,
      data: documentData,
      errors: [],
    };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    errors.push(`Assembly error: ${errorMessage}`);
    
    return {
      success: false,
      errors,
    };
  }
}

/**
 * Validates that all required fields are present
 */
export function validateRequiredFields(
  responses: WizardResponses
): { valid: boolean; missing: string[] } {
  const missing: string[] = [];
  
  // Check required prompts
  const requiredPromptIds = prompts.prompts
    .filter(p => p.required)
    .map(p => p.id);
  
  for (const id of requiredPromptIds) {
    const value = responses[id];
    if (value === undefined || value === '' || value === null) {
      const prompt = getPromptById(id);
      missing.push(prompt?.text || `Prompt ${id}`);
    }
  }
  
  return {
    valid: missing.length === 0,
    missing,
  };
}
