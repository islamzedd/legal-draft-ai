/**
 * Validation API Route
 * 
 * POST /api/validate
 * 
 * Validates user responses for the document wizard.
 * Returns validation errors and warnings.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { validateAll, validatePrompt, ValidationResult } from '@/lib/validationService';
import type { WizardResponses, ValidationError } from '@/types';

// =============================================================================
// REQUEST VALIDATION SCHEMA
// =============================================================================

const validateRequestSchema = z.object({
  responses: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean(), z.array(z.string())])
  ),
  currentPromptId: z.number().optional(),
  validateAll: z.boolean().optional(),
});

// =============================================================================
// RESPONSE TYPES
// =============================================================================

interface ValidateResponse {
  isValid: boolean;
  errors: ValidationError[];
  warnings?: { ruleId: string; message: string }[];
}

// =============================================================================
// POST HANDLER
// =============================================================================

export async function POST(request: NextRequest): Promise<NextResponse<ValidateResponse>> {
  try {
    // Parse request body
    const body = await request.json();
    
    // Validate request
    const validationResult = validateRequestSchema.safeParse(body);
    
    if (!validationResult.success) {
      return NextResponse.json({
        isValid: false,
        errors: [{
          ruleId: 'schema_validation',
          message: `Invalid request: ${validationResult.error.message}`,
        }],
      }, { status: 400 });
    }

    const { responses, currentPromptId, validateAll: shouldValidateAll } = validationResult.data;

    // Convert responses to WizardResponses type
    const wizardResponses: WizardResponses = {};
    for (const [key, value] of Object.entries(responses)) {
      wizardResponses[parseInt(key)] = value;
    }

    // Validate based on request type
    let result: ValidationResult;

    if (shouldValidateAll) {
      // Validate all responses
      result = validateAll(wizardResponses);
    } else if (currentPromptId !== undefined) {
      // Validate specific prompt
      const errors = validatePrompt(currentPromptId, wizardResponses);
      result = {
        isValid: errors.length === 0,
        errors,
        warnings: [],
      };
    } else {
      // Default: validate all
      result = validateAll(wizardResponses);
    }

    return NextResponse.json({
      isValid: result.isValid,
      errors: result.errors,
      warnings: result.warnings,
    });

  } catch (error) {
    console.error('Validate API error:', error);
    
    return NextResponse.json({
      isValid: false,
      errors: [{
        ruleId: 'server_error',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      }],
    }, { status: 500 });
  }
}

// =============================================================================
// GET HANDLER (Method not allowed)
// =============================================================================

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    success: false,
    error: 'Method not allowed. Use POST to validate responses.',
  }, { status: 405 });
}
