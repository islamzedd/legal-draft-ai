'use client';

/**
 * ProgressBar Component
 * 
 * Visual progress indicator for the wizard flow.
 * Shows current step, total steps, and completion percentage.
 */

import React from 'react';
import { cn } from '@/lib/utils';

// ============================================================
// Types
// ============================================================

export interface ProgressBarProps {
  current: number;
  total: number;
  showLabel?: boolean;
  showPercentage?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'success' | 'warning';
  className?: string;
}

// ============================================================
// Styles
// ============================================================

const sizeStyles = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

const colorStyles = {
  primary: 'bg-navy-600',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
};

// ============================================================
// Component
// ============================================================

export function ProgressBar({
  current,
  total,
  showLabel = true,
  showPercentage = false,
  size = 'md',
  color = 'primary',
  className,
}: ProgressBarProps) {
  const percentage = Math.min(Math.round((current / total) * 100), 100);
  const safePercentage = Math.max(0, percentage);

  return (
    <div className={cn('w-full', className)}>
      {/* Label */}
      {showLabel && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">
            Step {current} of {total}
          </span>
          {showPercentage && (
            <span className="text-sm text-gray-500">{safePercentage}%</span>
          )}
        </div>
      )}

      {/* Progress track */}
      <div
        className={cn(
          'w-full bg-gray-200 rounded-full overflow-hidden',
          sizeStyles[size]
        )}
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={`Step ${current} of ${total}`}
      >
        {/* Progress fill */}
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300 ease-out',
            colorStyles[color]
          )}
          style={{ width: `${safePercentage}%` }}
        />
      </div>
    </div>
  );
}

export default ProgressBar;
