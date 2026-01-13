'use client';

/**
 * Button Component
 * 
 * Primary button component with multiple variants:
 * - primary: Main actions (navy blue)
 * - secondary: Secondary actions (gray outline)
 * - ghost: Minimal styling
 * - danger: Destructive actions (red)
 */

import React from 'react';
import { cn } from '@/lib/utils';

// ============================================================
// Types
// ============================================================

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

// ============================================================
// Styles
// ============================================================

const baseStyles = [
  'inline-flex items-center justify-center',
  'font-medium rounded-lg',
  'transition-all duration-200',
  'focus:outline-none focus:ring-2 focus:ring-offset-2',
  'disabled:opacity-50 disabled:cursor-not-allowed',
].join(' ');

const variantStyles = {
  primary: [
    'bg-navy-600 text-white',
    'hover:bg-navy-700',
    'focus:ring-navy-500',
    'active:bg-navy-800',
  ].join(' '),
  secondary: [
    'bg-white text-gray-700',
    'border border-gray-300',
    'hover:bg-gray-50',
    'focus:ring-gray-500',
    'active:bg-gray-100',
  ].join(' '),
  ghost: [
    'bg-transparent text-gray-600',
    'hover:bg-gray-100',
    'focus:ring-gray-400',
    'active:bg-gray-200',
  ].join(' '),
  danger: [
    'bg-red-600 text-white',
    'hover:bg-red-700',
    'focus:ring-red-500',
    'active:bg-red-800',
  ].join(' '),
};

const sizeStyles = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-base gap-2',
  lg: 'px-6 py-3 text-lg gap-2.5',
};

// ============================================================
// Component
// ============================================================

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <LoadingSpinner size={size} />
        ) : (
          <>
            {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

// ============================================================
// Loading Spinner Sub-component
// ============================================================

interface LoadingSpinnerProps {
  size: 'sm' | 'md' | 'lg';
}

function LoadingSpinner({ size }: LoadingSpinnerProps) {
  const spinnerSize = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <svg
      className={cn('animate-spin', spinnerSize[size])}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

export default Button;
