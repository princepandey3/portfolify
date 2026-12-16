import React, { useCallback, useEffect, useState } from 'react';
import { ALEX_SHARMA_PORTFOLIO } from '../data/alexSharmaPortfolio';
import {
  fetchPortfolioById,
  fetchSamplePortfolio,
  uploadResumePdf,
  type ExtractionMeta,
} from '../services/api';
import type { PortfolioData } from '../types/portfolio';
import { formatFileSize } from '../utils/formatters';
import { PortfolioContext, type UploadStatus } from './usePortfolio';

const STORAGE_KEY = 'portifolify_active_state_v2';

interface PersistedState {
  portfolio: PortfolioData;
  portfolioId: string | null;
  extractionMeta: ExtractionMeta | null;
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as PersistedState;
      }
    } catch {
      // Ignore storage read errors
    }
    return {
      portfolio: ALEX_SHARMA_PORTFOLIO,
      portfolioId: 'sample-alex-sharma',
      extractionMeta: null,
    };
  });

  const [uploadStatus, setUploadStatus] = useState<UploadStatus>('idle');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pendingFileMeta, setPendingFileMeta] = useState<{ name: string; sizeLabel: string } | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [state]);

  const startSampleGeneration = useCallback(async () => {
    setUploadStatus('uploading');
    setUploadError(null);
    setPendingFileMeta({ name: 'Alex_Sharma_Resume.pdf', sizeLabel: '1.8 MB' });

    try {
      const result = await fetchSamplePortfolio();
      setState({
        portfolio: result.portfolio,
        portfolioId: result.id,
        extractionMeta: result.meta,
      });
      setUploadStatus('ready');
    } catch {
      // Graceful fallback to local sample data if backend is offline during static preview
      setState({
        portfolio: ALEX_SHARMA_PORTFOLIO,
        portfolioId: 'sample-alex-sharma',
        extractionMeta: {
          parserMode: 'deterministic',
          pageCount: 1,
          extractedSections: ['about', 'experience', 'education', 'skills', 'projects', 'certifications', 'contact'],
        },
      });
      setUploadStatus('ready');
    }
  }, []);

  const startFileUpload = useCallback(async (file: File) => {
    setUploadStatus('uploading');
    setUploadError(null);
    setPendingFileMeta({
      name: file.name,
      sizeLabel: formatFileSize(file.size),
    });

    try {
      const result = await uploadResumePdf(file);
      setState({
        portfolio: result.portfolio,
        portfolioId: result.id,
        extractionMeta: result.meta,
      });
      setUploadStatus('ready');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to process resume on the server. Please verify the backend is running.';
      setUploadError(message);
      setUploadStatus('error');
    }
  }, []);

  const loadPortfolioByHandle = useCallback(async (idOrHandle: string): Promise<boolean> => {
    try {
      const result = await fetchPortfolioById(idOrHandle);
      setState({
        portfolio: result.portfolio,
        portfolioId: result.id,
        extractionMeta: result.meta,
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetUploadState = useCallback(() => {
    setUploadStatus('idle');
    setUploadError(null);
    setPendingFileMeta(null);
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        portfolio: state.portfolio,
        portfolioId: state.portfolioId,
        extractionMeta: state.extractionMeta,
        uploadStatus,
        uploadError,
        pendingFileMeta,
        startSampleGeneration,
        startFileUpload,
        loadPortfolioByHandle,
        resetUploadState,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}
