'use client';

/**
 * Wizard Page
 * 
 * Multi-step wizard for creating Shareholder Agreements.
 * Flow: Perspective → Global Stance → Prompts → Download
 */

import React, { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { Button, ProgressBar, Alert } from '@/components/ui';
import { PerspectivePicker, GlobalStanceSelector, DownloadPanel } from '@/components/wizard';
import { PromptCard } from '@/components/prompts';
import type { Perspective, Stance, Prompt } from '@/types';
import promptsData from '@/data/prompts.json';

// ============================================================
// Types
// ============================================================

type WizardStep = 'perspective' | 'stance' | 'prompts' | 'download';

const STEPS: WizardStep[] = ['perspective', 'stance', 'prompts', 'download'];

// ============================================================
// Prompt Filtering
// ============================================================

/**
 * Filters prompts based on conditional logic and current responses
 */
function getActivePrompts(
  allPrompts: Prompt[],
  responses: Record<number, unknown>
): Prompt[] {
  // Skip prompts 1-3 (handled by perspective/stance selection)
  const userPrompts = allPrompts.filter(p => p.id > 3);
  
  return userPrompts.filter(prompt => {
    // Check if prompt has conditional logic
    const conditionalOn = prompt.conditionalOn as { promptId: number; minValue?: number; equals?: string } | undefined;
    
    if (!conditionalOn) return true;
    
    const dependentValue = responses[conditionalOn.promptId];
    
    if (conditionalOn.minValue !== undefined) {
      const numValue = typeof dependentValue === 'string' 
        ? parseInt(dependentValue, 10) 
        : (dependentValue as number);
      return numValue >= conditionalOn.minValue;
    }
    
    if (conditionalOn.equals !== undefined) {
      return dependentValue === conditionalOn.equals;
    }
    
    return true;
  });
}

// ============================================================
// Page Component
// ============================================================

export default function WizardPage() {
  // Load prompts from data
  const allPrompts = promptsData.prompts as Prompt[];
  
  // Wizard state
  const [currentStep, setCurrentStep] = useState<WizardStep>('perspective');
  const [perspective, setPerspective] = useState<Perspective | undefined>();
  const [globalStance, setGlobalStance] = useState<Stance | undefined>();
  const [responses, setResponses] = useState<Record<number, unknown>>({});
  const [stanceOverrides, setStanceOverrides] = useState<Record<number, Stance>>({});
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  // Get active prompts based on responses
  const activePrompts = getActivePrompts(allPrompts, responses);
  
  // Calculate progress
  const stepIndex = STEPS.indexOf(currentStep);
  const totalSteps = STEPS.length + activePrompts.length - 1;
  const currentProgress = stepIndex === 2 
    ? stepIndex + currentPromptIndex + 1 
    : stepIndex + 1;

  // Reset prompt index when prompts change
  useEffect(() => {
    if (currentPromptIndex >= activePrompts.length && activePrompts.length > 0) {
      setCurrentPromptIndex(activePrompts.length - 1);
    }
  }, [activePrompts.length, currentPromptIndex]);

  // Navigation handlers
  const handleNext = useCallback(() => {
    if (currentStep === 'perspective' && perspective) {
      setCurrentStep('stance');
    } else if (currentStep === 'stance' && globalStance) {
      setCurrentStep('prompts');
    } else if (currentStep === 'prompts') {
      if (currentPromptIndex < activePrompts.length - 1) {
        setCurrentPromptIndex(prev => prev + 1);
      } else {
        setCurrentStep('download');
      }
    }
  }, [currentStep, perspective, globalStance, currentPromptIndex, activePrompts.length]);

  const handleBack = useCallback(() => {
    if (currentStep === 'stance') {
      setCurrentStep('perspective');
    } else if (currentStep === 'prompts') {
      if (currentPromptIndex > 0) {
        setCurrentPromptIndex(prev => prev - 1);
      } else {
        setCurrentStep('stance');
      }
    } else if (currentStep === 'download') {
      setCurrentStep('prompts');
      setCurrentPromptIndex(activePrompts.length - 1);
    }
  }, [currentStep, currentPromptIndex, activePrompts.length]);

  // Response handler
  const handleResponse = useCallback((promptId: number, value: unknown) => {
    setResponses(prev => ({ ...prev, [promptId]: value }));
  }, []);

  // Stance override handler
  const handleStanceOverride = useCallback((promptId: number, stance: Stance) => {
    setStanceOverrides(prev => ({ ...prev, [promptId]: stance }));
  }, []);

  // Download handler - WIRED TO API
  const handleDownload = useCallback(async (format: 'docx' | 'pdf') => {
    if (!perspective || !globalStance) {
      throw new Error('Please complete all steps before downloading');
    }

    setError(null);

    try {
      // Prepare responses for API (convert to string keys)
      const apiResponses: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(responses)) {
        apiResponses[key] = value;
      }

      // Prepare stance overrides for API
      const apiStanceOverrides: Record<string, Stance> = {};
      for (const [key, value] of Object.entries(stanceOverrides)) {
        apiStanceOverrides[key] = value;
      }

      // Call generate API
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          responses: apiResponses,
          perspective,
          globalStance,
          stanceOverrides: apiStanceOverrides,
          outputFormat: format,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Generation failed: ${response.status}`);
      }

      // Get filename from Content-Disposition header
      const contentDisposition = response.headers.get('Content-Disposition');
      const filenameMatch = contentDisposition?.match(/filename="(.+)"/);
      const filename = filenameMatch?.[1] || `Shareholder_Agreement.${format}`;

      // Convert response to blob and trigger download
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(url);

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Download failed';
      setError(message);
      throw err;
    }
  }, [perspective, globalStance, responses, stanceOverrides]);

  // Check if can proceed
  const canProceed = (): boolean => {
    if (currentStep === 'perspective') return !!perspective;
    if (currentStep === 'stance') return !!globalStance;
    if (currentStep === 'prompts') {
      const currentPrompt = activePrompts[currentPromptIndex];
      if (currentPrompt?.required) {
        const value = responses[currentPrompt.id];
        return value !== undefined && value !== '' && value !== null;
      }
      return true;
    }
    return true;
  };

  // Check if can download (all required prompts answered)
  const canDownload = (): boolean => {
    const requiredPrompts = activePrompts.filter(p => p.required);
    return requiredPrompts.every(p => {
      const value = responses[p.id];
      return value !== undefined && value !== '' && value !== null;
    });
  };

  // Current prompt for display
  const currentPrompt = activePrompts[currentPromptIndex];

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center">
              <span className="text-white font-bold text-sm">L</span>
            </div>
            <span className="font-semibold text-slate-900">LegalDraftAI</span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm">Exit</Button>
          </Link>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-white border-b border-slate-200 py-4">
        <div className="max-w-4xl mx-auto px-4">
          <ProgressBar 
            current={currentProgress} 
            total={totalSteps}
            showPercentage
          />
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="max-w-4xl mx-auto px-4 pt-4">
          <Alert type="error" title="Error" dismissible onDismiss={() => setError(null)}>
            {error}
          </Alert>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Step: Perspective */}
        {currentStep === 'perspective' && (
          <PerspectivePicker
            value={perspective}
            onChange={setPerspective}
          />
        )}

        {/* Step: Global Stance */}
        {currentStep === 'stance' && perspective && (
          <GlobalStanceSelector
            value={globalStance}
            onChange={setGlobalStance}
            perspective={perspective}
          />
        )}

        {/* Step: Prompts */}
        {currentStep === 'prompts' && globalStance && perspective && currentPrompt && (
          <div className="max-w-2xl mx-auto">
            <div className="mb-4 text-sm text-slate-500 text-center">
              Question {currentPromptIndex + 1} of {activePrompts.length}
            </div>
            <PromptCard
              prompt={currentPrompt}
              value={responses[currentPrompt.id]}
              onChange={(value) => handleResponse(currentPrompt.id, value)}
              onStanceChange={(stance) => handleStanceOverride(currentPrompt.id, stance)}
              perspective={perspective}
              globalStance={globalStance}
            />
          </div>
        )}

        {/* Step: Download */}
        {currentStep === 'download' && (
          <DownloadPanel
            responses={responses}
            canDownload={canDownload()}
            onDownload={handleDownload}
          />
        )}
      </div>

      {/* Navigation */}
      {currentStep !== 'download' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 py-4">
          <div className="max-w-4xl mx-auto px-4 flex justify-between">
            <Button
              variant="secondary"
              onClick={handleBack}
              disabled={currentStep === 'perspective'}
            >
              Back
            </Button>
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
            >
              {currentStep === 'prompts' && currentPromptIndex === activePrompts.length - 1 
                ? 'Review & Download' 
                : 'Continue'}
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
