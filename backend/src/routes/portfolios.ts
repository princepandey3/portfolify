import { Router } from 'express';
import { portfolioStore } from '../services/portfolioStore.js';
import { AppError } from '../utils/appError.js';

export const portfoliosRouter = Router();

portfoliosRouter.get('/', (_req, res) => {
  const items = portfolioStore.listAll().map((record) => ({
    id: record.id,
    handle: record.handle,
    name: record.portfolio.name,
    role: record.portfolio.role,
    createdAt: record.createdAt,
    extractedSections: record.meta.extractedSections,
  }));
  res.json({ portfolios: items });
});

portfoliosRouter.get('/:idOrHandle', (req, res, next) => {
  const { idOrHandle } = req.params;
  const record = portfolioStore.getByIdOrHandle(idOrHandle);
  if (!record) {
    next(new AppError(`Portfolio "${idOrHandle}" was not found.`, 404, 'PORTFOLIO_NOT_FOUND'));
    return;
  }
  res.json(record);
});
