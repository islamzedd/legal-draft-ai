/**
 * Critical Logic Tests
 * 
 * CRITICAL: These tests verify the accuracy of legal document generation.
 * Mistakes in these functions can produce incorrect legal documents.
 * 
 * Run with: npx ts-node src/lib/__tests__/criticalLogicTests.ts
 */

// =============================================================================
// TEST 1: PERSPECTIVE INVERSION (MOST CRITICAL)
// =============================================================================

import { 
  resolveEffectiveStance, 
  resolveAllVariants,
  getStanceDisplayLabel 
} from '../stanceResolver';

type Stance = 'aggressive' | 'balanced' | 'friendly';
type Perspective = 'founder' | 'investor';

interface TestResult {
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
}

const results: TestResult[] = [];

function test(name: string, expected: unknown, actual: unknown): void {
  const passed = JSON.stringify(expected) === JSON.stringify(actual);
  results.push({
    name,
    passed,
    expected: String(expected),
    actual: String(actual),
  });
  
  const status = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${status}: ${name}`);
  if (!passed) {
    console.log(`   Expected: ${JSON.stringify(expected)}`);
    console.log(`   Actual:   ${JSON.stringify(actual)}`);
  }
}

console.log('\n=========================================');
console.log('TEST 1: PERSPECTIVE INVERSION');
console.log('=========================================\n');

// Founder perspective - NO inversion
test(
  'Founder + aggressive + invertible = aggressive (NO change)',
  'aggressive',
  resolveEffectiveStance('aggressive', 'founder', true).effectiveStance
);

test(
  'Founder + balanced + invertible = balanced (NO change)',
  'balanced',
  resolveEffectiveStance('balanced', 'founder', true).effectiveStance
);

test(
  'Founder + friendly + invertible = friendly (NO change)',
  'friendly',
  resolveEffectiveStance('friendly', 'founder', true).effectiveStance
);

// Investor perspective WITH invertible clause - INVERSION HAPPENS
test(
  'Investor + aggressive + invertible = friendly (INVERTED)',
  'friendly',
  resolveEffectiveStance('aggressive', 'investor', true).effectiveStance
);

test(
  'Investor + friendly + invertible = aggressive (INVERTED)',
  'aggressive',
  resolveEffectiveStance('friendly', 'investor', true).effectiveStance
);

test(
  'Investor + balanced + invertible = balanced (NO change)',
  'balanced',
  resolveEffectiveStance('balanced', 'investor', true).effectiveStance
);

// Investor perspective WITHOUT invertible clause - NO inversion
test(
  'Investor + aggressive + NOT invertible = aggressive (NO change)',
  'aggressive',
  resolveEffectiveStance('aggressive', 'investor', false).effectiveStance
);

// Check wasInverted flag
test(
  'Investor + aggressive + invertible → wasInverted = true',
  true,
  resolveEffectiveStance('aggressive', 'investor', true).wasInverted
);

test(
  'Founder + aggressive + invertible → wasInverted = false',
  false,
  resolveEffectiveStance('aggressive', 'founder', true).wasInverted
);

// =============================================================================
// TEST 2: CLAUSE NUMBERING
// =============================================================================

console.log('\n=========================================');
console.log('TEST 2: CLAUSE NUMBERING');
console.log('=========================================\n');

import { toRoman, toLetter, formatNumber } from '../clauseNumbering';

test('toRoman(1) = "i"', 'i', toRoman(1));
test('toRoman(2) = "ii"', 'ii', toRoman(2));
test('toRoman(3) = "iii"', 'iii', toRoman(3));
test('toRoman(4) = "iv"', 'iv', toRoman(4));
test('toRoman(5) = "v"', 'v', toRoman(5));
test('toRoman(9) = "ix"', 'ix', toRoman(9));
test('toRoman(10) = "x"', 'x', toRoman(10));

test('toLetter(1) = "a"', 'a', toLetter(1));
test('toLetter(2) = "b"', 'b', toLetter(2));
test('toLetter(26) = "z"', 'z', toLetter(26));
test('toLetter(27) = "aa"', 'aa', toLetter(27));

test('formatNumber(1, 1) = "1"', '1', formatNumber(1, 1));
test('formatNumber(2, 2, "1") = "1.2"', '1.2', formatNumber(2, 2, '1'));
test('formatNumber(1, 4) = "(a)"', '(a)', formatNumber(1, 4));
test('formatNumber(3, 5) = "(iii)"', '(iii)', formatNumber(3, 5));

// =============================================================================
// TEST 3: CROSS-REFERENCE RESOLUTION
// =============================================================================

console.log('\n=========================================');
console.log('TEST 3: CROSS-REFERENCE RESOLUTION');
console.log('=========================================\n');

import { extractTokens, resolveAllReferences, resolveToken } from '../crossRefResolver';

const testContent = 'See Clause {ref:clause_11} and {refFull:clause_16} for details.';
const tokens = extractTokens(testContent);

test('extractTokens finds 2 tokens', 2, tokens.length);
test('First token target is clause_11', 'clause_11', tokens[0]?.target);
test('First token type is ref', 'ref', tokens[0]?.type);
test('Second token type is refFull', 'refFull', tokens[1]?.type);

const testClauseMap = {
  'clause_11': '11',
  'clause_16': '16',
};

const resolved = resolveAllReferences(testContent, testClauseMap, {});
test(
  'Cross-references resolved correctly',
  'See Clause 11 and Clause 16 for details.',
  resolved.content
);
test('No resolution errors', 0, resolved.errors.length);

// =============================================================================
// TEST 4: SCHEDULE GENERATOR
// =============================================================================

console.log('\n=========================================');
console.log('TEST 4: SCHEDULE GENERATOR');
console.log('=========================================\n');

import { 
  formatCurrency, 
  formatNumber as formatNum,
  calculateShares,
  validateInvestorTotal,
  getPartyConditions 
} from '../scheduleGenerator';

test('formatCurrency(1000) = "£1,000"', '£1,000', formatCurrency(1000));
test('formatCurrency(1000000) = "£1,000,000"', '£1,000,000', formatCurrency(1000000));

test('calculateShares(100000, 10) = 10000', 10000, calculateShares(100000, 10));
test('calculateShares(50000, 1) = 50000', 50000, calculateShares(50000, 1));

const investors = [
  { totalSubscription: 50000 },
  { totalSubscription: 50000 },
] as any[];

test(
  'validateInvestorTotal(100000) valid',
  true,
  validateInvestorTotal(investors, 100000).valid
);

test(
  'validateInvestorTotal(150000) invalid',
  false,
  validateInvestorTotal(investors, 150000).valid
);

const conditions = getPartyConditions(2, 3);
test('founder_1_exists = true', true, conditions.founder_1_exists);
test('founder_2_exists = true', true, conditions.founder_2_exists);
test('founder_3_exists = false', false, conditions.founder_3_exists);
test('investor_3_exists = true', true, conditions.investor_3_exists);
test('has_multiple_founders = true', true, conditions.has_multiple_founders);

// =============================================================================
// TEST 5: VALIDATION SERVICE
// =============================================================================

console.log('\n=========================================');
console.log('TEST 5: VALIDATION SERVICE');
console.log('=========================================\n');

import { 
  validateInvestorSum, 
  validateBoardComposition,
  validateVestingTerms 
} from '../validationService';

// Investor sum validation
const validResponses = { 10: 100000, 6: 2, 31: 50000, 32: 50000 };
const invalidResponses = { 10: 100000, 6: 2, 31: 30000, 32: 30000 };

test(
  'validateInvestorSum - valid (50k + 50k = 100k)',
  0,
  validateInvestorSum(validResponses as any).length
);

test(
  'validateInvestorSum - invalid (30k + 30k ≠ 100k)',
  1,
  validateInvestorSum(invalidResponses as any).length
);

// Board composition validation
const validBoard = { 38: 5, 39: 2, 40: 2 }; // 2+2 <= 5
const invalidBoard = { 38: 3, 39: 2, 40: 2 }; // 2+2 > 3

test(
  'validateBoardComposition - valid (2+2 <= 5)',
  0,
  validateBoardComposition(validBoard as any).length
);

test(
  'validateBoardComposition - invalid (2+2 > 3)',
  1,
  validateBoardComposition(invalidBoard as any).length
);

// Vesting terms validation
const validVesting = { 20: 'four years', 21: 'one year' }; // 12 < 48
const invalidVesting = { 20: 'one year', 21: 'two years' }; // 24 > 12

test(
  'validateVestingTerms - valid (1 year cliff < 4 year period)',
  0,
  validateVestingTerms(validVesting as any).length
);

test(
  'validateVestingTerms - invalid (2 year cliff > 1 year period)',
  1,
  validateVestingTerms(invalidVesting as any).length
);

// =============================================================================
// SUMMARY
// =============================================================================

console.log('\n=========================================');
console.log('TEST SUMMARY');
console.log('=========================================\n');

const passed = results.filter(r => r.passed).length;
const failed = results.filter(r => !r.passed).length;
const total = results.length;

console.log(`Total Tests: ${total}`);
console.log(`Passed: ${passed} ✅`);
console.log(`Failed: ${failed} ❌`);

if (failed > 0) {
  console.log('\n❌ CRITICAL: SOME TESTS FAILED!');
  console.log('Failed tests:');
  results.filter(r => !r.passed).forEach(r => {
    console.log(`  - ${r.name}`);
  });
  process.exit(1);
} else {
  console.log('\n✅ ALL TESTS PASSED - LEGAL DOCUMENT GENERATION IS ACCURATE');
  process.exit(0);
}
