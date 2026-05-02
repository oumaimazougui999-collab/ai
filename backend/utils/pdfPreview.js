import fs from 'fs/promises';
import path from 'path';

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 48;
const MARGIN_TOP = 64;
const MARGIN_BOTTOM = 56;
const FONT_SIZE = 11;
const TITLE_FONT_SIZE = 18;
const LINE_HEIGHT = 16;
const TITLE_GAP = 28;
const MAX_CHARS_PER_LINE = 82;

const escapePdfText = (value = '') => value
  .replace(/\\/g, '\\\\')
  .replace(/\(/g, '\\(')
  .replace(/\)/g, '\\)')
  .replace(/\r/g, '');

const normalizeText = (text = '') => text
  .replace(/\r\n/g, '\n')
  .replace(/\t/g, '    ')
  .replace(/\u0000/g, '')
  .trim();

const wrapParagraph = (paragraph) => {
  if (!paragraph) {
    return [''];
  }

  const words = paragraph.split(/\s+/).filter(Boolean);
  const lines = [];
  let currentLine = '';

  words.forEach((word) => {
    const candidate = currentLine ? `${currentLine} ${word}` : word;

    if (candidate.length <= MAX_CHARS_PER_LINE) {
      currentLine = candidate;
      return;
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    if (word.length <= MAX_CHARS_PER_LINE) {
      currentLine = word;
      return;
    }

    for (let index = 0; index < word.length; index += MAX_CHARS_PER_LINE) {
      const chunk = word.slice(index, index + MAX_CHARS_PER_LINE);
      if (chunk.length === MAX_CHARS_PER_LINE) {
        lines.push(chunk);
      } else {
        currentLine = chunk;
      }
    }
  });

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines.length ? lines : [''];
};

const buildWrappedLines = (title, text) => {
  const paragraphs = normalizeText(text).split('\n');
  const lines = [{ text: title || 'Document Preview', type: 'title' }, { text: '', type: 'spacer' }];

  paragraphs.forEach((paragraph) => {
    if (!paragraph.trim()) {
      lines.push({ text: '', type: 'spacer' });
      return;
    }

    wrapParagraph(paragraph).forEach((line) => {
      lines.push({ text: line, type: 'body' });
    });
  });

  return lines;
};

const paginateLines = (lines) => {
  const pages = [];
  const usableHeight = PAGE_HEIGHT - MARGIN_TOP - MARGIN_BOTTOM;
  let currentPage = [];
  let remainingHeight = usableHeight;

  lines.forEach((line) => {
    const lineHeight = line.type === 'title' ? TITLE_GAP : LINE_HEIGHT;

    if (currentPage.length > 0 && remainingHeight < lineHeight) {
      pages.push(currentPage);
      currentPage = [];
      remainingHeight = usableHeight;
    }

    currentPage.push(line);
    remainingHeight -= lineHeight;
  });

  if (currentPage.length > 0) {
    pages.push(currentPage);
  }

  return pages.length ? pages : [[{ text: 'Preview unavailable.', type: 'body' }]];
};

const buildPageStream = (pageLines) => {
  let y = PAGE_HEIGHT - MARGIN_TOP;
  const commands = ['BT'];

  pageLines.forEach((line) => {
    if (line.type === 'title') {
      commands.push(`/F2 ${TITLE_FONT_SIZE} Tf`);
    } else {
      commands.push(`/F1 ${FONT_SIZE} Tf`);
    }

    commands.push(`1 0 0 1 ${MARGIN_X} ${y.toFixed(2)} Tm`);
    commands.push(`(${escapePdfText(line.text)}) Tj`);
    y -= line.type === 'title' ? TITLE_GAP : LINE_HEIGHT;
  });

  commands.push('ET');
  return commands.join('\n');
};

export const createPdfPreviewFromText = async ({ text, title, outputPath }) => {
  const lines = buildWrappedLines(title, text);
  const pages = paginateLines(lines);
  const objects = [];

  const addObject = (content) => {
    objects.push(content);
    return objects.length;
  };

  const fontObjectId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const boldFontObjectId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  const pageObjectIds = [];

  pages.forEach((pageLines) => {
    const stream = buildPageStream(pageLines);
    const streamBuffer = Buffer.from(stream, 'utf8');
    const contentObjectId = addObject(`<< /Length ${streamBuffer.length} >>\nstream\n${stream}\nendstream`);
    const pageObjectId = addObject(`<< /Type /Page /Parent PAGES_ID 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${fontObjectId} 0 R /F2 ${boldFontObjectId} 0 R >> >> /Contents ${contentObjectId} 0 R >>`);
    pageObjectIds.push(pageObjectId);
  });

  const pagesObjectId = addObject(`<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjectIds.length} >>`);
  const catalogObjectId = addObject(`<< /Type /Catalog /Pages ${pagesObjectId} 0 R >>`);

  pageObjectIds.forEach((pageObjectId) => {
    objects[pageObjectId - 1] = objects[pageObjectId - 1].replace('PAGES_ID', String(pagesObjectId));
  });

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  objects.forEach((objectContent, index) => {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += `${index + 1} 0 obj\n${objectContent}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';

  for (let index = 1; index < offsets.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogObjectId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, pdf, 'utf8');
};
