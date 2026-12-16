import { createContext, useContext } from 'react';
import type React from 'react';
import type { PortfolioData } from '../types/portfolio';

export interface PortfolioContextValue {
  portfolio: PortfolioData;
  isParsing: boolean;
  loadSamplePortfolio: () => void;
  processResumeFile: (file: File) => Promise<void>;
  setPortfolio: React.Dispatch<React.SetStateAction<PortfolioData>>;
}

export const PortfolioContext = createContext<PortfolioContextValue | undefined>(undefined);

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return ctx;
}
