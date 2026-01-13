/**
 * SHA Template Configuration
 * 
 * Defines types and configuration for the Shareholder Agreement template.
 * This is the foundation for document generation with docxtemplater.
 * 
 * CRITICAL: This is a legal document. Every word, cross-reference, and
 * clause number must be 100% accurate.
 */

// =============================================================================
// DOCUMENT STRUCTURE TYPES
// =============================================================================

export interface ClauseDefinition {
  id: string;
  number: string;
  title: string;
  content: string;
  subClauses?: SubClauseDefinition[];
  isConditional?: boolean;
  conditionalOn?: string;
  isVariable?: boolean;
  variantKey?: string;
}

export interface SubClauseDefinition {
  id: string;
  number: string;
  content: string;
  items?: ItemDefinition[];
  isConditional?: boolean;
  conditionalOn?: string;
}

export interface ItemDefinition {
  id: string;
  marker: string; // (a), (b), (i), (ii), etc.
  content: string;
  subItems?: ItemDefinition[];
}

export interface ScheduleDefinition {
  id: string;
  number: number;
  title: string;
  type: 'table' | 'content' | 'form';
  columns?: ColumnDefinition[];
  content?: string;
  sections?: ScheduleSectionDefinition[];
}

export interface ColumnDefinition {
  key: string;
  header: string;
  width?: string;
}

export interface ScheduleSectionDefinition {
  id: string;
  title: string;
  items: string[];
}

// =============================================================================
// PLACEHOLDER TYPES
// =============================================================================

export interface PlaceholderDefinition {
  key: string;
  type: 'text' | 'number' | 'currency' | 'date' | 'loop' | 'conditional';
  promptId?: number;
  description: string;
  required: boolean;
}

export interface ConditionalBlock {
  id: string;
  openTag: string;
  closeTag: string;
  condition: string;
  promptId?: number;
}

// =============================================================================
// CROSS-REFERENCE TYPES
// =============================================================================

export interface CrossReference {
  token: string;
  targetClauseId: string;
  format: 'number' | 'full' | 'schedule' | 'definition';
}

// =============================================================================
// TEMPLATE CONFIGURATION
// =============================================================================

export const TEMPLATE_CONFIG = {
  documentType: 'SHA',
  version: '1.0',
  jurisdiction: 'England and Wales',
  currency: 'GBP',
  
  // Document structure counts
  totalClauses: 26,
  totalSchedules: 6,
  
  // Maximum party counts
  maxFounders: 4,
  maxInvestors: 4,
  
  // Formatting
  fonts: {
    body: 'Times New Roman',
    heading: 'Times New Roman',
  },
  sizes: {
    body: 12,
    clauseHeading: 12,
    title: 14,
  },
  
  // Numbering formats
  numbering: {
    mainClause: 'decimal',      // 1, 2, 3...
    subClause: 'decimal.decimal', // 1.1, 1.2...
    letter: 'lowercase',        // (a), (b), (c)...
    roman: 'lowerRoman',        // (i), (ii), (iii)...
  },
} as const;

// =============================================================================
// PLACEHOLDER REGISTRY
// =============================================================================

export const PLACEHOLDERS: PlaceholderDefinition[] = [
  // Company Information
  { key: 'company_name', type: 'text', promptId: 4, description: 'Company name', required: true },
  { key: 'company_number', type: 'text', promptId: 7, description: 'Company registered number', required: true },
  { key: 'company_address', type: 'text', promptId: 8, description: 'Company registered address', required: true },
  
  // Round Information
  { key: 'round_type', type: 'text', promptId: 9, description: 'Funding round type', required: true },
  { key: 'total_round_amount', type: 'currency', promptId: 10, description: 'Total capital being raised', required: true },
  { key: 'additional_capital', type: 'currency', promptId: 11, description: 'Additional capital sought', required: false },
  { key: 'price_per_share', type: 'currency', promptId: 30, description: 'Price per Preferred Share', required: true },
  
  // Founder Details (dynamic via loop)
  { key: 'founder_count', type: 'number', promptId: 12, description: 'Number of founders', required: true },
  { key: 'founders', type: 'loop', description: 'Founder details array', required: true },
  
  // Investor Details (dynamic via loop)
  { key: 'investor_count', type: 'number', promptId: 17, description: 'Number of investors', required: true },
  { key: 'investors', type: 'loop', description: 'Investor details array', required: true },
  
  // Share Information
  { key: 'founder_share_type', type: 'text', promptId: 22, description: 'Type of founder shares', required: true },
  { key: 'investor_share_type', type: 'text', promptId: 29, description: 'Type of investor shares', required: true },
  
  // Governance
  { key: 'total_directors', type: 'number', promptId: 37, description: 'Total board directors', required: true },
  { key: 'founder_director_count', type: 'number', promptId: 38, description: 'Founder directors', required: true },
  { key: 'investor_director_count', type: 'number', promptId: 40, description: 'Investor directors', required: true },
  { key: 'founder_director_names', type: 'text', promptId: 39, description: 'Founder director names', required: true },
  { key: 'investor_director_names', type: 'text', promptId: 41, description: 'Investor director names', required: true },
];

