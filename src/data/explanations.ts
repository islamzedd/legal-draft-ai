/**
 * Explanations Index File
 * Combines both explanation parts into a single exportable module
 */

import explanationsPart1 from './explanations-part1.json';
import explanationsPart2 from './explanations-part2.json';

export interface Explanation {
  promptId: number;
  title: string;
  summary: string;
  details: string;
  marketNorm?: string;
  validation?: string;
  warnings?: {
    aggressive?: string;
    friendly?: string;
  };
}

export interface ExplanationsData {
  version: string;
  documentType: string;
  explanations: Explanation[];
}

// Combine both parts
const allExplanations: Explanation[] = [
  ...explanationsPart1.explanations,
  ...explanationsPart2.explanations,
];

// Export combined data
export const explanationsData: ExplanationsData = {
  version: '1.0',
  documentType: 'SHA',
  explanations: allExplanations,
};

// Helper function to get explanation by prompt ID
export function getExplanation(promptId: number): Explanation | undefined {
  return allExplanations.find((exp) => exp.promptId === promptId);
}

// Helper function to get all explanations
export function getAllExplanations(): Explanation[] {
  return allExplanations;
}

// Export default
export default explanationsData;
