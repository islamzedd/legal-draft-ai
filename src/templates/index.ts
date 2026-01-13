/**
 * SHA Template Index
 * 
 * Central export for all SHA template components.
 * This module provides access to the complete template structure
 * for the Shareholder Agreement document.
 * 
 * Document Structure:
 * - Front Matter (title, parties)
 * - Clause 1: Definitions and Interpretation
 * - Clauses 2-26: Main body
 * - Schedules 1-6
 * - Signature Blocks
 */

// =============================================================================
// CONFIGURATION EXPORTS
// =============================================================================

export {
  TEMPLATE_CONFIG,
  PLACEHOLDERS,
  CONDITIONAL_BLOCKS,
  VARIABLE_CLAUSES,
  type ClauseDefinition,
  type SubClauseDefinition,
  type ItemDefinition,
  type ScheduleDefinition,
  type PlaceholderDefinition,
  type ConditionalBlock,
  type CrossReference,
  type TemplateConfig,
  type VariableClauseId,
} from './sha-template-config';

// =============================================================================
// TEMPLATE DATA IMPORTS
// =============================================================================

// Note: JSON imports would typically be done at runtime
// These paths are for reference

export const TEMPLATE_FILES = {
  frontMatter: './sha-front-matter.json',
  definitions: './sha-definitions.json',
  clauses: {
    part1: './sha-clauses-part1.json', // Clauses 2-5
    part2: './sha-clauses-part2.json', // Clauses 6-9
    part3: './sha-clauses-part3.json', // Clauses 10-15
    part4: './sha-clauses-part4.json', // Clauses 16-20
    part5: './sha-clauses-part5.json', // Clauses 21-26
  },
  schedules: {
    part1: './sha-schedules-part1.json', // Schedules 1-3
    part2: './sha-schedules-part2.json', // Schedules 4-6
  },
  signatures: './sha-signatures.json',
} as const;

// =============================================================================
// DOCUMENT STRUCTURE CONSTANTS
// =============================================================================

export const DOCUMENT_STRUCTURE = {
  title: "SHAREHOLDERS' AGREEMENT",
  totalClauses: 26,
  totalSchedules: 6,
  
  clauseOrder: [
    { number: 1, title: 'DEFINITIONS AND INTERPRETATION' },
    { number: 2, title: 'SUBSCRIPTION AND ISSUE OF SHARES' },
    { number: 3, title: 'WARRANTIES' },
    { number: 4, title: 'GOVERNANCE AND BOARD' },
    { number: 5, title: 'RESERVED MATTERS' },
    { number: 6, title: 'FOUNDER VESTING AND LEAVERS' },
    { number: 7, title: 'ESOP', conditional: 'has_esop' },
    { number: 8, title: 'TRANSFER OF SHARES' },
    { number: 9, title: 'PRE-EMPTION ON NEW ISSUES OF SHARES' },
    { number: 10, title: 'TAG-ALONG RIGHTS' },
    { number: 11, title: 'DRAG-ALONG RIGHTS' },
    { number: 12, title: 'LIQUIDATION PREFERENCE', conditional: 'has_liquidation_preference' },
    { number: 13, title: 'ANTI-DILUTION PROTECTION', conditional: 'has_anti_dilution' },
    { number: 14, title: 'CONFIDENTIALITY' },
    { number: 15, title: 'NON-COMPETE AND NON-SOLICITATION' },
    { number: 16, title: 'DISPUTE RESOLUTION' },
    { number: 17, title: 'SEVERABILITY', sectionHeader: 'GENERAL PROVISIONS' },
    { number: 18, title: 'VARIATIONS AND AMENDMENTS' },
    { number: 19, title: 'ASSIGNMENT' },
    { number: 20, title: 'ENTIRE AGREEMENT' },
    { number: 21, title: 'NO PARTNERSHIP OR AGENCY' },
    { number: 22, title: 'NOTICES' },
    { number: 23, title: 'WAIVER' },
    { number: 24, title: 'COUNTERPARTS' },
    { number: 25, title: 'COSTS' },
    { number: 26, title: 'GOVERNING LAW & JURISDICTION' },
  ],
  
  scheduleOrder: [
    { number: 1, title: 'FOUNDERS', type: 'table' },
    { number: 2, title: 'INVESTORS', type: 'table' },
    { number: 3, title: 'WARRANTIES', type: 'content' },
    { number: 4, title: 'ANTI-DILUTION FORMULA', type: 'content', conditional: 'has_anti_dilution' },
    { number: 5, title: 'DEED OF ADHERENCE', type: 'form' },
    { number: 6, title: 'COMPLETION STEPS', type: 'content' },
  ],
} as const;

