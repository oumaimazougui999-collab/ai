import fs from 'fs/promises';
import { extractTextFromPDF } from './pdfParser.js';
import { extractTextFromUploadedFile } from './geminiService.js';
import { extractTextFromOfficeDocument } from './officeParser.js';
import { TEXT_DOCUMENT_EXTENSIONS, getFileExtension, resolveDocumentMimeType } from './documentTypes.js';

const OFFICE_DOCUMENT_EXTENSIONS = new Set(['.docx', '.pptx']);

const normalizeExtractedText = (text = '') => text
  .replace(/\r\n/g, '\n')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

const readPlainTextDocument = async (filePath) => {
  const text = await fs.readFile(filePath, 'utf8');

  return {
    text,
    numPages: 1,
  };
};

export const extractTextFromDocument = async (filePath, { mimeType = '', originalName = '' } = {}) => {
  const extension = getFileExtension(originalName);
  const normalizedMimeType = resolveDocumentMimeType({
    mimetype: mimeType,
    originalname: originalName,
  });
  let result;

  if (normalizedMimeType === 'application/pdf' || extension === '.pdf') {
    result = await extractTextFromPDF(filePath);
  } else if (OFFICE_DOCUMENT_EXTENSIONS.has(extension)) {
    result = await extractTextFromOfficeDocument(filePath, extension);
  } else if (TEXT_DOCUMENT_EXTENSIONS.has(extension) || normalizedMimeType.startsWith('text/')) {
    result = await readPlainTextDocument(filePath);
  } else {
    result = await extractTextFromUploadedFile(filePath, normalizedMimeType, originalName);
  }

  const text = normalizeExtractedText(result?.text || '');

  if (!text) {
    throw new Error('No readable text could be extracted from this document');
  }

  return {
    ...result,
    text,
  };
};
