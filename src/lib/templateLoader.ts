/**
 * Template Loader
 * 
 * Loads and parses all SHA template JSON files.
 * Provides a unified interface to access template content.
 * 
 * Template Structure:
 * - Front Matter (title, parties)
 * - Clause 1: Definitions
 * - Clauses 2-26: Main body (split into 5 parts)
 * - Schedules 1-6 (split into 2 parts)
 * - Signatures
 */

// Import template JSON files
import frontMatter from '@/templates/sha-front-matter.json';
import definitions from '@/templates/sha-definitions.json';
import clausesPart1 from '@/templates/sha-clauses-part1.json';
import clausesPart2 from '@/templates/sha-clauses-part2.json';
import clausesPart3 from '@/templates/sha-clauses-part3.json';
import clausesPart4 from '@/templates/sha-clauses-part4.json';
import clausesPart5 from '@/templates/sha-clauses-part5.json';
import schedulesPart1 from '@/templates/sha-schedules-part1.json';
import schedulesPart2 from '@/templates/sha-schedules-part2.json';
import signatures from '@/templates/sha-signatures.json';

// =============================================================================
// TYPES - Matching actual JSON structure
// =============================================================================

// Front Matter Types
export interface FrontMatterParty {
  id: string;
  number: string;
  template: string;
}

export interface FrontMatterData {
  version: string;
  documentType: string;
  section: string;
  title: { text: string };
  preamble: { text: string };
  parties: FrontMatterParty[];
  partiesClosing: { text: string };
}

// Clause Types
export interface ClauseItem {
  marker: string;
  content: string;
  isConditional?: boolean;
  conditionalOn?: string;
}

export interface SubClause {
  id: string;
  number: string;
  title?: string;
  content?: string;
  preamble?: string;
  items?: ClauseItem[];
  closingText?: string;
  isConditional?: boolean;
  conditionalOn?: string;
  isVariable?: boolean;
  variantKey?: string;
}

export interface Clause {
  id: string;
  number: string;
  title: string;
  subClauses?: SubClause[];
  preamble?: string;
  isConditional?: boolean;
  conditionalOn?: string;
  isVariable?: boolean;
  variantKey?: string;
}

// Schedule Types - Flexible to handle various schedule formats
export interface ScheduleColumn {
  key: string;
  header: string;
  width: string;
}

export interface Schedule {
  id: string;
  number: number;
  title: string;
  type: string;
  isDynamic?: boolean;
  loopKey?: string;
  columns?: ScheduleColumn[];
  rowTemplate?: Record<string, string>;
  sections?: unknown[];
  content?: unknown;
  isConditional?: boolean;
  conditionalOn?: string;
}

// Loaded Template
export interface LoadedTemplate {
  frontMatter: FrontMatterData;
  definitions: typeof definitions;
  clauses: Clause[];
  schedules: Schedule[];
  signatures: typeof signatures;
}

// =============================================================================
// TEMPLATE LOADING
// =============================================================================

/**
 * Loads all template parts and combines them into a single structure
 */
export function loadFullTemplate(): LoadedTemplate {
  // Combine all clause parts - using type assertion after checking structure
  const clauseParts = [
    clausesPart1,
    clausesPart2,
    clausesPart3,
    clausesPart4,
    clausesPart5,
  ];
  
  const allClauses: Clause[] = [];
  for (const part of clauseParts) {
    if ('clauses' in part && Array.isArray(part.clauses)) {
      allClauses.push(...(part.clauses as Clause[]));
    }
  }

  // Combine all schedule parts
  const scheduleParts = [schedulesPart1, schedulesPart2];
  const allSchedules: Schedule[] = [];
  for (const part of scheduleParts) {
    if ('schedules' in part && Array.isArray(part.schedules)) {
      allSchedules.push(...(part.schedules as Schedule[]));
    }
  }

  return {
    frontMatter: frontMatter as FrontMatterData,
    definitions,
    clauses: allClauses,
    schedules: allSchedules,
    signatures,
  };
}

/**
 * Gets a specific clause by ID
 */
export function getClauseById(
  template: LoadedTemplate,
  clauseId: string
): Clause | undefined {
  return template.clauses.find(c => c.id === clauseId);
}

