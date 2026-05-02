import path from 'path';

export const SUPPORTED_DOCUMENT_EXTENSIONS = new Set([
  '.pdf',
  '.txt',
  '.md',
  '.csv',
  '.json',
  '.html',
  '.htm',
  '.xml',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

export const SUPPORTED_DOCUMENT_MIME_TYPES = new Set([
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
  'text/html',
  'application/json',
  'application/xml',
  'text/xml',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/octet-stream',
  'application/rtf',
  'text/rtf',
]);

export const TEXT_DOCUMENT_EXTENSIONS = new Set([
  '.txt',
  '.md',
  '.csv',
  '.json',
  '.html',
  '.htm',
  '.xml',
]);

export const SUPPORTED_DOCUMENT_ACCEPT = [
  '.pdf',
  '.txt',
  '.md',
  '.csv',
  '.json',
  '.html',
  '.xml',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
].join(',');

export const getFileExtension = (fileName = '') => path.extname(fileName).toLowerCase();

const EXTENSION_TO_MIME_TYPE = {
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.csv': 'text/csv',
  '.json': 'application/json',
  '.html': 'text/html',
  '.htm': 'text/html',
  '.xml': 'application/xml',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

export const resolveDocumentMimeType = ({ mimetype = '', originalname = '' } = {}) => {
  const extension = getFileExtension(originalname);

  if (mimetype && mimetype !== 'application/octet-stream') {
    return mimetype;
  }

  return EXTENSION_TO_MIME_TYPE[extension] || mimetype;
};

export const isSupportedDocumentFile = ({ mimetype = '', originalname = '' } = {}) => {
  const extension = getFileExtension(originalname);

  return SUPPORTED_DOCUMENT_MIME_TYPES.has(mimetype) || SUPPORTED_DOCUMENT_EXTENSIONS.has(extension);
};
