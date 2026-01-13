/**
 * Schedule Generator
 * 
 * Generates dynamic table content for Schedule 1 (Founders) and
 * Schedule 2 (Investors). These tables have variable row counts
 * based on the number of parties in the agreement.
 * 
 * CRITICAL: Table data must be accurate - these schedules define
 * who owns what shares and under what terms.
 */

// =============================================================================
// TYPES
// =============================================================================

export interface FounderData {
  name: string;
  address: string;
  shares: number;
  shareClass: string;
  vestingPeriod: string;
  vestingCliff: string;
}

export interface InvestorData {
  name: string;
  address: string;
  shares: number;
  pricePerShare: number;
  shareClass: string;
  totalSubscription: number;
  isCompany?: boolean;
  companyName?: string;
}

export interface TableRow {
  [key: string]: string | number;
}

export interface TableData {
  headers: string[];
  rows: TableRow[];
}

// =============================================================================
// CURRENCY FORMATTING
// =============================================================================

/**
 * Formats a number as GBP currency
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats a number with thousand separators
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-GB').format(num);
}

// =============================================================================
// SHARE CALCULATIONS
// =============================================================================

/**
 * Calculates number of shares from subscription and price per share
 */
export function calculateShares(
  subscriptionAmount: number,
  pricePerShare: number
): number {
  if (pricePerShare <= 0) {
    throw new Error('Price per share must be positive');
  }
  return Math.floor(subscriptionAmount / pricePerShare);
}

/**
 * Validates that investor subscriptions sum to total round
 */
export function validateInvestorTotal(
  investors: InvestorData[],
  totalRound: number
): { valid: boolean; actual: number; expected: number } {
  const actual = investors.reduce(
    (sum, inv) => sum + inv.totalSubscription,
    0
  );
  return {
    valid: Math.abs(actual - totalRound) < 0.01, // Allow for rounding
    actual,
    expected: totalRound,
  };
}

// =============================================================================
// FOUNDER SCHEDULE GENERATION
// =============================================================================

/**
 * Generates Schedule 1 (Founders) table data
 */
export function generateFounderSchedule(
  founders: FounderData[]
): TableData {
  const headers = [
    'Name',
    'Address',
    'No. Shares',
    'Class',
    'Vesting Period',
    'Initial Vesting Cliff',
  ];

  const rows: TableRow[] = founders.map((founder, index) => ({
    index: index + 1,
    name: founder.name,
    address: founder.address,
    shares: formatNumber(founder.shares),
    class: founder.shareClass,
    vestingPeriod: formatVestingPeriod(founder.vestingPeriod),
    vestingCliff: formatVestingCliff(founder.vestingCliff),
  }));

  return { headers, rows };
}

/**
 * Formats vesting period for display
 */
function formatVestingPeriod(period: string): string {
  const periodMap: Record<string, string> = {
    'immediate vesting': 'Immediate',
    'immediate': 'Immediate',
    'one year': '1 year after issuance',
    'two years': '2 years after issuance',
    'three years': '3 years after issuance',
    'four years': '4 years after issuance',
  };
  return periodMap[period.toLowerCase()] || period;
}

/**
 * Formats vesting cliff for display
 */
function formatVestingCliff(cliff: string): string {
  const cliffMap: Record<string, string> = {
    'immediate vesting': 'Immediate vesting',
    'immediate': 'Immediate vesting',
    '6 months': '6 months after issuance',
    'one year': '12 months after issuance',
    '15 months': '15 months after issuance',
  };
  return cliffMap[cliff.toLowerCase()] || cliff;
}

// =============================================================================
// INVESTOR SCHEDULE GENERATION
// =============================================================================

/**
 * Generates Schedule 2 (Investors) table data
 */
