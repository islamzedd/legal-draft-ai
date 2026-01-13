/**
 * Utility functions for LegalDraftAI
 * 
 * Contains helper functions used across the application.
 */

import { Stance, Perspective, ClauseVariants } from '@/types';

// ============================================================
// Class Name Utilities (for Tailwind)
// ============================================================

/**
 * Combines class names, filtering out falsy values
 * Useful for conditional class application
 */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

// ============================================================
// Stance Resolution Utilities
// ============================================================

/**
 * Resolves the effective stance based on perspective
 * When perspective is 'investor' and clause is invertible,
 * aggressive ↔ friendly are swapped
 */
export function resolveStanceForPerspective(
  baseStance: Stance,
  perspective: Perspective,
  isInvertible: boolean
): Stance {
  if (perspective === 'investor' && isInvertible) {
    if (baseStance === 'aggressive') return 'friendly';
    if (baseStance === 'friendly') return 'aggressive';
  }
  return baseStance;
}

/**
 * Gets the appropriate clause variant text based on stance and perspective
 */
export function getClauseVariantText(
  variants: ClauseVariants,
  globalStance: Stance,
  perspective: Perspective,
  isInvertible: boolean,
  override?: Stance
): string {
  const effectiveStance = override || globalStance;
  const resolvedStance = resolveStanceForPerspective(
    effectiveStance,
    perspective,
    isInvertible
  );
  return variants[resolvedStance];
}

// ============================================================
// Formatting Utilities
// ============================================================

/**
 * Formats a number as GBP currency
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats a number with commas
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-GB').format(num);
}

/**
 * Formats a date in UK format (DD/MM/YYYY)
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Formats a date in long format (e.g., "13th January 2026")
 */
export function formatDateLong(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = d.getDate();
  const suffix = getOrdinalSuffix(day);
  const month = d.toLocaleDateString('en-GB', { month: 'long' });
  const year = d.getFullYear();
  return `${day}${suffix} ${month} ${year}`;
}

/**
 * Gets ordinal suffix for a number (st, nd, rd, th)
 */
function getOrdinalSuffix(num: number): string {
  const j = num % 10;
  const k = num % 100;
  if (j === 1 && k !== 11) return 'st';
  if (j === 2 && k !== 12) return 'nd';
  if (j === 3 && k !== 13) return 'rd';
  return 'th';
}

// ============================================================
// Document Naming Utilities
// ============================================================

/**
 * Generates document filename according to naming convention:
 * "Shareholder Agreement - [Company] - [Party] draft - [Round] - [Date]"
 */
export function generateDocumentName(
  companyName: string,
  perspective: Perspective,
  fundingRound: string,
  date: Date = new Date()
): string {
  const partyLabel = perspective === 'founder' ? 'Company' : 'Investor';
  const dateStr = formatDate(date).replace(/\//g, '-');
  return `Shareholder Agreement - ${companyName} - ${partyLabel} draft - ${fundingRound} - ${dateStr}`;
}

// ============================================================
// Validation Utilities
// ============================================================

/**
 * Checks if a value is empty (null, undefined, empty string, or empty array)
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/**
 * Validates UK company registration number format
 */
export function isValidCompanyNumber(number: string): boolean {
  // UK company numbers are 8 digits, may start with letters
  const pattern = /^[A-Z]{0,2}\d{6,8}$/i;
  return pattern.test(number.replace(/\s/g, ''));
}

/**
 * Validates email format
 */
export function isValidEmail(email: string): boolean {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email);
}

// ============================================================
// ID Generation
// ============================================================

/**
 * Generates a unique session ID
 */
export function generateSessionId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 9);
  return `${timestamp}-${randomPart}`;
}

// ============================================================
// Share Calculations
// ============================================================

/**
 * Calculates number of shares from investment amount and share price
 */
export function calculateShares(
  investmentAmount: number,
  sharePrice: number
): number {
  if (sharePrice <= 0) return 0;
  return Math.floor(investmentAmount / sharePrice);
}

/**
 * Calculates percentage ownership
 */
export function calculatePercentage(
  shares: number,
  totalShares: number
): number {
  if (totalShares <= 0) return 0;
  return (shares / totalShares) * 100;
}

// ============================================================
// Debounce Utility
// ============================================================

/**
 * Debounces a function call
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
