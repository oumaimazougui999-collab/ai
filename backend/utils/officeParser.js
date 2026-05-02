import fs from 'fs/promises';
import zlib from 'zlib';

const CENTRAL_DIRECTORY_SIGNATURE = 0x02014b50;
const LOCAL_FILE_HEADER_SIGNATURE = 0x04034b50;
const END_OF_CENTRAL_DIRECTORY_SIGNATURE = 0x06054b50;

const XML_FILE_PATTERNS = {
  '.docx': [/^word\/document\.xml$/i],
  '.pptx': [/^ppt\/slides\/slide\d+\.xml$/i],
};

const decodeXmlEntities = (value = '') => value
  .replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/&#xA;/gi, '\n')
  .replace(/&#10;/g, '\n')
  .replace(/&#x9;/gi, '\t')
  .replace(/&#9;/g, '\t');

const normalizeOfficeText = (value = '') => value
  .replace(/<w:tab[^>]*\/>/gi, '\t')
  .replace(/<a:tab[^>]*\/>/gi, '\t')
  .replace(/<w:br[^>]*\/>/gi, '\n')
  .replace(/<a:br[^>]*\/>/gi, '\n')
  .replace(/<w:cr[^>]*\/>/gi, '\n')
  .replace(/<\/w:p>/gi, '\n')
  .replace(/<\/a:p>/gi, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/\r\n/g, '\n')
  .replace(/\n{3,}/g, '\n\n')
  .replace(/[ \t]+\n/g, '\n')
  .replace(/\n[ \t]+/g, '\n')
  .trim();

const findEndOfCentralDirectory = (buffer) => {
  const minOffset = Math.max(0, buffer.length - 65557);

  for (let offset = buffer.length - 22; offset >= minOffset; offset -= 1) {
    if (buffer.readUInt32LE(offset) === END_OF_CENTRAL_DIRECTORY_SIGNATURE) {
      return offset;
    }
  }

  throw new Error('Invalid zip archive: end of central directory not found');
};

const readZipEntries = (buffer) => {
  const eocdOffset = findEndOfCentralDirectory(buffer);
  const centralDirectorySize = buffer.readUInt32LE(eocdOffset + 12);
  const centralDirectoryOffset = buffer.readUInt32LE(eocdOffset + 16);
  const entries = [];

  let offset = centralDirectoryOffset;
  const endOffset = centralDirectoryOffset + centralDirectorySize;

  while (offset < endOffset) {
    if (buffer.readUInt32LE(offset) !== CENTRAL_DIRECTORY_SIGNATURE) {
      throw new Error('Invalid zip archive: central directory entry not found');
    }

    const compressionMethod = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const fileNameLength = buffer.readUInt16LE(offset + 28);
    const extraFieldLength = buffer.readUInt16LE(offset + 30);
    const fileCommentLength = buffer.readUInt16LE(offset + 32);
    const localHeaderOffset = buffer.readUInt32LE(offset + 42);
    const fileNameStart = offset + 46;
    const fileNameEnd = fileNameStart + fileNameLength;
    const fileName = buffer.toString('utf8', fileNameStart, fileNameEnd);

    entries.push({
      compressionMethod,
      compressedSize,
      fileName,
      localHeaderOffset,
    });

    offset = fileNameEnd + extraFieldLength + fileCommentLength;
  }

  return entries;
};

const extractEntryText = (buffer, entry) => {
  const localOffset = entry.localHeaderOffset;

  if (buffer.readUInt32LE(localOffset) !== LOCAL_FILE_HEADER_SIGNATURE) {
    throw new Error(`Invalid zip archive: local header missing for ${entry.fileName}`);
  }

  const fileNameLength = buffer.readUInt16LE(localOffset + 26);
  const extraFieldLength = buffer.readUInt16LE(localOffset + 28);
  const dataStart = localOffset + 30 + fileNameLength + extraFieldLength;
  const compressedData = buffer.subarray(dataStart, dataStart + entry.compressedSize);

  if (entry.compressionMethod === 0) {
    return compressedData.toString('utf8');
  }

  if (entry.compressionMethod === 8) {
    return zlib.inflateRawSync(compressedData).toString('utf8');
  }

  throw new Error(`Unsupported zip compression method ${entry.compressionMethod} for ${entry.fileName}`);
};

const getMatchingEntryNames = (entries, extension) => {
  const matchers = XML_FILE_PATTERNS[extension] || [];

  return entries
    .map((entry) => entry.fileName)
    .filter((fileName) => matchers.some((matcher) => matcher.test(fileName)))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
};

export const extractTextFromOfficeDocument = async (filePath, extension) => {
  try {
    const buffer = await fs.readFile(filePath);
    const entries = readZipEntries(buffer);
    const matchingNames = getMatchingEntryNames(entries, extension);

    if (matchingNames.length === 0) {
      throw new Error(`No readable XML content found in ${extension} file`);
    }

    const entryMap = new Map(entries.map((entry) => [entry.fileName, entry]));
    const textParts = matchingNames.map((fileName) => {
      const xml = extractEntryText(buffer, entryMap.get(fileName));
      return normalizeOfficeText(decodeXmlEntities(xml));
    }).filter(Boolean);

    return {
      text: textParts.join('\n\n').trim(),
      numPages: extension === '.pptx' ? Math.max(textParts.length, 1) : 1,
    };
  } catch (error) {
    console.error('Office parsing error:', error);
    throw new Error(`Failed to extract text from ${extension} file`);
  }
};
