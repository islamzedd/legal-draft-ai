'use client';

/**
 * Stance Selector Component
 * 
 * Three-tier stance selection: Aggressive 🔥, Balanced ⚖️, Friendly 🪶
 * Used for both global stance and per-clause overrides.
 */

import React from 'react';
import { cn } from '@/lib/utils';
import type { Stance, Perspective } from '@/types';

// ============================================================
// Types
// ============================================================

export interface StanceSelectorProps {
  value?: Stance;
  onChange: (stance: Stance) => void;
  perspective?: Perspective;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
  showDescriptions?: boolean;
  className?: string;
}

// ============================================================
// Stance Configuration
// ============================================================

const stanceConfig: Record<Stance, {
  emoji: string;
  label: string;
  description: string;
  founderDescription: string;
  investorDescription: string;
  colorClass: string;
  selectedClass: string;
}> = {
  aggressive: {
    emoji: '🔥',
    label: 'Aggressive',
    description: 'Most favorable terms for your party',
    founderDescription: 'Pro-Founder terms that protect your interests',
    investorDescription: 'Pro-Investor terms that maximize your protection',
    colorClass: 'border-red-300 hover:border-red-400',
    selectedClass: 'border-red-500 bg-red-50 ring-2 ring-red-500',
  },
  balanced: {
    emoji: '⚖️',
    label: 'Balanced',
    description: 'Market-standard middle ground',
    founderDescription: 'Fair terms acceptable to both parties',
    investorDescription: 'Standard terms commonly seen in the market',
    colorClass: 'border-indigo-300 hover:border-indigo-400',
    selectedClass: 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500',
  },
  friendly: {
    emoji: '🪶',
    label: 'Friendly',
    description: 'More accommodating to counterparty',
    founderDescription: 'Investor-friendly terms to facilitate the deal',
    investorDescription: 'Founder-friendly terms showing flexibility',
    colorClass: 'border-emerald-300 hover:border-emerald-400',
    selectedClass: 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500',
  },
};

// ============================================================
// Size Styles
// ============================================================

const sizeStyles = {
  sm: {
    container: 'gap-2',
    button: 'p-2 min-w-16',
    emoji: 'text-xl',
    label: 'text-xs',
  },
  md: {
    container: 'gap-3',
    button: 'p-4 min-w-24',
    emoji: 'text-3xl',
    label: 'text-sm',
  },
  lg: {
    container: 'gap-4',
    button: 'p-6 min-w-32',
    emoji: 'text-4xl',
    label: 'text-base',
  },
};

// ============================================================
// Component
// ============================================================

export function StanceSelector({
  value,
  onChange,
  perspective = 'founder',
  size = 'md',
  showLabels = true,
  showDescriptions = false,
  className,
}: StanceSelectorProps) {
  const styles = sizeStyles[size];
  const stances: Stance[] = ['aggressive', 'balanced', 'friendly'];

  return (
    <div className={cn('flex justify-center', styles.container, className)}>
      {stances.map((stance) => {
        const config = stanceConfig[stance];
        const isSelected = value === stance;
        const description = perspective === 'investor' 
          ? config.investorDescription 
          : config.founderDescription;

        return (
          <button
            key={stance}
            type="button"
            onClick={() => onChange(stance)}
            className={cn(
              'flex flex-col items-center justify-center rounded-xl border-2 transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-offset-2',
              styles.button,
              isSelected ? config.selectedClass : config.colorClass,
              'hover:shadow-md hover:-translate-y-0.5'
            )}
            aria-pressed={isSelected}
            aria-label={`${config.label} stance`}
          >
            <span className={styles.emoji}>{config.emoji}</span>
            {showLabels && (
              <span className={cn(
                'font-medium mt-2',
                styles.label,
                isSelected ? 'text-slate-900' : 'text-slate-600'
              )}>
                {config.label}
              </span>
            )}
            {showDescriptions && (
              <span className="text-xs text-slate-500 mt-1 text-center max-w-28">
                {description}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ============================================================
// Global Stance Selector (with descriptions)
// ============================================================

export interface GlobalStanceSelectorProps {
  value?: Stance;
  onChange: (stance: Stance) => void;
  perspective: Perspective;
}

export function GlobalStanceSelector({ value, onChange, perspective }: GlobalStanceSelectorProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          Choose your drafting approach
        </h2>
        <p className="text-slate-600">
          This sets the default tone for variable clauses. You can override per-clause later.
        </p>
      </div>

      <StanceSelector
        value={value}
        onChange={onChange}
        perspective={perspective}
        size="lg"
        showLabels={true}
        showDescriptions={true}
      />

      <div className="max-w-xl mx-auto text-center text-sm text-slate-500">
        <p>
          <strong>Tip:</strong> &quot;Balanced&quot; is recommended for first-time negotiations.
          Most investors and founders find it acceptable.
        </p>
      </div>
    </div>
  );
}

export default StanceSelector;
