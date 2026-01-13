/**
 * DOCX Generator
 * 
 * Generates DOCX documents using docxtemplater and PizZip.
 * This is the final step that produces the actual document file.
 * 
 * CRITICAL: Document must be:
 * - Professionally formatted
 * - 100% accurate cross-references
 * - Complete (28 pages for SHA)
 * - Ready to sign
 */

import Docxtemplater from 'docxtemplater';
import PizZip from 'pizzip';
import { DocumentData } from './documentAssembler';
import { resolveAllReferences } from './crossRefResolver';
import { getTemplate, extractClauseContent } from './templateLoader';

// =============================================================================
// TYPES
// =============================================================================

export interface GenerationResult {
  success: boolean;
  buffer?: Buffer;
  filename?: string;
  error?: string;
}

export interface DocxConfig {
  paragraphLoop: boolean;
  linebreaks: boolean;
  delimiters: { start: string; end: string };
}

// =============================================================================
// DEFAULT CONFIGURATION
// =============================================================================

const DEFAULT_CONFIG: DocxConfig = {
  paragraphLoop: true,
  linebreaks: true,
  delimiters: { start: '{', end: '}' },
};

// =============================================================================
// TEMPLATE DATA PREPARATION
// =============================================================================

/**
 * Prepares all data for docxtemplater rendering
 */
export function prepareTemplateData(documentData: DocumentData): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  
  // Document metadata
  data['document_title'] = documentData.documentTitle;
  data['document_date'] = documentData.documentDate;
  
  // Company information
  data['company_name'] = documentData.company_name;
  data['company_number'] = documentData.company_number;
  data['company_address'] = documentData.company_address;
  
  // Party arrays for loops
  data['founders'] = documentData.partyData.founders;
  data['investors'] = documentData.partyData.investors;
  data['founder_count'] = documentData.partyData.founder_count;
  data['investor_count'] = documentData.partyData.investor_count;
  data['founder_signatures'] = documentData.partyData.founder_signatures;
  data['investor_signatures'] = documentData.partyData.investor_signatures;
  
  // Conditions for conditional blocks
  for (const [key, value] of Object.entries(documentData.conditions)) {
    data[key] = value;
  }
  
  // Party existence conditions
  for (const [key, value] of Object.entries(documentData.partyData.conditions)) {
    data[key] = value;
  }
  
  // All placeholders from user responses
  for (const [key, value] of Object.entries(documentData.placeholders)) {
    data[key] = value;
  }
  
  // Resolved variant content
  for (const [clauseId, variant] of Object.entries(documentData.resolvedVariants)) {
    data[`variant_${clauseId}`] = variant.content;
  }
  
  return data;
}

// =============================================================================
// DOCUMENT CONTENT BUILDING
// =============================================================================

/**
 * Builds the complete document content as a string
 */
export function buildDocumentContent(documentData: DocumentData): string {
  const template = getTemplate();
  const sections: string[] = [];
  
  // Title
  sections.push(template.frontMatter.title.text);
  sections.push('');
  
  // Preamble
  sections.push(template.frontMatter.preamble.text);
  sections.push('');
  
  // Parties
  for (const party of template.frontMatter.parties) {
    let partyText = party.template;
    // Replace placeholders
    partyText = partyText.replace('{company_name}', documentData.company_name);
    partyText = partyText.replace('{company_number}', documentData.company_number);
    partyText = partyText.replace('{company_address}', documentData.company_address);
    sections.push(`${party.number} ${partyText}`);
  }
  sections.push(template.frontMatter.partiesClosing.text);
  sections.push('');
  
  // All clauses
  for (const clause of template.clauses) {
    sections.push(extractClauseContent(clause));
    sections.push('');
  }
  
  // Resolve cross-references in final content
  let content = sections.join('\n');
  const result = resolveAllReferences(
    content,
    documentData.clauseMap,
    documentData.scheduleMap
  );
  
  return result.content;
}

// =============================================================================
// DOCX GENERATION (IN-MEMORY)
// =============================================================================

/**
 * Creates a minimal DOCX structure in memory
 * Note: For production, use a template file
 */
export function createMinimalDocx(content: string): PizZip {
  const zip = new PizZip();
  
  // Content Types
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`);
  
  // Relationships
  zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`);
  
  // Document content
  const paragraphs = content.split('\n').map(line => 
    `<w:p><w:r><w:t>${escapeXml(line)}</w:t></w:r></w:p>`
  ).join('');
  
  zip.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${paragraphs}
  </w:body>
</w:document>`);
  
  return zip;
}

/**
 * Escapes XML special characters
 */
function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// =============================================================================
// MAIN GENERATION FUNCTION
// =============================================================================

/**
 * Generates a DOCX document from assembled data
 */
export function generateDocx(documentData: DocumentData): GenerationResult {
  try {
    // Build document content
    const content = buildDocumentContent(documentData);
    
    // Create minimal DOCX structure
    const zip = createMinimalDocx(content);
    
    // Generate buffer
    const buffer = zip.generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    }) as Buffer;
    
    // Generate filename
    const filename = generateFilename(documentData);
    
    return {
      success: true,
      buffer,
      filename,
    };
    
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Generates the document filename according to convention
 */
export function generateFilename(documentData: DocumentData): string {
  const date = new Date().toISOString().split('T')[0];
  const perspective = documentData.perspective === 'founder' ? 'Founder' : 'Investor';
  const companyName = documentData.company_name || 'Company';
  
  // Sanitize company name for filename
  const safeCompanyName = companyName.replace(/[^a-zA-Z0-9]/g, '_');
  
  return `Shareholder_Agreement_${safeCompanyName}_${perspective}_draft_${date}.docx`;
}

// =============================================================================
// TEMPLATE-BASED GENERATION (WITH TEMPLATE FILE)
// =============================================================================

/**
 * Generates DOCX from a template file with data
 * Use this when a DOCX template file is available
 */
export async function generateFromTemplate(
  templateBuffer: Buffer,
  documentData: DocumentData
): Promise<GenerationResult> {
  try {
    // Load template
    const zip = new PizZip(templateBuffer);
    
    // Initialize docxtemplater
    const doc = new Docxtemplater(zip, {
      ...DEFAULT_CONFIG,
      nullGetter: () => '',
    });
    
    // Prepare data
    const data = prepareTemplateData(documentData);
    
    // Render document
    doc.render(data);
    
    // Generate output
    const buffer = doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    }) as Buffer;
    
    const filename = generateFilename(documentData);
    
    return {
      success: true,
      buffer,
      filename,
    };
    
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
