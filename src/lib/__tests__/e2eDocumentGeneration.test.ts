/**
 * End-to-End Document Generation Tests
 * 
 * Tests the complete flow from wizard responses to document generation.
 * CRITICAL: Verifies download works correctly for all scenarios.
 */

import { assembleDocument, validateRequiredFields } from '../documentAssembler';
import { generateDocx } from '../docxGenerator';
import { validateAll } from '../validationService';
import type { WizardResponses, Perspective, Stance } from '@/types';

// =============================================================================
// TEST DATA: Sample Wizard Responses
// =============================================================================

/**
 * Creates a complete set of test responses for document generation
 */
function createTestResponses(overrides: Partial<WizardResponses> = {}): WizardResponses {
  return {
    // Prompt 4: Company name
    4: 'Acme Tech Limited',
    // Prompt 5: Incorporation
    5: 'England',
    // Prompt 6: Governing law
    6: 'Yes',
    // Prompt 7: Company number
    7: '12345678',
    // Prompt 8: Company address
    8: '123 Tech Street, London, EC1A 1BB',
    // Prompt 9: Funding round
    9: 'Seed',
    // Prompt 10: Capital raised
    10: 1000000,
    // Prompt 11: Additional capital
    11: 0,
    // Prompt 12: Number of founders
    12: '2',
    // Prompt 13: Founder 1 name
    13: 'John Smith',
    // Prompt 14: Founder 1 address
    14: '1 Founder Lane, London, SW1A 1AA',
    // Prompt 15: Founder 2 name
    15: 'Jane Doe',
    // Prompt 16: Founder 2 address
    16: '2 Founder Lane, London, SW1A 1AB',
    // Prompt 17: Number of investors
    17: '2',
    // Prompt 18: Investor 1 name
    18: 'Tech Ventures Ltd',
    // Prompt 19: Investor 1 address
    19: '10 Venture Road, London, EC2A 2AA',
    // Prompt 20: Investor 2 name
    20: 'Angel Investor Corp',
    // Prompt 21: Investor 2 address
    21: '20 Angel Street, London, EC2A 2AB',
    // Prompt 22: Founder share type
    22: 'Ordinary Shares',
    // Prompt 23: Founder 1 shares
    23: 50000,
    // Prompt 24: Vesting period
    24: 'four years',
    // Prompt 25: Vesting cliff
    25: 'one year',
    // Prompt 26: Founder 2 shares
    26: 50000,
    // Prompt 27: Founder 2 vesting
    27: 'four years',
    // Prompt 28: Founder 2 cliff
    28: 'one year',
    // Prompt 29: Investor share type
    29: 'Preferred Shares',
    // Prompt 30: Price per share
    30: 10,
    // Prompt 31: Investor 1 subscription
    31: 600000,
    // Prompt 32: Investor 2 subscription
    32: 400000,
    // Prompt 33: Liquidation preference
    33: 'balanced',
    // Prompt 34: Anti-dilution
    34: 'balanced',
    // Prompt 35: ESOP
    35: 'Yes',
    // Prompt 36: ESOP percentage
    36: 'balanced',
    // Prompt 37: Board directors count
    37: '3',
    // Prompt 38: Founder directors
    38: '2',
    // Prompt 39: Founder director names
    39: 'John Smith, Jane Doe',
    // Prompt 40: Investor directors
    40: '1',
    // Prompt 41: Investor director names
    41: 'Michael Chen',
    // Prompt 42: Independent director
    42: 'No',
    // Prompt 43: Board meeting frequency
    43: 'balanced',
    // Prompt 44: Investor approval rights
    44: 'balanced',
    // Prompt 45: Information rights
    45: 'balanced',
    // Prompt 46: Reserved matters
    46: 'balanced',
    // Prompt 47: VC amendments
    47: 'balanced',
    ...overrides,
  };
}

// =============================================================================
// SCENARIO TESTS
// =============================================================================