// =============================================================================
// VARIABLE CLAUSE CONFIGURATIONS
// =============================================================================

export const VARIABLE_CLAUSE_CONFIG = {
  liquidation_preference: {
    id: 'liquidation_preference',
    promptId: 33,
    clauseNumbers: ['12.1', '12.2', '12.3', '12.4'],
    options: {
      founderDraft: {
        aggressive: { label: 'No preference', multiplier: 0 },
        balanced: { label: '1x', multiplier: 1 },
        friendly: { label: '1.5x', multiplier: 1.5 },
      },
      investorDraft: {
        aggressive: { label: '2x', multiplier: 2 },
        balanced: { label: '1.5x', multiplier: 1.5 },
        friendly: { label: '1x', multiplier: 1 },
      },
    },
  },
  
  anti_dilution: {
    id: 'anti_dilution',
    promptId: 34,
    clauseNumbers: ['13.1', '13.2', '13.3'],
    options: {
      founderDraft: {
        aggressive: { label: 'No anti-dilution', type: 'none' },
        balanced: { label: 'Weighted average (broad-based)', type: 'weighted_average' },
        friendly: { label: 'Full ratchet', type: 'full_ratchet' },
      },
      investorDraft: {
        aggressive: { label: 'Full ratchet', type: 'full_ratchet' },
        balanced: { label: 'Weighted average (broad-based)', type: 'weighted_average' },
        friendly: { label: 'No anti-dilution', type: 'none' },
      },
    },
  },
  
  esop_percentage: {
    id: 'esop_percentage',
    promptId: 36,
    clauseNumbers: ['7'],
    options: {
      founderDraft: {
        aggressive: { label: '15%', percentage: 15 },
        balanced: { label: '10%', percentage: 10 },
        friendly: { label: '7.5%', percentage: 7.5 },
      },
      investorDraft: {
        aggressive: { label: '7.5%', percentage: 7.5 },
        balanced: { label: '10%', percentage: 10 },
        friendly: { label: '15%', percentage: 15 },
      },
    },
  },
  
  board_meeting_frequency: {
    id: 'board_meeting_frequency',
    promptId: 43,
    clauseNumbers: ['4.2'],
    invertForInvestor: false,
    options: {
      aggressive: { label: 'Twice per annum', frequency: 2 },
      balanced: { label: 'Three per annum', frequency: 3 },
      friendly: { label: 'Four per annum', frequency: 4 },
    },
  },
  
  information_rights: {
    id: 'information_rights',
    promptId: 45,
    clauseNumbers: ['4.3'],
    options: {
      founderDraft: {
        aggressive: { label: 'No specific rights', level: 'minimal' },
        balanced: { label: 'Standard (a, b, c)', level: 'standard' },
        friendly: { label: 'Extended (with 120 day language)', level: 'extended' },
      },
      investorDraft: {
        aggressive: { label: 'Extended (with 120 day language)', level: 'extended' },
        balanced: { label: 'Standard (a, b, c)', level: 'standard' },
        friendly: { label: 'No specific rights', level: 'minimal' },
      },
    },
  },
  
  reserved_matters: {
    id: 'reserved_matters',
    promptId: 46,
    clauseNumbers: ['5'],
    options: {
      founderDraft: {
        aggressive: { label: 'No reserved matters', level: 'none' },
        balanced: { label: 'Standard reserved matters', level: 'standard' },
        friendly: { label: 'Extensive reserved matters', level: 'extensive' },
      },
      investorDraft: {
        aggressive: { label: 'Extensive reserved matters', level: 'extensive' },
        balanced: { label: 'Standard reserved matters', level: 'standard' },
        friendly: { label: 'No reserved matters', level: 'none' },
      },
    },
  },
  
  vc_amendments: {
    id: 'vc_amendments',
    promptId: 47,
    clauseNumbers: ['18.1'],
    options: {
      founderDraft: {
        aggressive: { label: 'Yes - included', included: true },
        balanced: { label: 'Yes - included', included: true },
        friendly: { label: 'No - excluded', included: false },
      },
      investorDraft: {
        aggressive: { label: 'No - excluded', included: false },
        balanced: { label: 'Yes - included', included: true },
        friendly: { label: 'Yes - included', included: true },
      },
    },
  },
} as const;

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type ClauseNumber = typeof DOCUMENT_STRUCTURE.clauseOrder[number]['number'];
export type ScheduleNumber = typeof DOCUMENT_STRUCTURE.scheduleOrder[number]['number'];
export type VariableClauseConfig = typeof VARIABLE_CLAUSE_CONFIG;
