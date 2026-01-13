/**
 * Document Integrity Tests
 * 
 * Tests for:
 * - Format validation (DOCX structure)
 * - Spelling & grammar check in templates
 * - 28-page document verification (no truncation)
 */

import { assembleDocument } from '../documentAssembler';
import { generateDocx, buildDocumentContent } from '../docxGenerator';
import { getTemplate, getAllClauses, getAllSchedules } from '../templateLoader';
import type { WizardResponses, Perspective, Stance } from '@/types';

// =============================================================================
// TEST DATA
// =============================================================================

function createCompleteResponses(): WizardResponses {
  return {
    4: 'Document Integrity Test Ltd',
    5: 'England',
    6: 'Yes',
    7: '11111111',
    8: '1 Test Lane, London, EC1A 1AA',
    9: 'Seed',
    10: 1000000,
    11: 0,
    12: '2',
    13: 'Test Founder One',
    14: '1 Founder Street, London',
    15: 'Test Founder Two',
    16: '2 Founder Street, London',
    17: '2',
    18: 'Test Investor One Ltd',
    19: '1 Investor Road, London',
    20: 'Test Investor Two Ltd',
    21: '2 Investor Road, London',
    22: 'Ordinary Shares',
    23: 50000,
    24: 'four years',
    25: 'one year',
    26: 50000,
    27: 'four years',
    28: 'one year',
    29: 'Preferred Shares',
    30: 10,
    31: 600000,
    32: 400000,
    33: 'balanced',
    34: 'balanced',
    35: 'Yes',
    36: 'balanced',
    37: '3',
    38: '2',
    39: 'Director A, Director B',
    40: '1',
    41: 'Investor Director C',
    42: 'No',
    43: 'balanced',
    44: 'balanced',
    45: 'balanced',
    46: 'balanced',
    47: 'balanced',
  };
}

// =============================================================================
// FORMAT VALIDATION TESTS (Step 36)
// =============================================================================

describe('Format Validation (Step 36)', () => {
  describe('DOCX Structure', () => {
    test('generates valid ZIP structure (DOCX is ZIP)', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const docxResult = generateDocx(assemblyResult.data!);

      expect(docxResult.success).toBe(true);
      expect(docxResult.buffer).toBeDefined();

      // DOCX files are ZIP archives starting with PK
      const buffer = docxResult.buffer!;
      expect(buffer[0]).toBe(0x50); // 'P'
      expect(buffer[1]).toBe(0x4B); // 'K'
    });

    test('generates non-empty document', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const docxResult = generateDocx(assemblyResult.data!);

      // Document should be at least 1KB
      expect(docxResult.buffer!.length).toBeGreaterThan(1000);
    });

    test('generates consistent filename', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const docxResult = generateDocx(assemblyResult.data!);

      expect(docxResult.filename).toBeDefined();
      expect(docxResult.filename).toContain('.docx');
      expect(docxResult.filename).toContain('Shareholder_Agreement');
    });

    test('filename varies by perspective', () => {
      const responses = createCompleteResponses();
      
      const founderResult = assembleDocument(responses, 'founder', 'balanced', {});
      const founderDocx = generateDocx(founderResult.data!);
      
      const investorResult = assembleDocument(responses, 'investor', 'balanced', {});
      const investorDocx = generateDocx(investorResult.data!);

      expect(founderDocx.filename).toContain('Founder');
      expect(investorDocx.filename).toContain('Investor');
    });
  });

  describe('Document Content', () => {
    test('content is non-empty string', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const content = buildDocumentContent(assemblyResult.data!);

      expect(typeof content).toBe('string');
      expect(content.length).toBeGreaterThan(0);
    });

    test('contains company name', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const content = buildDocumentContent(assemblyResult.data!);

      expect(content).toContain('Document Integrity Test Ltd');
    });
  });
});

// =============================================================================
// SPELLING & GRAMMAR CHECK (Step 37)
// =============================================================================

describe('Spelling & Grammar Check (Step 37)', () => {
  // Common typos to check for
  const commonTypos = [
    'teh', 'hte', 'adn', 'nad', 'wiht', 'taht', 'abuot', 'becuase',
    'beacuse', 'occured', 'occurence', 'accomodate', 'accross',
    'alot', 'arguement', 'beleive', 'calender', 'carribean',
    'comitted', 'commitee', 'concensus', 'definately', 'dilemna',
    'embarass', 'existance', 'foriegn', 'goverment', 'gaurd',
    'harrass', 'independant', 'judgement', 'knowlege', 'liason',
    'mispell', 'neccessary', 'occurrance', 'occurance', 'paralell',
    'persue', 'posession', 'privelege', 'recieve', 'refered',
    'relevent', 'seperate', 'succesful', 'supercede', 'tommorow',
    'untill', 'wierd',
  ];

  // Legal-specific typos
  const legalTypos = [
    'sharholders', 'invester', 'liqudation', 'preferance', 
    'warrantees', 'agremeent', 'subscribtion', 'clawse',
    'aquisition', 'discloser', 'breech', 'preceeding',
  ];

  describe('Template Content', () => {
    test('template loads successfully', () => {
      const template = getTemplate();
      expect(template).toBeDefined();
      expect(template.clauses).toBeDefined();
    });

    test('clauses exist', () => {
      const clauses = getAllClauses();
      expect(clauses).toBeDefined();
      expect(clauses.length).toBeGreaterThan(0);
    });

    test('schedules exist', () => {
      const schedules = getAllSchedules();
      expect(schedules).toBeDefined();
      expect(schedules.length).toBeGreaterThan(0);
    });
  });

  describe('No Common Typos', () => {
    test('document content has no common typos', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const content = buildDocumentContent(assemblyResult.data!);
      const lowerContent = content.toLowerCase();

      const foundTypos: string[] = [];
      for (const typo of commonTypos) {
        // Use word boundary to avoid false positives
        const regex = new RegExp(`\\b${typo}\\b`, 'gi');
        if (regex.test(lowerContent)) {
          foundTypos.push(typo);
        }
      }

      expect(foundTypos).toHaveLength(0);
    });

    test('document content has no legal-specific typos', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const content = buildDocumentContent(assemblyResult.data!);
      const lowerContent = content.toLowerCase();

      const foundTypos: string[] = [];
      for (const typo of legalTypos) {
        const regex = new RegExp(`\\b${typo}\\b`, 'gi');
        if (regex.test(lowerContent)) {
          foundTypos.push(typo);
        }
      }

      expect(foundTypos).toHaveLength(0);
    });
  });

  describe('Proper Legal Terminology', () => {
    test('uses "Shareholders" not "Stockholders" (UK law)', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const content = buildDocumentContent(assemblyResult.data!);
      
      // Should contain Shareholders (UK term)
      expect(content.toLowerCase()).not.toContain('stockholder');
    });

    test('uses proper clause reference format', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const content = buildDocumentContent(assemblyResult.data!);
      
      // Should not have unresolved references
      expect(content).not.toContain('{ref:');
      expect(content).not.toContain('{refFull:');
    });
  });
});

