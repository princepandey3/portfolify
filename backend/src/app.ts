import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { portfoliosRouter } from './routes/portfolios.js';
import { resumesRouter } from './routes/resumes.js';
import { AppError } from './utils/appError.js';

export function createApp() {
  const app = express();

  const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:4173')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  const isOriginAllowed = (origin: string): boolean => {
    const normalized = origin.replace(/\/+$/, '');
    return allowedOrigins.some((pattern) => {
      if (pattern === '*') return true;
      if (pattern.includes('*')) {
        const regex = new RegExp(
          `^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`,
        );
        return regex.test(normalized);
      }
      return pattern === normalized;
    });
  };

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || isOriginAllowed(origin)) {
          callback(null, true);
          return;
        }
        callback(new AppError('Origin not allowed by CORS', 403, 'CORS_FORBIDDEN'));
      },
    }),
  );

  app.use(express.json());

  app.get('/', (_req, res) => {
    res.json({
      service: 'Portfolify API',
      status: 'ok',
      endpoints: {
        health: '/api/health',
        uploadResume: 'POST /api/resumes/upload',
        sampleResume: 'POST /api/resumes/sample',
        portfolios: '/api/portfolios',
      },
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      llmEnabled: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.use('/api/resumes', resumesRouter);
  app.use('/api/portfolios', portfoliosRouter);

  app.use((_req, res) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Endpoint not found.',
      },
    });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      const statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'File exceeds the 10 MB size limit.'
          : `Upload error: ${err.message}`;
      res.status(statusCode).json({ error: { code: err.code, message } });
      return;
    }

    if (err instanceof AppError) {
      res.status(err.statusCode).json({
        error: {
          code: err.code,
          message: err.message,
        },
      });
      return;
    }

    console.error('[Portfolify API Error]', err);
    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred while processing your request.',
      },
    });
  });

  return app;
}
