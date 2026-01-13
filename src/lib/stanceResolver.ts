/**
 * Stance Resolver
 * 
 * Handles perspective inversion (Founder ↔ Investor) and three-tier
 * stance resolution (🔥 Aggressive, ⚖️ Balanced, 🪶 Friendly).
 * 
 * CRITICAL LEGAL LOGIC:
 * - When drafting from INVESTOR perspective and clause is invertible:
 *   - Aggressive (🔥) → uses Friendly clause content (pro-investor)
 *   - Friendly (🪶) → uses Aggressive clause content (pro-founder)
 *   - Balanced (⚖️) → unchanged (market standard)
 * 
 * This ensures that "aggressive" always means "favorable to the drafter"
 * regardless of which party is drafting.
 */

import { clauseVariants, getClauseVariant } from '@/data';
import type { Stance, Perspective } from '@/types';

// =============================================================================
// TYPES
// =============================================================================

export interface StanceResolutionResult {
  originalStance: Stance;
  effectiveStance: Stance;
  wasInverted: boolean;
}

export interface VariantContent {
  clauseId: string;
  content: string;
  label: string;
  stance: Stance;
  perspective: Perspective;
}

export interface ResolvedVariants {
  [clauseId: string]: VariantContent;
}

// =============================================================================
// PERSPECTIVE INVERSION (Step 18)
// =============================================================================

/**
 * Resolves the effective stance based on perspective and inversion rules
 * 
 * CRITICAL: This is the core logic that ensures "aggressive" always
 * favors the drafter, not a fixed party.
 */
export function resolveEffectiveStance(
  baseStance: Stance,
  perspective: Perspective,
  invertForInvestor: boolean
): StanceResolutionResult {
  // No inversion needed for founder perspective
  if (perspective === 'founder') {
    return {
      originalStance: baseStance,
      effectiveStance: baseStance,
      wasInverted: false,
    };
  }

  // No inversion if clause doesn't support it
  if (!invertForInvestor) {
    return {
      originalStance: baseStance,
      effectiveStance: baseStance,
      wasInverted: false,
    };
  }

  // INVESTOR perspective with invertible clause - flip aggressive/friendly
  const invertedStance = invertStance(baseStance);
  
  return {
    originalStance: baseStance,
    effectiveStance: invertedStance,
    wasInverted: baseStance !== invertedStance,
  };
}

/**
 * Inverts a stance: aggressive ↔ friendly, balanced stays balanced
 */
function invertStance(stance: Stance): Stance {
  switch (stance) {
    case 'aggressive':
      return 'friendly';
    case 'friendly':
      return 'aggressive';
    case 'balanced':
    default:
      return 'balanced';
  }
}

// =============================================================================
// THREE-TIER STANCE RESOLUTION (Step 19)
// =============================================================================

/**
 * Gets the clause variant content for a specific clause
 * Applies perspective inversion if needed
 */
export function getClauseVariantContent(
  clauseId: string,
  stance: Stance,
  perspective: Perspective
): VariantContent | null {
  const variant = getClauseVariant(clauseId);
  
  if (!variant) {
    console.warn(`Clause variant not found: ${clauseId}`);
    return null;
  }

  // Resolve effective stance with perspective inversion
  const resolution = resolveEffectiveStance(
    stance,
    perspective,
    variant.invertForInvestor
  );

  // Get the appropriate variant content
  const variantData = variant.variants[resolution.effectiveStance];
  
  if (!variantData) {
    console.warn(`Variant not found for stance: ${resolution.effectiveStance}`);
    return null;
  }

  return {
    clauseId,
    content: variantData.label,
    label: variantData.label,
    stance: resolution.effectiveStance,
    perspective,
  };
}

/**
 * Resolves all variable clauses for the document
 */
export function resolveAllVariants(
  perspective: Perspective,
  globalStance: Stance,
  stanceOverrides: Record<number, Stance> = {}
): ResolvedVariants {
  const resolved: ResolvedVariants = {};

  for (const variant of clauseVariants.clauseVariants) {
    // Check if there's a per-prompt override for this clause
    const overrideStance = stanceOverrides[variant.promptId];
    const effectiveStance = overrideStance || globalStance;

    const content = getClauseVariantContent(
      variant.clauseId,
      effectiveStance,
      perspective
    );

    if (content) {
      resolved[variant.clauseId] = content;
    }
  }

  return resolved;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Gets the display label for a stance from the user's perspective
 */
export function getStanceDisplayLabel(
  stance: Stance,
  perspective: Perspective
): string {
  const labels = {
    founder: {
      aggressive: '🔥 Pro-Founder (Aggressive)',
      balanced: '⚖️ Market Standard (Balanced)',
      friendly: '🪶 Pro-Investor (Friendly)',
    },
    investor: {
      aggressive: '🔥 Pro-Investor (Aggressive)',
      balanced: '⚖️ Market Standard (Balanced)',
      friendly: '🪶 Pro-Founder (Friendly)',
    },
  };

  return labels[perspective][stance];
}

/**
 * Determines if a clause has variable content
 */
export function isVariableClause(clauseId: string): boolean {
  return getClauseVariant(clauseId) !== undefined;
}

/**
 * Gets all variable clause IDs
 */
export function getVariableClauseIds(): string[] {
  return clauseVariants.clauseVariants.map(v => v.clauseId);
}
