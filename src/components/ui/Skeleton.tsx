'use client';

/**
 * Skeleton Component
 * 
 * Placeholder loading states for content that is loading.
 * Provides visual feedback while waiting for data.
 */

import React from 'react';

// ============================================================
// Base Skeleton
// ============================================================

export interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  animate?: boolean;
}

export function Skeleton({
  className = '',
  width,
  height,
  rounded = 'md',
  animate = true,
}: SkeletonProps) {
  const roundedClasses = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-full',
  };

  const style: React.CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
  };

  return (
    <div
      className={`
        bg-slate-200
        ${roundedClasses[rounded]}
        ${animate ? 'animate-pulse' : ''}
        ${className}
      `}
      style={style}
      aria-hidden="true"
    />
  );
}

// ============================================================
// Text Skeleton
// ============================================================

export interface SkeletonTextProps {
  lines?: number;
  className?: string;
}

export function SkeletonText({ lines = 3, className = '' }: SkeletonTextProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height={16}
          width={i === lines - 1 ? '75%' : '100%'}
          rounded="sm"
        />
      ))}
    </div>
  );
}

// ============================================================
// Card Skeleton
// ============================================================

export interface SkeletonCardProps {
  className?: string;
  showImage?: boolean;
  showTitle?: boolean;
  showDescription?: boolean;
  showFooter?: boolean;
}

export function SkeletonCard({
  className = '',
  showImage = true,
  showTitle = true,
  showDescription = true,
  showFooter = false,
}: SkeletonCardProps) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 overflow-hidden ${className}`}>
      {showImage && (
        <Skeleton height={160} rounded="none" className="w-full" />
      )}
      <div className="p-4 space-y-3">
        {showTitle && <Skeleton height={20} width="60%" />}
        {showDescription && <SkeletonText lines={2} />}
        {showFooter && (
          <div className="flex justify-between items-center pt-2">
            <Skeleton height={32} width={80} />
            <Skeleton height={32} width={80} />
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// Prompt Skeleton (for wizard)
// ============================================================

export function SkeletonPrompt({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 p-6 ${className}`}>
      {/* Title */}
      <Skeleton height={24} width="70%" className="mb-4" />
      
      {/* Description */}
      <SkeletonText lines={2} className="mb-6" />
      
      {/* Input field */}
      <Skeleton height={48} width="100%" className="mb-4" />
      
      {/* Explain button */}
      <Skeleton height={36} width={120} rounded="lg" />
    </div>
  );
}

// ============================================================
// Form Skeleton
// ============================================================

export function SkeletonForm({ fields = 3 }: { fields?: number }) {
  return (
    <div className="space-y-6">
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton height={16} width={120} />
          <Skeleton height={40} width="100%" />
        </div>
      ))}
      <div className="flex gap-3 pt-4">
        <Skeleton height={40} width={100} rounded="lg" />
        <Skeleton height={40} width={100} rounded="lg" />
      </div>
    </div>
  );
}

// ============================================================
// Avatar Skeleton
// ============================================================

export function SkeletonAvatar({ size = 40 }: { size?: number }) {
  return <Skeleton width={size} height={size} rounded="full" />;
}

// ============================================================
// List Skeleton
// ============================================================

export function SkeletonList({ items = 5 }: { items?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <SkeletonAvatar />
          <div className="flex-1 space-y-2">
            <Skeleton height={16} width="40%" />
            <Skeleton height={14} width="70%" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default Skeleton;
