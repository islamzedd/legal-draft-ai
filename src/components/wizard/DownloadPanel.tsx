'use client';

/**
 * Download Panel Component
 * 
 * Final step allowing user to download the generated document.
 * Features multi-step progress, retry functionality, and success animation.
 */

import React, { useState, useEffect } from 'react';
import { Button, Card, CardBody, Alert, Spinner, ProgressBar } from '@/components/ui';

// ============================================================
// Types
// ============================================================

export interface DownloadPanelProps {
  responses: Record<number, unknown>;
  canDownload: boolean;
  onDownload: (format: 'docx' | 'pdf') => Promise<void>;
}

type GenerationStep = 'idle' | 'preparing' | 'generating' | 'converting' | 'complete' | 'error';

const STEP_MESSAGES: Record<GenerationStep, string> = {
  idle: '',
  preparing: 'Preparing your document...',
  generating: 'Generating document content...',
  converting: 'Finalizing document...',
  complete: 'Document ready!',
  error: 'Generation failed',
};

const STEP_PROGRESS: Record<GenerationStep, number> = {
  idle: 0,
  preparing: 25,
  generating: 50,
  converting: 75,
  complete: 100,
  error: 0,
};

// ============================================================
// Component
// ============================================================

export function DownloadPanel({ canDownload, onDownload }: DownloadPanelProps) {
  const [step, setStep] = useState<GenerationStep>('idle');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<'docx' | 'pdf' | null>(null);

  // Simulate progress steps
  useEffect(() => {
    if (step === 'preparing') {
      const timer = setTimeout(() => setStep('generating'), 800);
      return () => clearTimeout(timer);
    }
    if (step === 'generating') {
      const timer = setTimeout(() => setStep('converting'), 1200);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleDownload = async (format: 'docx' | 'pdf') => {
    setSelectedFormat(format);
    setStep('preparing');
    setError(null);
    setSuccess(false);

    try {
      await onDownload(format);
      setStep('complete');
      setSuccess(true);
    } catch (err) {
      setStep('error');
      setError(err instanceof Error ? err.message : 'Failed to generate document');
    }
  };

  const handleRetry = () => {
    if (selectedFormat) {
      handleDownload(selectedFormat);
    }
  };

  const handleReset = () => {
    setStep('idle');
    setError(null);
    setSuccess(false);
    setSelectedFormat(null);
  };

  const isGenerating = ['preparing', 'generating', 'converting'].includes(step);

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
          {success ? (
            <CheckCircleIcon className="w-8 h-8 text-green-500" />
          ) : (
            <DocumentIcon className="w-8 h-8 text-slate-600" />
          )}
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          {success ? 'Download Complete!' : 'Your Document is Ready'}
        </h2>
        <p className="text-slate-600">
          {success 
            ? 'Your document has been downloaded. Check your downloads folder.'
            : 'Download your Shareholder Agreement in your preferred format'}
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert 
          type="error" 
          title="Generation Failed" 
          dismissible 
          onDismiss={() => setError(null)}
        >
          <p>{error}</p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={handleRetry}>
              Try Again
            </Button>
            <Button size="sm" variant="ghost" onClick={handleReset}>
              Start Over
            </Button>
          </div>
        </Alert>
      )}

      {/* Incomplete Form Warning */}
      {!canDownload && !isGenerating && !success && (
        <Alert type="warning" title="Incomplete Form">
          Please answer all required questions before downloading.
        </Alert>
      )}

      {/* Main Card */}
      <Card variant="elevated">
        <CardBody className="p-8">
          {isGenerating ? (
            // Generation Progress
            <div className="space-y-6">
              <div className="flex flex-col items-center">
                <Spinner size="xl" />
                <p className="mt-4 text-slate-600 font-medium">
                  {STEP_MESSAGES[step]}
                </p>
              </div>
              <div className="space-y-2">
                <ProgressBar 
                  current={STEP_PROGRESS[step]} 
                  total={100}
                  showPercentage
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Preparing</span>
                  <span>Generating</span>
                  <span>Finalizing</span>
                </div>
              </div>
            </div>
          ) : success ? (
            // Success State
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 animate-bounce-once">
                <CheckCircleIcon className="w-10 h-10 text-green-500" />
              </div>
              <p className="text-slate-600">
                Your {selectedFormat?.toUpperCase()} document has been downloaded.
              </p>
              <Button variant="secondary" onClick={handleReset}>
                Download Another Format
              </Button>
            </div>
          ) : (
            // Format Selection
            <div className="grid md:grid-cols-2 gap-4">
              <DownloadOption
                format="docx"
                title="Microsoft Word"
                description="Editable document for further modifications"
                icon={<WordIcon />}
                onClick={() => handleDownload('docx')}
                disabled={!canDownload}
              />
              <DownloadOption
                format="pdf"
                title="PDF Document"
                description="Fixed format ready for signing"
                icon={<PdfIcon />}
                onClick={() => handleDownload('pdf')}
                disabled={!canDownload}
                badge="Requires LibreOffice"
              />
            </div>
          )}
        </CardBody>
      </Card>

      {/* Legal Disclaimer */}
      <div className="text-center text-sm text-slate-500 space-y-2">
        <p>
          <strong>Important:</strong> This document is generated based on your inputs.
          Always have it reviewed by a qualified legal professional before signing.
        </p>
        <p className="text-xs">
          LegalDraftAI provides document templates and is not a substitute for legal advice.
        </p>
      </div>
    </div>
  );
}

// ============================================================
// Download Option
// ============================================================

interface DownloadOptionProps {
  format: 'docx' | 'pdf';
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled: boolean;
  badge?: string;
}

function DownloadOption({ 
  title, 
  description, 
  icon, 
  onClick, 
  disabled,
  badge 
}: DownloadOptionProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="
        relative flex flex-col items-center p-6 rounded-xl border-2 border-slate-200 
        hover:border-slate-400 hover:bg-slate-50 
        focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2
        transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:bg-white
        group
      "
    >
      <div className="transition-transform duration-200 group-hover:scale-110">
        {icon}
      </div>
      <h3 className="font-semibold text-slate-900 mt-3">{title}</h3>
      <p className="text-sm text-slate-500 mt-1">{description}</p>
      {badge && (
        <span className="absolute top-2 right-2 text-xs px-2 py-1 bg-amber-100 text-amber-700 rounded-full">
          {badge}
        </span>
      )}
    </button>
  );
}

// ============================================================
// Icons
// ============================================================

function DocumentIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function WordIcon() {
  return (
    <svg className="w-12 h-12 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 11h-2l-1 4-1-4H7l2 6h1l1-3.5 1 3.5h1l2-6h-2l-1 4-1-4zm1-4V3.5L18.5 8H14z"/>
    </svg>
  );
}

function PdfIcon() {
  return (
    <svg className="w-12 h-12 text-red-600" viewBox="0 0 24 24" fill="currentColor">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 13H9v-1.5h1.5c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5H9V13h-.5a.5.5 0 01-.5-.5v-3a.5.5 0 01.5-.5H11c1.38 0 2.5 1.12 2.5 2.5S12.38 15 11 15h-1.5v-2H11c.28 0 .5-.22.5-.5s-.22-.5-.5-.5H9.5v3h3.5zm1-8V3.5L18.5 8H14z"/>
    </svg>
  );
}

export default DownloadPanel;
