/**
 * Document Generation API Route
 * 
 * POST /api/generate
 * 
 * Generates a Shareholder Agreement document based on user responses.
 * Returns the document as a downloadable file.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { assembleDocument } from '@/lib/documentAssembler';
import { generateDocx } from '@/lib/docxGenerator';
import { convertToPdf, isLibreOfficeAvailable } from '@/lib/pdfConverter';
import { validateAll } from '@/lib/validationService';
import type { Perspective, Stance, WizardResponses } from '@/types';
import { 
  createAppError, 
  type ErrorCode 
} from '@/lib/errors/errorCodes';

// =============================================================================
// ERROR RESPONSE HELPER
// =============================================================================

function errorResponse(
  code: ErrorCode,
  message: string,
  status: number,
  details?: Record<string, unknown>
): NextResponse {
  const appError = createAppError(code, message);
  return NextResponse.json({
    success: false,
    error: appError.userMessage,
    code: appError.code,
    retryable: appError.retryable,
    ...details,
  }, { status });
}

// =============================================================================
// REQUEST VALIDATION SCHEMA
// =============================================================================

const generateRequestSchema = z.object({
  responses: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean(), z.array(z.string())])
  ),
  perspective: z.enum(['founder', 'investor']),
  globalStance: z.enum(['aggressive', 'balanced', 'friendly']),
  stanceOverrides: z.record(
    z.string(),
    z.enum(['aggressive', 'balanced', 'friendly'])
  ).optional(),
  outputFormat: z.enum(['docx', 'pdf']),
});

// =============================================================================
// POST HANDLER
// =============================================================================

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Parse request body
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return errorResponse('INVALID_REQUEST', 'Invalid JSON in request body', 400);
    }
    
    // Validate request schema
    const validationResult = generateRequestSchema.safeParse(body);
    
    if (!validationResult.success) {
      return errorResponse(
        'VALIDATION_ERROR',
        validationResult.error.message,
        400,
        { details: validationResult.error.flatten() }
      );
    }

    const { responses, perspective, globalStance, stanceOverrides, outputFormat } = validationResult.data;

    // Convert responses to WizardResponses type
    const wizardResponses: WizardResponses = {};
    for (const [key, value] of Object.entries(responses)) {
      wizardResponses[parseInt(key)] = value;
    }

    // Convert stanceOverrides keys to numbers
    const numericOverrides: Record<number, Stance> = {};
    if (stanceOverrides) {
      for (const [key, value] of Object.entries(stanceOverrides)) {
        numericOverrides[parseInt(key)] = value;
      }
    }

    // Validate all responses (business logic validation)
    const validation = validateAll(wizardResponses);
    
    if (!validation.isValid && validation.errors.length > 0) {
      // Log for debugging but don't block - allow partial documents
      console.warn('Validation warnings:', validation.errors);
    }

    // Assemble document data
    const assemblyResult = assembleDocument(
      wizardResponses,
      perspective as Perspective,
      globalStance as Stance,
      numericOverrides
    );

    if (!assemblyResult.success || !assemblyResult.data) {
      return errorResponse(
        'GENERATION_ERROR',
        assemblyResult.errors.join(', '),
        500
      );
    }

    // Generate DOCX
    const docxResult = generateDocx(assemblyResult.data);

    if (!docxResult.success || !docxResult.buffer) {
      return errorResponse(
        'GENERATION_ERROR',
        docxResult.error || 'Failed to generate DOCX',
        500
      );
    }

    // Convert to PDF if requested
    if (outputFormat === 'pdf') {
      const pdfAvailable = await isLibreOfficeAvailable();
      
      if (!pdfAvailable) {
        return errorResponse(
          'LIBREOFFICE_NOT_AVAILABLE',
          'PDF conversion requires LibreOffice',
          501
        );
      }

      const pdfResult = await convertToPdf(
        docxResult.buffer,
        docxResult.filename || 'document.docx'
      );

      if (!pdfResult.success || !pdfResult.buffer) {
        return errorResponse(
          'PDF_CONVERSION_ERROR',
          pdfResult.error || 'Failed to convert to PDF',
          500
        );
      }

      // Return PDF
      return new NextResponse(new Uint8Array(pdfResult.buffer), {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${pdfResult.filename}"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    // Return DOCX
    return new NextResponse(new Uint8Array(docxResult.buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${docxResult.filename}"`,
        'Cache-Control': 'no-store',
      },
    });

  } catch (error) {
    console.error('Generate API error:', error);
    
    return errorResponse(
      'UNKNOWN_ERROR',
      error instanceof Error ? error.message : 'Unknown error occurred',
      500
    );
  }
}

// =============================================================================
// GET HANDLER (Method not allowed)
// =============================================================================

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    success: false,
    error: 'Method not allowed. Use POST to generate documents.',
  }, { status: 405 });
}