export function generateInvestorSchedule(
  investors: InvestorData[]
): TableData {
  const headers = [
    'Name',
    'Address',
    'No. Shares',
    'Price per Share',
    'Class',
    'Total Subscription',
  ];

  const rows: TableRow[] = investors.map((investor, index) => ({
    index: index + 1,
    name: investor.name,
    address: investor.address,
    shares: formatNumber(investor.shares),
    pricePerShare: formatCurrency(investor.pricePerShare),
    class: investor.shareClass,
    totalSubscription: formatCurrency(investor.totalSubscription),
  }));

  return { headers, rows };
}

// =============================================================================
// DOCXTEMPLATER DATA FORMATTING
// =============================================================================

/**
 * Formats founder data for docxtemplater loop
 */
export function formatFoundersForTemplate(
  founders: FounderData[]
): Record<string, string | number>[] {
  return founders.map((founder, index) => ({
    founder_index: index + 1,
    founder_name: founder.name,
    founder_address: founder.address,
    founder_shares: formatNumber(founder.shares),
    founder_share_class: founder.shareClass,
    founder_vesting_period: formatVestingPeriod(founder.vestingPeriod),
    founder_vesting_cliff: formatVestingCliff(founder.vestingCliff),
  }));
}

/**
 * Formats investor data for docxtemplater loop
 */
export function formatInvestorsForTemplate(
  investors: InvestorData[]
): Record<string, string | number | boolean>[] {
  return investors.map((investor, index) => ({
    investor_index: index + 1,
    investor_name: investor.name,
    investor_address: investor.address,
    investor_shares: formatNumber(investor.shares),
    investor_price_per_share: formatCurrency(investor.pricePerShare),
    investor_share_class: investor.shareClass,
    investor_subscription: formatCurrency(investor.totalSubscription),
    investor_company: investor.companyName || '',
    investor_is_company: investor.isCompany || false,
  }));
}

// =============================================================================
// SIGNATURE BLOCK GENERATION
// =============================================================================

/**
 * Generates founder signature blocks
 */
export function generateFounderSignatureBlocks(
  founders: FounderData[]
): { name: string; index: number }[] {
  return founders.map((founder, index) => ({
    name: founder.name,
    index: index + 1,
  }));
}

/**
 * Generates investor signature blocks
 */
export function generateInvestorSignatureBlocks(
  investors: InvestorData[]
): { name: string; company?: string; index: number }[] {
  return investors.map((investor, index) => ({
    name: investor.name,
    company: investor.companyName,
    index: index + 1,
  }));
}

// =============================================================================
// PARTY COUNT HELPERS
// =============================================================================

/**
 * Creates conditional flags based on party counts
 */
export function getPartyConditions(
  founderCount: number,
  investorCount: number
): Record<string, boolean> {
  return {
    founder_1_exists: founderCount >= 1,
    founder_2_exists: founderCount >= 2,
    founder_3_exists: founderCount >= 3,
    founder_4_exists: founderCount >= 4,
    investor_1_exists: investorCount >= 1,
    investor_2_exists: investorCount >= 2,
    investor_3_exists: investorCount >= 3,
    investor_4_exists: investorCount >= 4,
    has_multiple_founders: founderCount > 1,
    has_multiple_investors: investorCount > 1,
  };
}

// =============================================================================
// COMPLETE TEMPLATE DATA ASSEMBLY
// =============================================================================

export interface PartyTemplateData {
  founders: Record<string, string | number>[];
  investors: Record<string, string | number | boolean>[];
  founder_count: number;
  investor_count: number;
  founder_signatures: { name: string; index: number }[];
  investor_signatures: { name: string; company?: string; index: number }[];
  conditions: Record<string, boolean>;
}

/**
 * Assembles all party-related data for the template
 */
export function assemblePartyData(
  founders: FounderData[],
  investors: InvestorData[]
): PartyTemplateData {
  return {
    founders: formatFoundersForTemplate(founders),
    investors: formatInvestorsForTemplate(investors),
    founder_count: founders.length,
    investor_count: investors.length,
    founder_signatures: generateFounderSignatureBlocks(founders),
    investor_signatures: generateInvestorSignatureBlocks(investors),
    conditions: getPartyConditions(founders.length, investors.length),
  };
}
