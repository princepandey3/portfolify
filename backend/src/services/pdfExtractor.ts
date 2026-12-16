import { AppError } from '../utils/appError.js';

export interface ExtractedPdfContent {
  lines: string[];
  rawText: string;
  links: string[];
  pageCount: number;
}

interface PdfTextItem {
  str: string;
  transform: number[];
}

interface PdfAnnotation {
  url?: string;
}

export function isPdfBuffer(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

export async function extractPdfContent(buffer: Buffer): Promise<ExtractedPdfContent> {
  if (!isPdfBuffer(buffer)) {
    throw new AppError(
      'Invalid file content. Please upload a valid PDF document.',
      400,
      'INVALID_PDF_FORMAT',
    );
  }

  try {
    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      useWorkerFetch: false,
      verbosity: 0,
    });

    const doc = await loadingTask.promise;
    const allLines: string[] = [];
    const linkSet = new Set<string>();

    for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
      const page = await doc.getPage(pageNum);

      // Extract hyperlink annotations (e.g. GitHub, LinkedIn, mailto, live demo links)
      const annotations = (await page.getAnnotations()) as PdfAnnotation[];
      for (const ann of annotations) {
        if (ann.url && typeof ann.url === 'string') {
          linkSet.add(ann.url.trim());
        }
      }

      const content = await page.getTextContent();
      const rows: Array<{ y: number; items: Array<{ x: number; text: string }> }> = [];

      for (const rawItem of content.items) {
        if (!('str' in rawItem) || !('transform' in rawItem)) continue;
        const item = rawItem as PdfTextItem;
        const text = item.str;
        if (!text || !text.trim()) continue;

        const x = item.transform[4];
        const y = item.transform[5];

        let row = rows.find((r) => Math.abs(r.y - y) <= 3);
        if (!row) {
          row = { y, items: [] };
          rows.push(row);
        }
        row.items.push({ x, text });
      }

      // PDF coordinates have origin at bottom-left, so sort descending by Y, ascending by X
      rows.sort((a, b) => b.y - a.y);
      for (const row of rows) {
        row.items.sort((a, b) => a.x - b.x);
        const line = row.items
          .map((it) => it.text)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (line) {
          allLines.push(line);
        }
      }
    }

    return {
      lines: allLines,
      rawText: allLines.join('\n'),
      links: Array.from(linkSet),
      pageCount: doc.numPages,
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(
      'Unable to parse the uploaded PDF. Ensure the file is not corrupted or password-protected.',
      422,
      'PDF_PARSE_FAILED',
    );
  }
}