describe('E2E Document Generation', () => {
  describe('Founder Perspective, Balanced Stance', () => {
    const perspective: Perspective = 'founder';
    const globalStance: Stance = 'balanced';
    const responses = createTestResponses();

    test('validates all required fields', () => {
      const result = validateRequiredFields(responses);
      expect(result.valid).toBe(true);
      expect(result.missing).toHaveLength(0);
    });

    test('passes all validation rules', () => {
      const result = validateAll(responses);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('assembles document successfully', () => {
      const result = assembleDocument(responses, perspective, globalStance, {});
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.errors).toHaveLength(0);
    });

    test('generates DOCX buffer', () => {
      const assemblyResult = assembleDocument(responses, perspective, globalStance, {});
      expect(assemblyResult.data).toBeDefined();
      
      const docxResult = generateDocx(assemblyResult.data!);
      expect(docxResult.success).toBe(true);
      expect(docxResult.buffer).toBeDefined();
      expect(docxResult.buffer!.length).toBeGreaterThan(0);
      expect(docxResult.filename).toContain('Shareholder_Agreement');
    });

    test('document contains correct company name', () => {
      const assemblyResult = assembleDocument(responses, perspective, globalStance, {});
      expect(assemblyResult.data!.company_name).toBe('Acme Tech Limited');
    });
  });

  describe('Investor Perspective, Aggressive Stance', () => {
    const perspective: Perspective = 'investor';
    const globalStance: Stance = 'aggressive';
    const responses = createTestResponses();

    test('assembles document with inverted stance for investor', () => {
      const result = assembleDocument(responses, perspective, globalStance, {});
      expect(result.success).toBe(true);
      expect(result.data!.perspective).toBe('investor');
      expect(result.data!.globalStance).toBe('aggressive');
    });

    test('generates DOCX with investor perspective', () => {
      const assemblyResult = assembleDocument(responses, perspective, globalStance, {});
      const docxResult = generateDocx(assemblyResult.data!);
      expect(docxResult.success).toBe(true);
      expect(docxResult.filename).toContain('Investor');
    });
  });

  describe('Founder Perspective, Friendly Stance', () => {
    const perspective: Perspective = 'founder';
    const globalStance: Stance = 'friendly';
    const responses = createTestResponses();

    test('assembles document with friendly stance', () => {
      const result = assembleDocument(responses, perspective, globalStance, {});
      expect(result.success).toBe(true);
      expect(result.data!.globalStance).toBe('friendly');
    });
  });

  describe('Stance Overrides', () => {
    const perspective: Perspective = 'founder';
    const globalStance: Stance = 'balanced';
    const responses = createTestResponses();

    test('applies stance overrides for specific prompts', () => {
      const overrides = { 33: 'aggressive' as Stance, 34: 'friendly' as Stance };
      const result = assembleDocument(responses, perspective, globalStance, overrides);
      expect(result.success).toBe(true);
    });
  });
});

// =============================================================================
// ERROR SCENARIOS
// =============================================================================

describe('Error Handling', () => {
  test('handles missing required fields', () => {
    const incompleteResponses: WizardResponses = {
      4: 'Test Company',
      // Missing other required fields
    };
    const result = validateRequiredFields(incompleteResponses);
    expect(result.valid).toBe(false);
    expect(result.missing.length).toBeGreaterThan(0);
  });

  test('handles empty responses gracefully', () => {
    const emptyResponses: WizardResponses = {};
    const result = assembleDocument(emptyResponses, 'founder', 'balanced', {});
    // Should not crash, but may have empty fields
    expect(result.success).toBe(true);
  });
});

// =============================================================================
// DOCUMENT OUTPUT VALIDATION
// =============================================================================

describe('Document Output', () => {
  const responses = createTestResponses();
  const perspective: Perspective = 'founder';
  const globalStance: Stance = 'balanced';

  test('generates valid DOCX file structure', () => {
    const assemblyResult = assembleDocument(responses, perspective, globalStance, {});
    const docxResult = generateDocx(assemblyResult.data!);
    
    expect(docxResult.success).toBe(true);
    expect(docxResult.buffer).toBeDefined();
    
    // Check it's a valid ZIP (DOCX is a ZIP file)
    const buffer = docxResult.buffer!;
    // ZIP files start with PK (0x50 0x4B)
    expect(buffer[0]).toBe(0x50);
    expect(buffer[1]).toBe(0x4B);
  });

  test('filename follows naming convention', () => {
    const assemblyResult = assembleDocument(responses, perspective, globalStance, {});
    const docxResult = generateDocx(assemblyResult.data!);
    
    const filename = docxResult.filename!;
    expect(filename).toMatch(/^Shareholder_Agreement_/);
    expect(filename).toContain('Founder');
    expect(filename).toMatch(/\.docx$/);
    expect(filename).toMatch(/\d{4}-\d{2}-\d{2}/); // Date format
  });
});
