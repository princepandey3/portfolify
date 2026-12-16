import { Router } from 'express';
import multer from 'multer';
import { ALEX_SHARMA_SAMPLE_PORTFOLIO } from '../data/samplePortfolio.js';
import { extractStructuredPortfolio } from '../services/llmExtractor.js';
import { extractPdfContent } from '../services/pdfExtractor.js';
import { computeExtractedSections, portfolioStore } from '../services/portfolioStore.js';
import { AppError } from '../utils/appError.js';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === 'application/pdf';
    const isPdfExt = file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdfMime && !isPdfExt) {
      cb(new AppError('Only PDF files (.pdf) are supported.', 400, 'UNSUPPORTED_FILE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

export const resumesRouter = Router();

resumesRouter.post('/upload', upload.single('resume'), async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      throw new AppError('No resume PDF file was uploaded. Please attach a file under field "resume".', 400, 'MISSING_FILE');
    }

    const extracted = await extractPdfContent(file.buffer);
    const { portfolio, parserMode } = await extractStructuredPortfolio(
      extracted,
      file.originalname,
      file.size,
    );

    const extractedSections = computeExtractedSections(portfolio);
    const record = portfolioStore.save(portfolio, {
      parserMode,
      pageCount: extracted.pageCount,
      extractedSections,
    });

    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
});

resumesRouter.post('/sample', (_req, res) => {
  const existing = portfolioStore.getByIdOrHandle('sample-alex-sharma');
  if (existing) {
    res.json(existing);
    return;
  }

  const record = portfolioStore.save(ALEX_SHARMA_SAMPLE_PORTFOLIO, {
    parserMode: 'deterministic',
    pageCount: 1,
    extractedSections: computeExtractedSections(ALEX_SHARMA_SAMPLE_PORTFOLIO),
  });
  res.json(record);
});
