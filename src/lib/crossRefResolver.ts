/**
 * Cross-Reference Resolver
 * 
 * Resolves all cross-reference tokens in the document to their final
 * clause/schedule numbers. This is CRITICAL for document accuracy.
 * 
 * CRITICAL: A single incorrect cross-reference can:
 * - Reference a non-existent clause
 * - Point to the wrong clause entirely
 * - Make contractual obligations unenforceable
 * 
 * Token Formats:
 * - {ref:clause_X}      → "X" (just the number)
 * - {refFull:clause_X}  → "Clause X"
 * - {ref:clause_X_Y}    → "X.Y" (sub-clause)
 * - {ref:schedule_X}    → "Schedule X"
 */

import {
  ClauseMap,
  buildClauseMap,
  numberAllClauses,
  ClauseNode,
} from './clauseNumbering';

// =============================================================================
// TYPES
// =============================================================================

export interface ReferenceToken {
  fullMatch: string;        // The complete token: {ref:clause_11}
  type: 'ref' | 'refFull';  // Reference type
  target: string;           // Target ID: clause_11
  targetType: 'clause' | 'schedule' | 'definition';
}

export interface ResolvedReference {
  token: ReferenceToken;
  resolvedValue: string;
  success: boolean;
  error?: string;
}

export interface ResolutionResult {
  content: string;
  references: ResolvedReference[];
  errors: string[];
  success: boolean;
}

// =============================================================================
// TOKEN PATTERNS
// =============================================================================

// Matches {ref:clause_X}, {ref:clause_X_Y}, {ref:schedule_X}
const REF_PATTERN = /\{ref:([a-z_0-9]+)\}/g;

// Matches {refFull:clause_X} - includes "Clause" prefix
const REF_FULL_PATTERN = /\{refFull:([a-z_0-9]+)\}/g;

// Combined pattern for finding all references
const ALL_REFS_PATTERN = /\{(ref|refFull):([a-z_0-9]+)\}/g;

// =============================================================================
// TOKEN PARSING
// =============================================================================

/**
 * Extracts all reference tokens from content
 */
export function extractTokens(content: string): ReferenceToken[] {
  const tokens: ReferenceToken[] = [];
  let match;

  // Reset regex state
  ALL_REFS_PATTERN.lastIndex = 0;

  while ((match = ALL_REFS_PATTERN.exec(content)) !== null) {
    const [fullMatch, type, target] = match;

    tokens.push({
      fullMatch,
      type: type as 'ref' | 'refFull',
      target,
      targetType: determineTargetType(target),
    });
  }

  return tokens;
}

/**
 * Determines what type of target the reference points to
 */
function determineTargetType(
  target: string
): 'clause' | 'schedule' | 'definition' {
  if (target.startsWith('schedule_')) {
    return 'schedule';
  }
  if (target.startsWith('def_')) {
    return 'definition';
  }
  return 'clause';
}

// =============================================================================
// REFERENCE RESOLUTION
// =============================================================================

/**
 * Resolves a single reference token to its final value
 */
export function resolveToken(
  token: ReferenceToken,
  clauseMap: ClauseMap,
  scheduleMap: Record<string, number>
): ResolvedReference {
  let resolvedValue: string;
  let success = true;
  let error: string | undefined;

  try {
    switch (token.targetType) {
      case 'clause':
        resolvedValue = resolveClauseRef(token, clauseMap);
        break;
      case 'schedule':
        resolvedValue = resolveScheduleRef(token, scheduleMap);
        break;
      case 'definition':
        // Definitions don't have numbers, return the term
        resolvedValue = token.target.replace('def_', '');
        break;
      default:
        throw new Error(`Unknown target type: ${token.targetType}`);
    }
  } catch (e) {
    success = false;
    error = e instanceof Error ? e.message : String(e);
    resolvedValue = `[ERROR: ${token.target}]`;
  }

  return {
    token,
    resolvedValue,
    success,
    error,
  };
}

/**
 * Resolves a clause reference
 */
function resolveClauseRef(
  token: ReferenceToken,
  clauseMap: ClauseMap
): string {
  const number = clauseMap[token.target];
  
  if (!number) {
    throw new Error(`Clause not found: ${token.target}`);
  }

  if (token.type === 'refFull') {
    return `Clause ${number}`;
  }
  
  return number;
}

/**
 * Resolves a schedule reference
 */
function resolveScheduleRef(
  token: ReferenceToken,
  scheduleMap: Record<string, number>
): string {
  const number = scheduleMap[token.target];
  
  if (!number) {
    throw new Error(`Schedule not found: ${token.target}`);
  }

  if (token.type === 'refFull') {
    return `Schedule ${number}`;
  }
  
  return String(number);
}

// =============================================================================
// MAIN RESOLUTION FUNCTION
// =============================================================================

/**
 * Main function to resolve all cross-references in content
 * 
 * CRITICAL: This function must:
 * 1. Find ALL reference tokens
 * 2. Resolve each to the correct final number
 * 3. Replace tokens in the content
 * 4. Report any errors
 */
