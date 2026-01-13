/**
 * Input Normalizers for Safety-Critical Validation
 * 
 * All user input MUST be normalized before validation/storage.
 * These functions ensure canonical data representation.
 * 
 * CRITICAL: Apply normalizers on entry, never trust raw input.
 */

// ============================================================
// String Normalizers
// ============================================================

/**
 * Normalizes a string input:
 * - Trims leading/trailing whitespace
 * - Normalizes Unicode to NFC form
 * - Collapses multiple spaces to single space
 * - Removes zero-width characters
 * - Removes control characters (except newlines for textareas)
 */
export function normalizeString(
  value: unknown,
  options: { allowNewlines?: boolean } = {}
): string {
  // Handle non-string input
  if (value === null || value === undefined) {
    return '';
  }
  
  if (typeof value !== 'string') {
    return String(value);
  }

  let result = value;

  // Normalize Unicode to NFC (canonical decomposition)
  result = result.normalize('NFC');

  // Remove zero-width characters (invisible but can cause issues)
  // U+200B: Zero-width space
  // U+200C: Zero-width non-joiner
  // U+200D: Zero-width joiner
  // U+FEFF: Byte order mark / zero-width no-break space
  result = result.replace(/[\u200B-\u200D\uFEFF]/g, '');

  // Remove other invisible/control characters
  // But preserve newlines if allowed (for textareas)
  if (options.allowNewlines) {
    // Remove control chars except \n, \r, \t
    result = result.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
    // Normalize newlines to \n
    result = result.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  } else {
    // Remove all control characters including newlines
    result = result.replace(/[\x00-\x1F\x7F]/g, ' ');
  }

  // Collapse multiple whitespace to single space
  result = result.replace(/\s+/g, ' ');

  // Trim leading/trailing whitespace
  result = result.trim();

  return result;
}

/**
 * Normalizes a company name specifically:
 * - Standard string normalization
 * - Preserves legal suffixes (Ltd, Limited, LLP, etc.)
 * - Capitalizes appropriately
 */
export function normalizeCompanyName(value: unknown): string {
  const normalized = normalizeString(value);
  
  if (!normalized) return '';

  // Standardize common legal suffixes
  const suffixMap: Record<string, string> = {
    'limited': 'Limited',
    'ltd': 'Ltd',
    'ltd.': 'Ltd',
    'llp': 'LLP',
    'plc': 'PLC',
    'inc': 'Inc',
    'inc.': 'Inc',
  };

  // Check for and standardize suffix
  const words = normalized.split(' ');
  const lastWord = words[words.length - 1].toLowerCase();
  
  if (suffixMap[lastWord]) {
    words[words.length - 1] = suffixMap[lastWord];
  }

  return words.join(' ');
}

/**
 * Normalizes an address:
 * - Standard string normalization with newlines allowed
 * - Preserves line breaks for multi-line addresses
 */
export function normalizeAddress(value: unknown): string {
  return normalizeString(value, { allowNewlines: true });
}

/**
 * Normalizes a person's name:
 * - Standard string normalization
 * - No automatic case changes (names can have various cases)
 */
export function normalizePersonName(value: unknown): string {
  return normalizeString(value);
}

// ============================================================
// Number Normalizers
// ============================================================

/**
 * Normalizes a number input:
 * - Handles string inputs with various formats
 * - Removes currency symbols
 * - Handles different locale decimal separators
 * - Returns NaN for invalid input (caller must handle)
 */
export function normalizeNumber(value: unknown): number {
  // Already a valid number
  if (typeof value === 'number') {
    return value;
  }

  // Null/undefined -> NaN (invalid)
  if (value === null || value === undefined) {
    return NaN;
  }

  // Convert to string for processing
  let str = String(value);

  // Remove common currency symbols and codes
  str = str.replace(/[£$€¥₹]/g, '');
  str = str.replace(/\b(GBP|USD|EUR|JPY|INR)\b/gi, '');

  // Remove thousand separators (commas in UK/US format)
  // Note: Be careful with European format where comma is decimal
  // We assume UK format (comma = thousands, period = decimal)
  str = str.replace(/,/g, '');

  // Remove whitespace
  str = str.trim();

  // Parse the number
  const parsed = parseFloat(str);

  return parsed;
}

