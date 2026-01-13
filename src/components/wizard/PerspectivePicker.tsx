'use client';

/**
 * Perspective Picker Component
 * 
 * Allows user to select which party they're drafting on behalf of.
 * This affects how aggressive/friendly stances are interpreted.
 */

import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardBody } from '@/components/ui';
import type { Perspective } from '@/types';

// ============================================================
// Types
// ============================================================

export interface PerspectivePickerProps {
  value?: Perspective;
  onChange: (perspective: Perspective) => void;
}

// ============================================================
// Component
// ============================================================

export function PerspectivePicker({ value, onChange }: PerspectivePickerProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          Which party are you drafting for?
        </h2>
        <p className="text-slate-600">
          This affects how we interpret your drafting preferences
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
        <PerspectiveCard
          perspective="founder"
          title="Company / Founders"
          description="You're representing the company or founding team seeking investment"
          icon="🏢"
          selected={value === 'founder'}
          onSelect={() => onChange('founder')}
        />
        <PerspectiveCard
          perspective="investor"
          title="Lead Investor"
          description="You're representing investors providing capital to the company"
          icon="💰"
          selected={value === 'investor'}
          onSelect={() => onChange('investor')}
        />
      </div>

      <div className="text-center text-sm text-slate-500 max-w-xl mx-auto">
        <p>
          <strong>Note:</strong> When you choose &quot;Aggressive&quot; drafting, the document 
          will favor your selected party. The opposite party sees the same terms 
          as &quot;Friendly&quot; to them.
        </p>
      </div>
    </div>
  );
}

// ============================================================
// Perspective Card
// ============================================================

interface PerspectiveCardProps {
  perspective: Perspective;
  title: string;
  description: string;
  icon: string;
  selected: boolean;
  onSelect: () => void;
}

function PerspectiveCard({
  title,
  description,
  icon,
  selected,
  onSelect,
}: PerspectiveCardProps) {
  return (
    <Card
      variant="outlined"
      interactive
      selected={selected}
      onClick={onSelect}
      className={cn(
        'cursor-pointer transition-all duration-200',
        selected && 'border-slate-700 bg-slate-50'
      )}
    >
      <CardBody className="text-center py-8">
        <span className="text-4xl mb-4 block">{icon}</span>
        <h3 className="font-semibold text-lg text-slate-900 mb-2">{title}</h3>
        <p className="text-sm text-slate-600">{description}</p>
        
        {selected && (
          <div className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-slate-700">
            <CheckIcon />
            Selected
          </div>
        )}
      </CardBody>
    </Card>
  );
}

// ============================================================
// Icons
// ============================================================

function CheckIcon() {
  return (
    <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  );
}

export default PerspectivePicker;