// =============================================================================
// CONDITIONAL BLOCKS REGISTRY
// =============================================================================

export const CONDITIONAL_BLOCKS: ConditionalBlock[] = [
  {
    id: 'has_esop',
    openTag: '{#has_esop}',
    closeTag: '{/has_esop}',
    condition: 'ESOP is included',
    promptId: 35,
  },
  {
    id: 'has_independent_director',
    openTag: '{#has_independent_director}',
    closeTag: '{/has_independent_director}',
    condition: 'Independent director is appointed',
    promptId: 42,
  },
  {
    id: 'has_preferred_shares',
    openTag: '{#has_preferred_shares}',
    closeTag: '{/has_preferred_shares}',
    condition: 'Investors receive Preferred Shares',
    promptId: 29,
  },
  {
    id: 'has_anti_dilution',
    openTag: '{#has_anti_dilution}',
    closeTag: '{/has_anti_dilution}',
    condition: 'Anti-dilution protection included',
    promptId: 34,
  },
  {
    id: 'has_liquidation_preference',
    openTag: '{#has_liquidation_preference}',
    closeTag: '{/has_liquidation_preference}',
    condition: 'Liquidation preference included',
    promptId: 33,
  },
  {
    id: 'founder_2_exists',
    openTag: '{#founder_2_exists}',
    closeTag: '{/founder_2_exists}',
    condition: 'Second founder exists',
    promptId: 12,
  },
  {
    id: 'founder_3_exists',
    openTag: '{#founder_3_exists}',
    closeTag: '{/founder_3_exists}',
    condition: 'Third founder exists',
    promptId: 12,
  },
  {
    id: 'founder_4_exists',
    openTag: '{#founder_4_exists}',
    closeTag: '{/founder_4_exists}',
    condition: 'Fourth founder exists',
    promptId: 12,
  },
  {
    id: 'investor_2_exists',
    openTag: '{#investor_2_exists}',
    closeTag: '{/investor_2_exists}',
    condition: 'Second investor exists',
    promptId: 17,
  },
  {
    id: 'investor_3_exists',
    openTag: '{#investor_3_exists}',
    closeTag: '{/investor_3_exists}',
    condition: 'Third investor exists',
    promptId: 17,
  },
  {
    id: 'investor_4_exists',
    openTag: '{#investor_4_exists}',
    closeTag: '{/investor_4_exists}',
    condition: 'Fourth investor exists',
    promptId: 17,
  },
];

// =============================================================================
// VARIABLE CLAUSE REGISTRY
// =============================================================================

export const VARIABLE_CLAUSES = [
  { clauseId: 'liquidation_preference', promptId: 33, affectedClauses: ['12.1', '12.2', '12.3', '12.4'] },
  { clauseId: 'anti_dilution', promptId: 34, affectedClauses: ['13.1', '13.2', '13.3'] },
  { clauseId: 'esop_percentage', promptId: 36, affectedClauses: ['7'] },
  { clauseId: 'board_meeting_frequency', promptId: 43, affectedClauses: ['4.2'] },
  { clauseId: 'investor_approval_rights', promptId: 44, affectedClauses: ['4.2'] },
  { clauseId: 'information_rights', promptId: 45, affectedClauses: ['4.3'] },
  { clauseId: 'reserved_matters', promptId: 46, affectedClauses: ['5'] },
  { clauseId: 'vc_amendments', promptId: 47, affectedClauses: ['18.1'] },
] as const;

// =============================================================================
// EXPORT ALL
// =============================================================================

export type TemplateConfig = typeof TEMPLATE_CONFIG;
export type VariableClauseId = typeof VARIABLE_CLAUSES[number]['clauseId'];
