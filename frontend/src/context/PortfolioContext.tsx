import React, { useEffect, useState } from 'react';
import { ALEX_SHARMA_PORTFOLIO } from '../data/alexSharmaPortfolio';
import type { PortfolioData } from '../types/portfolio';
import { parsePdfResume } from '../utils/resumeParser';
import { PortfolioContext } from './usePortfolio';

const STORAGE_KEY = 'portifolify_active_portfolio_v1';

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [portfolio, setPortfolio] = useState<PortfolioData>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as PortfolioData;
      }
    } catch {
      // Ignore storage read errors
    }
    return ALEX_SHARMA_PORTFOLIO;
  });

  const [isParsing, setIsParsing] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(portfolio));
    } catch {
      // Ignore storage write errors
    }
  }, [portfolio]);

  const loadSamplePortfolio = () => {
    setPortfolio(ALEX_SHARMA_PORTFOLIO);
  };

  const processResumeFile = async (file: File) => {
    setIsParsing(true);
    try {
      if (file.name.toLowerCase().includes('alex_sharma')) {
        setPortfolio({
          ...ALEX_SHARMA_PORTFOLIO,
          sourceFile: {
            name: file.name,
            sizeLabel: ALEX_SHARMA_PORTFOLIO.sourceFile?.sizeLabel ?? '1.8 MB',
            isSample: true,
          },
        });
        return;
      }
      const parsed = await parsePdfResume(file);
      setPortfolio(parsed);
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        portfolio,
        isParsing,
        loadSamplePortfolio,
        processResumeFile,
        setPortfolio,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}
