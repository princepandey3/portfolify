import { createContext, useContext } from 'react';
import type { ExtractionMeta } from '../services/api';
import type { PortfolioData } from '../types/portfolio';

export type UploadStatus = 'idle' | 'uploading' | 'ready' | 'error';

export interface PortfolioContextValue {
  portfolio: PortfolioData;
  portfolioId: string | null;
  extractionMeta: ExtractionMeta | null;
  uploadStatus: UploadStatus;
  uploadError: string | null;
  pendingFileMeta: { name: string; sizeLabel: string } | null;
  startSampleGeneration: () => Promise<void>;
  startFileUpload: (file: File) => Promise<void>;
  loadPortfolioByHandle: (idOrHandle: string) => Promise<boolean>;
  resetUploadState: () => void;
}

export const PortfolioContext = createContext<PortfolioContextValue | undefined>(undefined);

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return ctx;
}