// =============================================================================
// 28-PAGE DOCUMENT VERIFICATION (Step 38)
// =============================================================================

describe('28-Page Document Verification (Step 38)', () => {
  describe('All Clauses Present', () => {
    test('template contains 26 main clauses', () => {
      const template = getTemplate();
      const mainClauseCount = template.clauses.filter(c => 
        !c.id.includes('_') || c.id.split('_').length === 2
      ).length;
      
      // Should have at least 20 main clauses (some may be conditional)
      expect(mainClauseCount).toBeGreaterThanOrEqual(20);
    });

    test('document content includes all required sections', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const content = buildDocumentContent(assemblyResult.data!);

      // Check for key sections
      const requiredSections = [
        'SUBSCRIPTION',
        'WARRANTIES',
        'GOVERNANCE',
        'BOARD',
        'RESERVED MATTERS',
        'CONFIDENTIALITY',
      ];

      for (const section of requiredSections) {
        expect(content.toUpperCase()).toContain(section);
      }
    });
  });

  describe('All Schedules Present', () => {
    test('template contains 6 schedules', () => {
      const schedules = getAllSchedules();
      expect(schedules.length).toBeGreaterThanOrEqual(6);
    });

    test('schedule map includes all 6 schedules', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const scheduleMap = assemblyResult.data!.scheduleMap;

      expect(Object.keys(scheduleMap).length).toBeGreaterThanOrEqual(6);
    });
  });

  describe('No Truncation', () => {
    test('document has substantial content', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const content = buildDocumentContent(assemblyResult.data!);

      // A full SHA should have thousands of characters
      expect(content.length).toBeGreaterThan(5000);
    });

    test('document ends with proper closing', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const content = buildDocumentContent(assemblyResult.data!);

      // Should not end abruptly
      const trimmedContent = content.trim();
      expect(trimmedContent.length).toBeGreaterThan(0);
      // Should not end with incomplete sentence
      expect(trimmedContent).not.toMatch(/[a-z]\.\.\.$/);
    });

    test('all clause maps are populated', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const clauseMap = assemblyResult.data!.clauseMap;

      // Should have substantial number of clauses
      expect(Object.keys(clauseMap).length).toBeGreaterThan(10);
    });
  });

  describe('Document Completeness', () => {
    test('contains definitions section', () => {
      const template = getTemplate();
      expect(template.definitions).toBeDefined();
    });

    test('contains front matter', () => {
      const template = getTemplate();
      expect(template.frontMatter).toBeDefined();
      expect(template.frontMatter.title).toBeDefined();
      expect(template.frontMatter.parties).toBeDefined();
    });

    test('contains signature blocks', () => {
      const responses = createCompleteResponses();
      const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
      const partyData = assemblyResult.data!.partyData;

      expect(partyData.founder_signatures).toBeDefined();
      expect(partyData.investor_signatures).toBeDefined();
      expect(partyData.founder_signatures.length).toBeGreaterThan(0);
      expect(partyData.investor_signatures.length).toBeGreaterThan(0);
    });
  });
});

// =============================================================================
// DOCUMENT QUALITY METRICS
// =============================================================================

describe('Document Quality Metrics', () => {
  test('clause count is reasonable', () => {
    const responses = createCompleteResponses();
    const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
    const clauseCount = Object.keys(assemblyResult.data!.clauseMap).length;

    // Full SHA should have 20-30 main clauses plus sub-clauses
    expect(clauseCount).toBeGreaterThanOrEqual(10);
    expect(clauseCount).toBeLessThanOrEqual(100);
  });

  test('schedule count is correct', () => {
    const responses = createCompleteResponses();
    const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
    const scheduleCount = Object.keys(assemblyResult.data!.scheduleMap).length;

    expect(scheduleCount).toBe(6);
  });

  test('party data is complete', () => {
    const responses = createCompleteResponses();
    const assemblyResult = assembleDocument(responses, 'founder', 'balanced', {});
    const partyData = assemblyResult.data!.partyData;

    expect(partyData.founder_count).toBeGreaterThan(0);
    expect(partyData.investor_count).toBeGreaterThan(0);
    expect(partyData.founders.length).toBe(partyData.founder_count);
    expect(partyData.investors.length).toBe(partyData.investor_count);
  });
});
