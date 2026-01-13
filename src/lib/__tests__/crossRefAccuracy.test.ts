/**
 * Cross-Reference Accuracy Tests
 * 
 * CRITICAL: Cross-references must be 100% accurate.
 * A single incorrect cross-reference can make a clause unenforceable.
 */

import {
  extractTokens,
  resolveToken,
  resolveAllReferences,
  validateReferences,
  countReferences,
  SHA_CLAUSE_IDS,
  SHA_SCHEDULE_IDS,
  ReferenceToken,
} from '../crossRefResolver';
import type { ClauseMap } from '../clauseNumbering';

// =============================================================================
// TEST DATA
// =============================================================================

const sampleClauseMap: ClauseMap = {
  clause_1: '1',
  clause_2: '2',
  clause_2_1: '2.1',
  clause_2_2: '2.2',
  clause_2_3: '2.3',
  clause_3: '3',
  clause_3_1: '3.1',
  clause_3_2: '3.2',
  clause_3_3: '3.3',
  clause_4: '4',
  clause_5: '5',
  clause_6: '6',
  clause_7: '7',
  clause_8: '8',
  clause_9: '9',
  clause_10: '10',
  clause_11: '11',
  clause_11_1: '11.1',
  clause_11_2: '11.2',
  clause_12: '12',
  clause_12_1: '12.1',
  clause_13: '13',
  clause_14: '14',
  clause_14_3: '14.3',
  clause_15: '15',
  clause_15_1: '15.1',
  clause_15_2: '15.2',
  clause_16: '16',
  clause_17: '17',
  clause_18: '18',
  clause_18_1: '18.1',
  clause_19: '19',
  clause_20: '20',
  clause_21: '21',
  clause_22: '22',
  clause_23: '23',
  clause_24: '24',
  clause_25: '25',
  clause_26: '26',
};

const sampleScheduleMap: Record<string, number> = {
  schedule_1: 1,
  schedule_2: 2,
  schedule_3: 3,
  schedule_4: 4,
  schedule_5: 5,
  schedule_6: 6,
};

// =============================================================================
// TOKEN EXTRACTION TESTS
// =============================================================================

describe('Token Extraction', () => {
  test('extracts single clause reference', () => {
    const content = 'See {ref:clause_11} for details.';
    const tokens = extractTokens(content);
    
    expect(tokens).toHaveLength(1);
    expect(tokens[0].target).toBe('clause_11');
    expect(tokens[0].type).toBe('ref');
    expect(tokens[0].targetType).toBe('clause');
  });

  test('extracts full clause reference', () => {
    const content = 'As set out in {refFull:clause_12}.';
    const tokens = extractTokens(content);
    
    expect(tokens).toHaveLength(1);
    expect(tokens[0].type).toBe('refFull');
    expect(tokens[0].target).toBe('clause_12');
  });

  test('extracts sub-clause references', () => {
    const content = 'Pursuant to {ref:clause_11_2}.';
    const tokens = extractTokens(content);
    
    expect(tokens).toHaveLength(1);
    expect(tokens[0].target).toBe('clause_11_2');
  });

  test('extracts schedule references', () => {
    const content = 'See {ref:schedule_3} for warranties.';
    const tokens = extractTokens(content);
    
    expect(tokens).toHaveLength(1);
    expect(tokens[0].target).toBe('schedule_3');
    expect(tokens[0].targetType).toBe('schedule');
  });

  test('extracts multiple references', () => {
    const content = 'Per {ref:clause_5} and {ref:clause_7}, as modified by {ref:schedule_1}.';
    const tokens = extractTokens(content);
    
    expect(tokens).toHaveLength(3);
    expect(tokens.map(t => t.target)).toEqual(['clause_5', 'clause_7', 'schedule_1']);
  });

  test('handles content with no references', () => {
    const content = 'This paragraph has no cross-references.';
    const tokens = extractTokens(content);
    
    expect(tokens).toHaveLength(0);
  });
});

// =============================================================================
// TOKEN RESOLUTION TESTS
// =============================================================================

describe('Token Resolution', () => {
  test('resolves clause to number', () => {
    const token: ReferenceToken = {
      fullMatch: '{ref:clause_11}',
      type: 'ref',
      target: 'clause_11',
      targetType: 'clause',
    };
    
    const result = resolveToken(token, sampleClauseMap, sampleScheduleMap);
    
    expect(result.success).toBe(true);
    expect(result.resolvedValue).toBe('11');
  });

  test('resolves clause with full format', () => {
    const token: ReferenceToken = {
      fullMatch: '{refFull:clause_12}',
      type: 'refFull',
      target: 'clause_12',
      targetType: 'clause',
    };
    
    const result = resolveToken(token, sampleClauseMap, sampleScheduleMap);
    
    expect(result.success).toBe(true);
    expect(result.resolvedValue).toBe('Clause 12');
  });

  test('resolves sub-clause correctly', () => {
    const token: ReferenceToken = {
      fullMatch: '{ref:clause_11_2}',
      type: 'ref',
      target: 'clause_11_2',
      targetType: 'clause',
    };
    
    const result = resolveToken(token, sampleClauseMap, sampleScheduleMap);
    
    expect(result.success).toBe(true);
    expect(result.resolvedValue).toBe('11.2');
  });

  test('resolves schedule reference', () => {
    const token: ReferenceToken = {
      fullMatch: '{ref:schedule_3}',
      type: 'ref',
      target: 'schedule_3',
      targetType: 'schedule',
    };
    
    const result = resolveToken(token, sampleClauseMap, sampleScheduleMap);
    
    expect(result.success).toBe(true);
    expect(result.resolvedValue).toBe('3');
  });

  test('reports error for missing clause', () => {
    const token: ReferenceToken = {
      fullMatch: '{ref:clause_99}',
      type: 'ref',
      target: 'clause_99',
      targetType: 'clause',
    };
    
    const result = resolveToken(token, sampleClauseMap, sampleScheduleMap);
    
    expect(result.success).toBe(false);
    expect(result.error).toContain('not found');
  });
});

