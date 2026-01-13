'use client';

/**
 * Landing Page
 * 
 * Document selector and entry point for LegalDraftAI.
 * Allows users to select the type of document to create.
 */

import React from 'react';
import Link from 'next/link';
import { Button, Card, CardBody } from '@/components/ui';

// ============================================================
// Page Component
// ============================================================

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
              <span className="text-white font-bold text-lg">L</span>
            </div>
            <span className="font-semibold text-xl text-slate-900">LegalDraftAI</span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-4 pt-16 pb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
          Professional Legal Documents
          <br />
          <span className="text-slate-600">Made Simple</span>
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Generate ready-to-sign legal documents in minutes. Our guided wizard 
          helps you make informed decisions at every step.
        </p>
      </section>

      {/* Document Selection */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-6 text-center">
          Select Document Type
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Shareholder Agreement - Available */}
          <DocumentCard
            title="Shareholder Agreement"
            description="Comprehensive SHA for English startups. Covers investment terms, board composition, reserved matters, and exit provisions."
            features={[
              '26 clauses + 6 schedules',
              'Pre-Seed to Series B rounds',
              'English law jurisdiction',
            ]}
            available={true}
            href="/wizard"
          />

          {/* Other Documents - Coming Soon */}
          <DocumentCard
            title="Articles of Association"
            description="Company articles tailored for venture-backed startups with investor-friendly provisions."
            features={[
              'Share class definitions',
              'Director powers',
              'Transfer restrictions',
            ]}
            available={false}
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white border-t border-slate-200 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">
            How It Works
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <StepCard
              number={1}
              title="Choose Your Perspective"
              description="Select whether you're drafting on behalf of Founders or Investors"
            />
            <StepCard
              number={2}
              title="Answer Questions"
              description="Our wizard guides you through 47 questions with clear explanations"
            />
            <StepCard
              number={3}
              title="Download Document"
              description="Get a professional, ready-to-sign document in DOCX or PDF"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8">
        <div className="max-w-4xl mx-auto px-4 text-center text-sm text-slate-500">
          <p>
            LegalDraftAI generates legal documents based on your inputs. 
            Always review with a qualified lawyer before signing.
          </p>
        </div>
      </footer>
    </main>
  );
}

// ============================================================
// Document Card Component
// ============================================================

interface DocumentCardProps {
  title: string;
  description: string;
  features: string[];
  available: boolean;
  href?: string;
}

function DocumentCard({ title, description, features, available, href }: DocumentCardProps) {
  return (
    <Card 
      variant={available ? 'elevated' : 'default'} 
      className={!available ? 'opacity-60' : ''}
    >
      <CardBody>
        <div className="flex items-start justify-between mb-3">
          <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center">
            <DocumentIcon />
          </div>
          {!available && (
            <span className="px-2 py-1 text-xs font-medium bg-slate-100 text-slate-600 rounded-full">
              Coming Soon
            </span>
          )}
        </div>

        <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
        <p className="text-sm text-slate-600 mb-4">{description}</p>

        <ul className="space-y-2 mb-6">
          {features.map((feature, i) => (
            <li key={i} className="flex items-center gap-2 text-sm text-slate-600">
              <CheckIcon />
              {feature}
            </li>
          ))}
        </ul>

        {available && href ? (
          <Link href={href}>
            <Button className="w-full" rightIcon={<ArrowRightIcon />}>
              Start Drafting
            </Button>
          </Link>
        ) : (
          <Button className="w-full" disabled>
            Coming Soon
          </Button>
        )}
      </CardBody>
    </Card>
  );
}

// ============================================================
// Step Card Component
// ============================================================

interface StepCardProps {
  number: number;
  title: string;
  description: string;
}

function StepCard({ number, title, description }: StepCardProps) {
  return (
    <div className="text-center">
      <div className="w-12 h-12 rounded-full bg-slate-900 text-white font-bold text-lg flex items-center justify-center mx-auto mb-4">
        {number}
      </div>
      <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-600">{description}</p>
    </div>
  );
}

// ============================================================
// Icons
// ============================================================

function DocumentIcon() {
  return (
    <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
    </svg>
  );
}
