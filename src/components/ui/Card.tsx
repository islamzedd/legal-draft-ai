'use client';

/**
 * Card Component
 * 
 * Container component for grouping content with optional
 * header, footer, and interactive states.
 */

import React from 'react';
import { cn } from '@/lib/utils';

// ============================================================
// Types
// ============================================================

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outlined' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  selected?: boolean;
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

// ============================================================
// Styles
// ============================================================

const variantStyles = {
  default: 'bg-white border border-gray-200',
  outlined: 'bg-transparent border-2 border-gray-300',
  elevated: 'bg-white shadow-lg border border-gray-100',
};

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

// ============================================================
// Card Component
// ============================================================

export function Card({
  className,
  variant = 'default',
  padding = 'none',
  interactive = false,
  selected = false,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl overflow-hidden',
        variantStyles[variant],
        paddingStyles[padding],
        interactive && 'cursor-pointer transition-all duration-200 hover:shadow-md hover:border-navy-300',
        selected && 'ring-2 ring-navy-500 border-navy-500',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// ============================================================
// CardHeader Component
// ============================================================

export function CardHeader({
  className,
  title,
  subtitle,
  action,
  children,
  ...props
}: CardHeaderProps) {
  return (
    <div
      className={cn(
        'px-4 py-3 border-b border-gray-100',
        'flex items-center justify-between',
        className
      )}
      {...props}
    >
      {children || (
        <>
          <div>
            {title && (
              <h3 className="font-semibold text-gray-900">{title}</h3>
            )}
            {subtitle && (
              <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </>
      )}
    </div>
  );
}

// ============================================================
// CardBody Component
// ============================================================

export function CardBody({
  className,
  children,
  ...props
}: CardBodyProps) {
  return (
    <div className={cn('p-4', className)} {...props}>
      {children}
    </div>
  );
}

// ============================================================
// CardFooter Component
// ============================================================

export function CardFooter({
  className,
  children,
  ...props
}: CardFooterProps) {
  return (
    <div
      className={cn(
        'px-4 py-3 border-t border-gray-100 bg-gray-50',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
