/**
 * PDF Converter
 * 
 * Converts DOCX documents to PDF using LibreOffice in headless mode.
 * LibreOffice must be installed on the server for this to work.
 * 
 * Installation:
 * - Windows: Install LibreOffice, ensure soffice.exe is in PATH
 * - Linux: apt-get install libreoffice
 * - macOS: brew install libreoffice
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

const execAsync = promisify(exec);
const fsWriteFile = promisify(fs.writeFile);
const fsReadFile = promisify(fs.readFile);
const fsUnlink = promisify(fs.unlink);
const fsMkdir = promisify(fs.mkdir);

// =============================================================================
// TYPES
// =============================================================================

export interface ConversionResult {
  success: boolean;
  buffer?: Buffer;
  filename?: string;
  error?: string;
}

export interface ConversionOptions {
  timeout?: number;  // Timeout in milliseconds
  keepTemp?: boolean;  // Keep temporary files for debugging
}

// =============================================================================
// LIBREOFFICE PATHS
// =============================================================================

/**
 * Gets the LibreOffice executable path based on OS
 */
function getLibreOfficePath(): string {
  const platform = os.platform();
  
  switch (platform) {
    case 'win32':
      // Common Windows installation paths
      const windowsPaths = [
        'C:\\Program Files\\LibreOffice\\program\\soffice.exe',
        'C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe',
        'soffice', // Try PATH
      ];
      return windowsPaths[0];
      
    case 'darwin':
      return '/Applications/LibreOffice.app/Contents/MacOS/soffice';
      
    case 'linux':
    default:
      return 'soffice';
  }
}

// =============================================================================
// TEMP FILE MANAGEMENT
// =============================================================================

/**
 * Creates a unique temporary directory
 */
async function createTempDir(): Promise<string> {
  const tempBase = os.tmpdir();
  const uniqueDir = path.join(tempBase, `legaldraft_${Date.now()}_${Math.random().toString(36).slice(2)}`);
  await fsMkdir(uniqueDir, { recursive: true });
  return uniqueDir;
}

/**
 * Cleans up temporary files and directory
 */
async function cleanupTempFiles(tempDir: string, files: string[]): Promise<void> {
  for (const file of files) {
    try {
      await fsUnlink(file);
    } catch {
      // Ignore errors during cleanup
    }
  }
  
  try {
    await fs.promises.rmdir(tempDir);
  } catch {
    // Ignore errors during cleanup
  }
}

// =============================================================================
// MAIN CONVERSION FUNCTION
// =============================================================================

/**
 * Converts a DOCX buffer to PDF using LibreOffice
 */
export async function convertToPdf(
  docxBuffer: Buffer,
  inputFilename: string,
  options: ConversionOptions = {}
): Promise<ConversionResult> {
  const timeout = options.timeout || 60000; // Default 60 seconds
  const keepTemp = options.keepTemp || false;
  
  let tempDir: string | null = null;
  let inputPath: string | null = null;
  let outputPath: string | null = null;
  
  try {
    // Create temp directory
    tempDir = await createTempDir();
    
    // Write DOCX to temp file
    inputPath = path.join(tempDir, inputFilename);
    await fsWriteFile(inputPath, docxBuffer);
    
    // Get LibreOffice path
    const soffice = getLibreOfficePath();
    
    // Build conversion command
    const command = buildConversionCommand(soffice, inputPath, tempDir);
    
    // Execute conversion
    await execWithTimeout(command, timeout);
    
    // Read PDF output
    const pdfFilename = inputFilename.replace(/\.docx$/i, '.pdf');
    outputPath = path.join(tempDir, pdfFilename);
    
    // Check if PDF was created
    if (!fs.existsSync(outputPath)) {
      throw new Error('PDF file was not created. LibreOffice may not be installed.');
    }
    
    const pdfBuffer = await fsReadFile(outputPath);
    
    return {
      success: true,
      buffer: pdfBuffer,
      filename: pdfFilename,
    };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    return {
      success: false,
      error: `PDF conversion failed: ${errorMessage}`,
    };
    
  } finally {
    // Cleanup temp files
    if (tempDir && !keepTemp) {
      const filesToClean: string[] = [];
      if (inputPath) filesToClean.push(inputPath);
      if (outputPath) filesToClean.push(outputPath);
      await cleanupTempFiles(tempDir, filesToClean);
    }
  }
}

/**
 * Builds the LibreOffice conversion command
 */
function buildConversionCommand(
  soffice: string,
  inputPath: string,
  outputDir: string
): string {
  // LibreOffice headless conversion command
  const args = [
    '--headless',
    '--convert-to', 'pdf',
    '--outdir', `"${outputDir}"`,
    `"${inputPath}"`,
  ];
  
  return `"${soffice}" ${args.join(' ')}`;
}

/**
 * Executes a command with timeout
 */
async function execWithTimeout(
  command: string,
  timeout: number
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = exec(command, { timeout }, (error, stdout, stderr) => {
      if (error) {
        reject(error);
      } else {
        resolve({ stdout, stderr });
      }
    });
    
    // Handle timeout
    setTimeout(() => {
      child.kill();
      reject(new Error(`Conversion timed out after ${timeout}ms`));
    }, timeout);
  });
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Checks if LibreOffice is available
 */
export async function isLibreOfficeAvailable(): Promise<boolean> {
  try {
    const soffice = getLibreOfficePath();
    const command = `"${soffice}" --version`;
    await execAsync(command);
    return true;
  } catch {
    return false;
  }
}

/**
 * Gets LibreOffice version if available
 */
export async function getLibreOfficeVersion(): Promise<string | null> {
  try {
    const soffice = getLibreOfficePath();
    const { stdout } = await execAsync(`"${soffice}" --version`);
    return stdout.trim();
  } catch {
    return null;
  }
}
