/**
 * Clause Numbering System
 * 
 * Handles automatic clause numbering for the SHA document.
 * Recalculates numbers when clauses are conditionally removed.
 * 
 * CRITICAL: This must be 100% accurate - incorrect numbering
 * can make legal clauses unenforceable or ambiguous.
 * 
 * Numbering Hierarchy:
 * - Level 1: Main clauses (1, 2, 3...)
 * - Level 2: Sub-clauses (1.1, 1.2, 1.3...)
 * - Level 3: Sub-sub-clauses (1.1.1, 1.1.2...)
 * - Level 4: Lettered items ((a), (b), (c)...)
 * - Level 5: Roman numerals ((i), (ii), (iii)...)
 */

// =============================================================================
// TYPES
// =============================================================================

export interface ClauseNode {
  id: string;
  originalNumber: string;
  title?: string;
  isIncluded: boolean;
  isConditional?: boolean;
  conditionalOn?: string;
  children?: ClauseNode[];
}

export interface NumberedClause {
  id: string;
  originalNumber: string;
  finalNumber: string;
  title?: string;
  level: number;
  children?: NumberedClause[];
}

export interface ClauseMap {
  [clauseId: string]: string; // Maps clause ID to final number
}

// =============================================================================
// NUMBERING FORMATTERS
// =============================================================================

/**
 * Converts a number to lowercase Roman numerals
 */
export function toRoman(num: number): string {
  const romanNumerals: [number, string][] = [
    [10, 'x'],
    [9, 'ix'],
    [5, 'v'],
    [4, 'iv'],
    [1, 'i'],
  ];

  let result = '';
  let remaining = num;

  for (const [value, numeral] of romanNumerals) {
    while (remaining >= value) {
      result += numeral;
      remaining -= value;
    }
  }

  return result;
}

/**
 * Converts a number to a lowercase letter (a, b, c, ..., z, aa, ab...)
 */
export function toLetter(num: number): string {
  if (num <= 0) return '';
  
  let result = '';
  let n = num;
  
  while (n > 0) {
    n--;
    result = String.fromCharCode(97 + (n % 26)) + result;
    n = Math.floor(n / 26);
  }
  
  return result;
}

/**
 * Formats a number at the given level
 * Level 1: 1, 2, 3
 * Level 2: 1.1, 1.2
 * Level 3: 1.1.1, 1.1.2
 * Level 4: (a), (b), (c)
 * Level 5: (i), (ii), (iii)
 */
export function formatNumber(
  index: number,
  level: number,
  parentNumber: string = ''
): string {
  switch (level) {
    case 1:
      return String(index);
    case 2:
      return `${parentNumber}.${index}`;
    case 3:
      return `${parentNumber}.${index}`;
    case 4:
      return `(${toLetter(index)})`;
    case 5:
      return `(${toRoman(index)})`;
    default:
      return String(index);
  }
}

// =============================================================================
// CLAUSE FILTERING
// =============================================================================

/**
 * Determines if a clause should be included based on conditions
 */
export function shouldIncludeClause(
  clause: ClauseNode,
  conditions: Record<string, boolean>
): boolean {
  if (!clause.isConditional) {
    return true;
  }
  
  if (!clause.conditionalOn) {
    return true;
  }
  
  return conditions[clause.conditionalOn] === true;
}

/**
 * Filters clauses based on active conditions
 */
export function filterClauses(
  clauses: ClauseNode[],
  conditions: Record<string, boolean>
): ClauseNode[] {
  return clauses
    .filter(clause => shouldIncludeClause(clause, conditions))
    .map(clause => ({
      ...clause,
      isIncluded: true,
      children: clause.children
        ? filterClauses(clause.children, conditions)
        : undefined,
    }));
}

// =============================================================================
// MAIN NUMBERING FUNCTIONS
// =============================================================================

/**
 * Numbers a list of clauses at a given level
 */
export function numberClausesAtLevel(
  clauses: ClauseNode[],
  level: number,
  parentNumber: string = ''
): NumberedClause[] {
  const result: NumberedClause[] = [];
  let index = 1;

  for (const clause of clauses) {
    if (!clause.isIncluded) continue;

    const finalNumber = formatNumber(index, level, parentNumber);
    
    const numbered: NumberedClause = {
      id: clause.id,
      originalNumber: clause.originalNumber,
      finalNumber,
      title: clause.title,
      level,
    };

    // Process children recursively
    if (clause.children && clause.children.length > 0) {
      const childLevel = level < 3 ? level + 1 : level + 1;
      numbered.children = numberClausesAtLevel(
        clause.children,
        childLevel,
        level < 3 ? finalNumber : parentNumber
      );
    }

    result.push(numbered);
    index++;
  }

  return result;
}

/**
 * Main function to number all clauses in the document
 */
export function numberAllClauses(
  clauses: ClauseNode[],
  conditions: Record<string, boolean>
): NumberedClause[] {
  // First filter out excluded clauses
  const filteredClauses = filterClauses(clauses, conditions);
  
  // Then number the remaining clauses
  return numberClausesAtLevel(filteredClauses, 1);
}

// =============================================================================
// CLAUSE MAP GENERATION
// =============================================================================

/**
 * Recursively builds a map of clause IDs to final numbers
 */
function buildClauseMapRecursive(
  clauses: NumberedClause[],
  map: ClauseMap
): void {
  for (const clause of clauses) {
    map[clause.id] = clause.finalNumber;
    
    if (clause.children) {
      buildClauseMapRecursive(clause.children, map);
    }
  }
}

/**
 * Creates a map of all clause IDs to their final numbers
 * This is the primary output used by the cross-reference resolver
 */
export function buildClauseMap(numberedClauses: NumberedClause[]): ClauseMap {
  const map: ClauseMap = {};
  buildClauseMapRecursive(numberedClauses, map);
  return map;
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Gets the final number for a clause by its ID
 */
export function getClauseNumber(
  clauseId: string,
  clauseMap: ClauseMap
): string | undefined {
  return clauseMap[clauseId];
}

/**
 * Gets the full reference text for a clause (e.g., "Clause 11")
 */
export function getClauseReference(
  clauseId: string,
  clauseMap: ClauseMap
): string {
  const number = clauseMap[clauseId];
  if (!number) {
    console.warn(`Clause not found: ${clauseId}`);
    return `[MISSING: ${clauseId}]`;
  }
  return `Clause ${number}`;
}

/**
 * Validates that all expected clause IDs exist in the map
 */
export function validateClauseMap(
  expectedIds: string[],
  clauseMap: ClauseMap
): { valid: boolean; missing: string[] } {
  const missing = expectedIds.filter(id => !(id in clauseMap));
  return {
    valid: missing.length === 0,
    missing,
  };
}

// =============================================================================
// SCHEDULE NUMBERING
// =============================================================================

/**
 * Gets the schedule reference (e.g., "Schedule 4")
 */
export function getScheduleReference(scheduleNumber: number): string {
  return `Schedule ${scheduleNumber}`;
}

/**
 * Creates a map of schedule IDs to their numbers
 */
export function buildScheduleMap(
  schedules: { id: string; number: number; isIncluded: boolean }[]
): Record<string, number> {
  const map: Record<string, number> = {};
  let currentNumber = 1;

  for (const schedule of schedules) {
    if (schedule.isIncluded) {
      map[schedule.id] = currentNumber;
      currentNumber++;
    }
  }

  return map;
}