// =============================================================================
// FULL RESOLUTION TESTS
// =============================================================================

describe('Full Reference Resolution', () => {
  test('resolves all references in content', () => {
    const content = 'Subject to {ref:clause_5} and the provisions of {refFull:clause_11}, see {ref:schedule_2}.';
    const result = resolveAllReferences(content, sampleClauseMap, sampleScheduleMap);
    
    expect(result.success).toBe(true);
    expect(result.content).toBe('Subject to 5 and the provisions of Clause 11, see 2.');
    expect(result.references).toHaveLength(3);
    expect(result.errors).toHaveLength(0);
  });

  test('preserves content without references', () => {
    const content = 'This is plain text without any references.';
    const result = resolveAllReferences(content, sampleClauseMap, sampleScheduleMap);
    
    expect(result.success).toBe(true);
    expect(result.content).toBe(content);
    expect(result.references).toHaveLength(0);
  });

  test('reports all errors for missing references', () => {
    const content = 'See {ref:clause_99} and {ref:schedule_99}.';
    const result = resolveAllReferences(content, sampleClauseMap, sampleScheduleMap);
    
    expect(result.success).toBe(false);
    expect(result.errors).toHaveLength(2);
  });
});

// =============================================================================
// VALIDATION TESTS
// =============================================================================

describe('Reference Validation', () => {
  test('validates all references exist', () => {
    const content = 'See {ref:clause_5} and {ref:schedule_3}.';
    const invalid = validateReferences(content, sampleClauseMap, sampleScheduleMap);
    
    expect(invalid).toHaveLength(0);
  });

  test('identifies missing clause references', () => {
    const content = 'See {ref:clause_999}.';
    const invalid = validateReferences(content, sampleClauseMap, sampleScheduleMap);
    
    expect(invalid).toHaveLength(1);
    expect(invalid[0]).toContain('clause_999');
  });

  test('identifies missing schedule references', () => {
    const content = 'See {ref:schedule_99}.';
    const invalid = validateReferences(content, sampleClauseMap, sampleScheduleMap);
    
    expect(invalid).toHaveLength(1);
    expect(invalid[0]).toContain('schedule_99');
  });

  test('counts references correctly', () => {
    const content = 'See {ref:clause_1}, {ref:clause_2}, {ref:clause_3}.';
    const count = countReferences(content);
    
    expect(count).toBe(3);
  });
});

// =============================================================================
// REGISTRY VALIDATION TESTS
// =============================================================================

describe('Clause Registry', () => {
  test('contains all main clauses (1-26)', () => {
    for (let i = 1; i <= 26; i++) {
      expect(SHA_CLAUSE_IDS).toContain(`clause_${i}`);
    }
  });

  test('contains all schedules (1-6)', () => {
    for (let i = 1; i <= 6; i++) {
      expect(SHA_SCHEDULE_IDS).toContain(`schedule_${i}`);
    }
  });

  test('contains critical sub-clauses', () => {
    // Key sub-clauses that must exist
    const critical = [
      'clause_2_3',  // Preferred share rights
      'clause_3_3',  // Warranty limitations
      'clause_11_1', // Drag along
      'clause_12_1', // Liquidation preference
      'clause_14_3', // Confidentiality survival
    ];
    
    for (const clause of critical) {
      expect(SHA_CLAUSE_IDS).toContain(clause);
    }
  });
});

// =============================================================================
// EDGE CASE TESTS
// =============================================================================

describe('Edge Cases', () => {
  test('handles adjacent references', () => {
    const content = '{ref:clause_1}{ref:clause_2}';
    const tokens = extractTokens(content);
    
    expect(tokens).toHaveLength(2);
  });

  test('handles references with surrounding punctuation', () => {
    const content = '({ref:clause_5}), {ref:clause_6}; and {ref:clause_7}.';
    const tokens = extractTokens(content);
    
    expect(tokens).toHaveLength(3);
  });

  test('handles multi-line content', () => {
    const content = `Line 1: {ref:clause_1}
Line 2: {ref:clause_2}
Line 3: {ref:clause_3}`;
    const tokens = extractTokens(content);
    
    expect(tokens).toHaveLength(3);
  });
});
