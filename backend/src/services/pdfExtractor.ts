import { AppError } from '../utils/appError.js';

export interface PdfLineLink {
  url: string;
  label?: string;
}

export interface PdfLineMeta {
  text: string;
  links: string[];
  linkDetails: PdfLineLink[];
  isBold: boolean;
}

export interface ExtractedPdfContent {
  lines: string[];
  lineMeta: PdfLineMeta[];
  rawText: string;
  links: string[];
  pageCount: number;
}

interface PdfTextItem {
  str: string;
  transform: number[];
  width?: number;
  fontName?: string;
}

interface PdfAnnotation {
  url?: string;
  rect?: number[];
}

export function isPdfBuffer(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

function cleanPdfSpacing(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\s+([.,;:])/g, '$1')
    .trim();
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
    const allLineMeta: PdfLineMeta[] = [];
    const linkSet = new Set<string>();

    for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
      const page = await doc.getPage(pageNum);

      // Extract hyperlink annotations along with their X/Y bounding range
      const rawAnnotations = (await page.getAnnotations()) as PdfAnnotation[];
      const pageLinks: Array<{ url: string; xMin: number; xMax: number; yMin: number; yMax: number }> = [];
      for (const ann of rawAnnotations) {
        if (ann.url && typeof ann.url === 'string') {
          const cleanUrl = ann.url.trim();
          linkSet.add(cleanUrl);
          if (Array.isArray(ann.rect) && ann.rect.length === 4) {
            const xMin = Math.min(ann.rect[0], ann.rect[2]);
            const xMax = Math.max(ann.rect[0], ann.rect[2]);
            const yMin = Math.min(ann.rect[1], ann.rect[3]);
            const yMax = Math.max(ann.rect[1], ann.rect[3]);
            pageLinks.push({ url: cleanUrl, xMin, xMax, yMin, yMax });
          }
        }
      }

      const content = await page.getTextContent();
      const styles = (content as { styles?: Record<string, { fontFamily?: string }> }).styles ?? {};

      const rows: Array<{
        y: number;
        items: Array<{ x: number; width: number; text: string; isBold: boolean }>;
      }> = [];

      for (const rawItem of content.items) {
        if (!('str' in rawItem) || !('transform' in rawItem)) continue;
        const item = rawItem as PdfTextItem;
        const text = item.str;
        if (!text || !text.trim()) continue;

        const x = item.transform[4];
        const y = item.transform[5];
        const width = typeof item.width === 'number' ? item.width : 0;
        const fontName = item.fontName || '';
        const fontFamily = styles[fontName]?.fontFamily || '';
        const isBold = /bold|bx\d*|black|heavy|semibold|demi/i.test(`${fontName} ${fontFamily}`);

        let row = rows.find((r) => Math.abs(r.y - y) <= 3);
        if (!row) {
          row = { y, items: [] };
          rows.push(row);
        }
        row.items.push({ x, width, text, isBold });
      }

      // PDF coordinates have origin at bottom-left, so sort descending by Y, ascending by X
      rows.sort((a, b) => b.y - a.y);
      for (const row of rows) {
        row.items.sort((a, b) => a.x - b.x);

        let line = '';
        let boldChars = 0;
        let totalChars = 0;

        for (let i = 0; i < row.items.length; i += 1) {
          const item = row.items[i];
          const trimmed = item.text.trim();
          totalChars += trimmed.length;
          if (item.isBold) boldChars += trimmed.length;

          if (i === 0) {
            line = item.text;
          } else {
            const prev = row.items[i - 1];
            const gap = item.x - (prev.x + prev.width);
            // Large horizontal gap indicates right-aligned column metadata (dates/locations/links)
            if (gap > 28 && !line.trimEnd().endsWith('|') && !line.trimEnd().endsWith('·')) {
              line = `${line.trimEnd()} | ${item.text.trimStart()}`;
            } else {
              line = `${line} ${item.text}`;
            }
          }
        }

        const cleaned = cleanPdfSpacing(line);
        if (cleaned) {
          const matchingAnns = pageLinks
            .filter((lnk) => {
              // PDF text baseline sits inside [yMin, yMax] (or slightly above yMin for descenders)
              const withinY = row.y >= lnk.yMin - 1 && row.y <= lnk.yMax + 1;
              if (!withinY) return false;
              // Require horizontal overlap with at least one text item on this row
              return row.items.some((it) => {
                const itEnd = it.x + Math.max(it.width, 4);
                return itEnd >= lnk.xMin && it.x <= lnk.xMax;
              });
            })
            .sort((a, b) => a.xMin - b.xMin);

          const seenUrls = new Set<string>();
          const linkDetails: PdfLineLink[] = [];
          for (const lnk of matchingAnns) {
            if (seenUrls.has(lnk.url)) continue;
            seenUrls.add(lnk.url);

            const overlappingText = row.items
              .filter((it) => {
                const itEnd = it.x + Math.max(it.width, 4);
                return itEnd >= lnk.xMin && it.x <= lnk.xMax;
              })
              .map((it) => it.text.trim())
              .join(' ')
              .replace(/^[•●▪◦‣\-*>|·\s]+|[|·.,;:\s]+$/g, '')
              .trim();

            linkDetails.push({
              url: lnk.url,
              label: overlappingText && overlappingText.length <= 48 ? overlappingText : undefined,
            });
          }

          allLines.push(cleaned);
          allLineMeta.push({
            text: cleaned,
            links: linkDetails.map((d) => d.url),
            linkDetails,
            isBold: totalChars > 0 && boldChars / totalChars >= 0.45,
          });
        }
      }
    }

    return {
      lines: allLines,
      lineMeta: allLineMeta,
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
