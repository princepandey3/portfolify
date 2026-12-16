import type { PortfolioData } from '../types/portfolio';

export interface ExtractionMeta {
  parserMode: 'llm-gemini' | 'deterministic';
  pageCount: number;
  extractedSections: string[];
}

export interface GeneratedPortfolioResponse {
  id: string;
  handle: string;
  createdAt: string;
  meta: ExtractionMeta;
  portfolio: PortfolioData;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '';

async function parseErrorResponse(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: { message?: string }; message?: string };
    return data.error?.message || data.message || `Request failed (${response.status})`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

export async function uploadResumePdf(file: File): Promise<GeneratedPortfolioResponse> {
  const formData = new FormData();
  formData.append('resume', file);

  const response = await fetch(`${API_BASE}/api/resumes/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await parseErrorResponse(response));
  }

  return (await response.json()) as GeneratedPortfolioResponse;
}

export async function fetchSamplePortfolio(): Promise<GeneratedPortfolioResponse> {
  const response = await fetch(`${API_BASE}/api/resumes/sample`, {
    method: 'POST',
  });

  if (!response.ok) {
    throw new Error(await parseErrorResponse(response));
  }

  return (await response.json()) as GeneratedPortfolioResponse;
}

export async function fetchPortfolioById(idOrHandle: string): Promise<GeneratedPortfolioResponse> {
  const response = await fetch(`${API_BASE}/api/portfolios/${encodeURIComponent(idOrHandle)}`);
  if (!response.ok) {
    throw new Error(await parseErrorResponse(response));
  }
  return (await response.json()) as GeneratedPortfolioResponse;
}