/**
 * Normalizes a currency amount:
 * - Standard number normalization
 * - Rounds to 2 decimal places (pence)
 * - Returns NaN for invalid input
 */
export function normalizeCurrency(value: unknown): number {
  const num = normalizeNumber(value);
  
  if (isNaN(num) || !isFinite(num)) {
    return NaN;
  }

  // Round to 2 decimal places
  return Math.round(num * 100) / 100;
}

/**
 * Normalizes share count:
 * - Standard number normalization
 * - Must be whole number (no decimals)
 * - Returns NaN for invalid input
 */
export function normalizeShareCount(value: unknown): number {
  const num = normalizeNumber(value);
  
  if (isNaN(num) || !isFinite(num)) {
    return NaN;
  }

  // Round to whole number
  return Math.round(num);
}

/**
 * Normalizes a percentage:
 * - Handles both "50" and "0.5" formats
 * - Returns as decimal (0-1 range) or percentage (0-100)
 */
export function normalizePercentage(
  value: unknown,
  outputFormat: 'decimal' | 'percentage' = 'percentage'
): number {
  let num = normalizeNumber(value);
  
  if (isNaN(num) || !isFinite(num)) {
    return NaN;
  }

  // If input looks like it's already decimal (0-1 range), convert
  // Heuristic: if value is between 0 and 1 exclusive, treat as decimal
  if (num > 0 && num < 1) {
    num = num * 100;
  }

  // Now num is in percentage format (0-100)
  if (outputFormat === 'decimal') {
    return num / 100;
  }

  return num;
}

// ============================================================
// Enum Normalizers
// ============================================================

/**
 * Normalizes an enum/selection value:
 * - Trims whitespace
 * - Validates against allowed values
 * - Returns null if invalid (caller must handle)
 */
export function normalizeEnum<T extends string>(
  value: unknown,
  allowedValues: readonly T[]
): T | null {
  if (value === null || value === undefined) {
    return null;
  }

  const normalized = normalizeString(value);
  
  // Check exact match
  if (allowedValues.includes(normalized as T)) {
    return normalized as T;
  }

  // Check case-insensitive match
  const lowerValue = normalized.toLowerCase();
  const match = allowedValues.find(v => v.toLowerCase() === lowerValue);
  
  if (match) {
    return match;
  }

  return null;
}

// ============================================================
// Date Normalizers
// ============================================================

/**
 * Normalizes a date input to ISO string format:
 * - Handles various input formats
 * - Returns null for invalid dates
 */
export function normalizeDate(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  // Already a Date object
  if (value instanceof Date) {
    if (isNaN(value.getTime())) {
      return null;
    }
    return value.toISOString().split('T')[0];
  }

  // String input
  if (typeof value === 'string') {
    const normalized = normalizeString(value);
    
    if (!normalized) {
      return null;
    }

    // Try parsing as ISO date
    const date = new Date(normalized);
    
    if (isNaN(date.getTime())) {
      return null;
    }

    return date.toISOString().split('T')[0];
  }

  return null;
}

// ============================================================
// Batch Normalizer
// ============================================================

/**
 * Normalizes a full response object based on prompt types
 */
export function normalizeResponses(
  responses: Record<number, unknown>,
  promptTypes: Record<number, 'text' | 'number' | 'dropdown' | 'emoji' | 'date'>
): Record<number, string | number | null> {
  const normalized: Record<number, string | number | null> = {};

  for (const [idStr, value] of Object.entries(responses)) {
    const id = parseInt(idStr, 10);
    const type = promptTypes[id];

    switch (type) {
      case 'text':
        normalized[id] = normalizeString(value);
        break;
      case 'number':
        normalized[id] = normalizeNumber(value);
        break;
      case 'dropdown':
        normalized[id] = normalizeString(value);
        break;
      case 'emoji':
        normalized[id] = normalizeString(value);
        break;
      case 'date':
        normalized[id] = normalizeDate(value);
        break;
      default:
        // Unknown type - apply basic string normalization
        normalized[id] = normalizeString(value);
    }
  }

  return normalized;
}