export function resolveAllReferences(
  content: string,
  clauseMap: ClauseMap,
  scheduleMap: Record<string, number>
): ResolutionResult {
  const tokens = extractTokens(content);
  const references: ResolvedReference[] = [];
  const errors: string[] = [];
  let resolvedContent = content;

  // Resolve each token
  for (const token of tokens) {
    const resolved = resolveToken(token, clauseMap, scheduleMap);
    references.push(resolved);

    if (!resolved.success && resolved.error) {
      errors.push(resolved.error);
    }

    // Replace token in content
    resolvedContent = resolvedContent.replace(
      token.fullMatch,
      resolved.resolvedValue
    );
  }

  return {
    content: resolvedContent,
    references,
    errors,
    success: errors.length === 0,
  };
}

// =============================================================================
// VALIDATION HELPERS
// =============================================================================

/**
 * Validates all references before resolution
 * Returns list of invalid references
 */
export function validateReferences(
  content: string,
  clauseMap: ClauseMap,
  scheduleMap: Record<string, number>
): string[] {
  const tokens = extractTokens(content);
  const invalid: string[] = [];

  for (const token of tokens) {
    switch (token.targetType) {
      case 'clause':
        if (!(token.target in clauseMap)) {
          invalid.push(`Missing clause: ${token.target}`);
        }
        break;
      case 'schedule':
        if (!(token.target in scheduleMap)) {
          invalid.push(`Missing schedule: ${token.target}`);
        }
        break;
    }
  }

  return invalid;
}

/**
 * Counts total references in content
 */
export function countReferences(content: string): number {
  return extractTokens(content).length;
}

// =============================================================================
// CLAUSE REFERENCE REGISTRY
// =============================================================================

/**
 * Registry of all valid clause IDs in the SHA document
 * Used for validation
 */
export const SHA_CLAUSE_IDS = [
  'clause_1', 'clause_1_1', 'clause_1_2',
  'clause_2', 'clause_2_1', 'clause_2_2', 'clause_2_3', 'clause_2_4',
  'clause_3', 'clause_3_1', 'clause_3_2', 'clause_3_3',
  'clause_4', 'clause_4_1', 'clause_4_2', 'clause_4_3',
  'clause_5', 'clause_5_1', 'clause_5_2', 'clause_5_3', 
  'clause_5_4', 'clause_5_5', 'clause_5_6', 'clause_5_7', 'clause_5_8',
  'clause_6', 'clause_6_1', 'clause_6_2', 'clause_6_3',
  'clause_7',
  'clause_8', 'clause_8_1', 'clause_8_2', 'clause_8_3', 
  'clause_8_4', 'clause_8_5', 'clause_8_6', 'clause_8_7',
  'clause_9', 'clause_9_1', 'clause_9_2', 'clause_9_3', 
  'clause_9_4', 'clause_9_5',
  'clause_10', 'clause_10_1', 'clause_10_2', 'clause_10_3', 
  'clause_10_4', 'clause_10_5',
  'clause_11', 'clause_11_1', 'clause_11_2', 'clause_11_3', 'clause_11_4',
  'clause_12', 'clause_12_1', 'clause_12_3', 'clause_12_4',
  'clause_13', 'clause_13_1', 'clause_13_2', 'clause_13_3',
  'clause_14', 'clause_14_1', 'clause_14_2', 'clause_14_3',
  'clause_15', 'clause_15_1', 'clause_15_2', 'clause_15_3',
  'clause_16', 'clause_16_1', 'clause_16_2', 'clause_16_3', 'clause_16_4',
  'clause_17', 'clause_17_1', 'clause_17_2',
  'clause_18', 'clause_18_1', 'clause_18_2',
  'clause_19', 'clause_19_1', 'clause_19_2',
  'clause_20', 'clause_20_1', 'clause_20_2', 'clause_20_3',
  'clause_21', 'clause_21_1', 'clause_21_2',
  'clause_22', 'clause_22_1', 'clause_22_2', 'clause_22_3',
  'clause_23', 'clause_23_1', 'clause_23_2',
  'clause_24', 'clause_24_1', 'clause_24_2',
  'clause_25', 'clause_25_1', 'clause_25_2',
  'clause_26', 'clause_26_1', 'clause_26_2',
] as const;

export const SHA_SCHEDULE_IDS = [
  'schedule_1', 'schedule_2', 'schedule_3',
  'schedule_4', 'schedule_5', 'schedule_6',
] as const;

// =============================================================================
// FULL DOCUMENT PROCESSING
// =============================================================================

/**
 * Process an entire document, resolving all references
 */
export function processDocument(
  sections: { id: string; content: string }[],
  clauseMap: ClauseMap,
  scheduleMap: Record<string, number>
): { sections: { id: string; content: string }[]; errors: string[] } {
  const processedSections: { id: string; content: string }[] = [];
  const allErrors: string[] = [];

  for (const section of sections) {
    const result = resolveAllReferences(
      section.content,
      clauseMap,
      scheduleMap
    );
    
    processedSections.push({
      id: section.id,
      content: result.content,
    });

    if (result.errors.length > 0) {
      allErrors.push(
        ...result.errors.map(e => `[${section.id}] ${e}`)
      );
    }
  }

  return {
    sections: processedSections,
    errors: allErrors,
  };
}
