'use client';

/**
 * Prompt Card Component
 * 
 * Wrapper for individual prompts with explain button and validation display.
 */

import React, { useState } from 'react';
import { Card, CardBody, Button, Input, Select, Modal } from '@/components/ui';
import { StanceSelector } from '@/components/wizard/StanceSelector';
import type { Prompt, Stance, Perspective } from '@/types';

// ============================================================
// Types
// ============================================================

export interface PromptCardProps {
  prompt: Prompt;
  value: unknown;
  onChange: (value: unknown) => void;
  onStanceChange?: (stance: Stance) => void;
  perspective: Perspective;
  globalStance: Stance;
  error?: string;
  explanation?: {
    title: string;
    summary: string;
    details: string;
    marketNorm?: string;
  };
}

// ============================================================
// Component
// ============================================================

export function PromptCard({
  prompt,
  value,
  onChange,
  onStanceChange,
  perspective,
  globalStance,
  error,
  explanation,
}: PromptCardProps) {
  const [showExplanation, setShowExplanation] = useState(false);

  return (
    <>
      <Card variant="elevated" className="animate-in slide-up">
        <CardBody className="space-y-4">
          {/* Question */}
          <div>
            <h3 className="text-lg font-medium text-slate-900 mb-1">
              {prompt.text}
            </h3>
            {prompt.required && (
              <span className="text-sm text-red-500">* Required</span>
            )}
          </div>

          {/* Input based on response type */}
          <div>
            {prompt.responseType === 'text' && (
              <Input
                value={(value as string) || ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder={prompt.placeholder || 'Enter your answer...'}
                error={error}
              />
            )}

            {prompt.responseType === 'number' && (
              <Input
                type="number"
                value={(value as string) || ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder={prompt.placeholder || '0'}
                leftAddon={prompt.currency === 'GBP' ? '£' : undefined}
                error={error}
              />
            )}

            {prompt.responseType === 'dropdown' && prompt.options && (
              <Select
                value={(value as string) || ''}
                onChange={(e) => onChange(e.target.value)}
                options={prompt.options.map(opt => ({ value: opt, label: opt }))}
                placeholder="Select an option..."
                error={error}
              />
            )}

            {prompt.responseType === 'date' && (
              <Input
                type="date"
                value={(value as string) || ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder={prompt.placeholder || 'Select a date...'}
                error={error}
              />
            )}

            {prompt.responseType === 'emoji' && onStanceChange && (
              <div className="space-y-3">
                <StanceSelector
                  value={(value as Stance) || globalStance}
                  onChange={(stance) => {
                    onStanceChange(stance);
                    onChange(stance);
                  }}
                  perspective={perspective}
                  size="md"
                  showLabels={true}
                />
                {prompt.emojiLabels && (
                  <EmojiLabels
                    labels={perspective === 'investor' 
                      ? prompt.emojiLabels.investorDraft 
                      : prompt.emojiLabels.founderDraft}
                  />
                )}
              </div>
            )}
          </div>

          {/* Explain button */}
          {explanation && (
            <div className="pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowExplanation(true)}
                leftIcon={<InfoIcon />}
              >
                Explain this choice
              </Button>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Explanation Modal */}
      {explanation && (
        <Modal
          isOpen={showExplanation}
          onClose={() => setShowExplanation(false)}
          title={explanation.title}
          size="lg"
        >
          <div className="space-y-4">
            <p className="text-slate-700">{explanation.summary}</p>
            <div className="prose prose-sm max-w-none">
              <p className="text-slate-600">{explanation.details}</p>
            </div>
            {explanation.marketNorm && (
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-600">
                  <strong>Market norm:</strong> {explanation.marketNorm}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}

// ============================================================
// Emoji Labels Sub-component
// ============================================================

interface EmojiLabelsProps {
  labels?: {
    aggressive: string;
    balanced: string;
    friendly: string;
  };
}

function EmojiLabels({ labels }: EmojiLabelsProps) {
  if (!labels) return null;

  return (
    <div className="flex justify-center gap-8 text-xs text-slate-500">
      <span className="text-center w-24">{labels.aggressive}</span>
      <span className="text-center w-24">{labels.balanced}</span>
      <span className="text-center w-24">{labels.friendly}</span>
    </div>
  );
}

// ============================================================
// Icons
// ============================================================

function InfoIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

export default PromptCard;