/**
 * Gets a specific schedule by ID
 */
export function getScheduleById(
  template: LoadedTemplate,
  scheduleId: string
): Schedule | undefined {
  return template.schedules.find(s => s.id === scheduleId);
}

// =============================================================================
// CONDITIONAL FILTERING
// =============================================================================

/**
 * Filters clauses based on active conditions
 */
export function filterClausesByConditions(
  clauses: Clause[],
  conditions: Record<string, boolean>
): Clause[] {
  return clauses.filter(clause => {
    if (!clause.isConditional) return true;
    if (!clause.conditionalOn) return true;
    return conditions[clause.conditionalOn] === true;
  }).map(clause => ({
    ...clause,
    subClauses: clause.subClauses?.filter(sub => {
      if (!sub.isConditional) return true;
      if (!sub.conditionalOn) return true;
      return conditions[sub.conditionalOn] === true;
    }),
  }));
}

/**
 * Filters schedules based on active conditions
 */
export function filterSchedulesByConditions(
  schedules: Schedule[],
  conditions: Record<string, boolean>
): Schedule[] {
  return schedules.filter(schedule => {
    if (!schedule.isConditional) return true;
    if (!schedule.conditionalOn) return true;
    return conditions[schedule.conditionalOn] === true;
  });
}

// =============================================================================
// CONTENT EXTRACTION
// =============================================================================

/**
 * Extracts text content from a sub-clause
 */
function extractSubClauseContent(subClause: SubClause): string {
  const parts: string[] = [];
  
  if (subClause.preamble) parts.push(subClause.preamble);
  if (subClause.content) parts.push(subClause.content);
  
  if (subClause.items) {
    for (const item of subClause.items) {
      parts.push(`${item.marker} ${item.content}`);
    }
  }
  
  if (subClause.closingText) parts.push(subClause.closingText);
  
  return parts.join('\n');
}

/**
 * Extracts all content from a clause including sub-clauses
 */
export function extractClauseContent(clause: Clause): string {
  const parts: string[] = [];
  
  parts.push(`${clause.number}. ${clause.title}`);
  
  if (clause.preamble) parts.push(clause.preamble);
  
  if (clause.subClauses) {
    for (const sub of clause.subClauses) {
      parts.push(extractSubClauseContent(sub));
    }
  }
  
  return parts.join('\n');
}

/**
 * Extracts front matter content
 */
export function extractFrontMatterContent(fm: FrontMatterData): string {
  const parts: string[] = [];
  
  parts.push(fm.title.text);
  parts.push(fm.preamble.text);
  
  for (const party of fm.parties) {
    parts.push(`${party.number} ${party.template}`);
  }
  
  parts.push(fm.partiesClosing.text);
  
  return parts.join('\n');
}

// =============================================================================
// SINGLETON INSTANCE
// =============================================================================

let cachedTemplate: LoadedTemplate | null = null;

/**
 * Gets the loaded template (cached for performance)
 */
export function getTemplate(): LoadedTemplate {
  if (!cachedTemplate) {
    cachedTemplate = loadFullTemplate();
  }
  return cachedTemplate;
}

/**
 * Clears the template cache (for testing)
 */
export function clearTemplateCache(): void {
  cachedTemplate = null;
}

/**
 * Gets total clause count
 */
export function getClauseCount(template: LoadedTemplate): number {
  return template.clauses.length;
}

/**
 * Gets total schedule count
 */
export function getScheduleCount(template: LoadedTemplate): number {
  return template.schedules.length;
}

/**
 * Gets all clauses from the cached template
 */
export function getAllClauses(): Clause[] {
  const template = getTemplate();
  return template.clauses;
}

/**
 * Gets all schedules from the cached template
 */
export function getAllSchedules(): Schedule[] {
  const template = getTemplate();
  return template.schedules;
}

/**
 * Checks if a schedule is a dynamic table type
 */
export function isTableSchedule(schedule: Schedule): boolean {
  return schedule.type === 'table' && schedule.isDynamic === true;
}

/**
 * Checks if a schedule is conditional
 */
export function isConditionalSchedule(schedule: Schedule): boolean {
  return schedule.isConditional === true;
}
