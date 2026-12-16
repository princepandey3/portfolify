import crypto from 'node:crypto';
import { ALEX_SHARMA_SAMPLE_PORTFOLIO } from '../data/samplePortfolio.js';
import type { ExtractionMeta, GeneratedPortfolioRecord, PortfolioData } from '../types/portfolio.js';

export function computeExtractedSections(portfolio: PortfolioData): string[] {
  const sections: string[] = [];
  if (portfolio.summary && portfolio.summary.length > 0) sections.push('about');
  if (portfolio.experience && portfolio.experience.length > 0) sections.push('experience');
  if (portfolio.education && portfolio.education.length > 0) sections.push('education');
  if (portfolio.skills && Object.values(portfolio.skills).some((arr) => arr && arr.length > 0)) {
    sections.push('skills');
  }
  if (portfolio.projects && portfolio.projects.length > 0) sections.push('projects');
  if (portfolio.certifications && portfolio.certifications.length > 0) sections.push('certifications');
  if (portfolio.contact && (portfolio.contact.email || portfolio.contact.githubUrl || portfolio.contact.linkedinUrl)) {
    sections.push('contact');
  }
  return sections;
}

class PortfolioStore {
  private readonly recordsById = new Map<string, GeneratedPortfolioRecord>();
  private readonly idByHandle = new Map<string, string>();

  constructor() {
    // Seed default sample portfolio so direct GET /api/portfolios/alex-sharma works out of the box
    const seedRecord: GeneratedPortfolioRecord = {
      id: 'sample-alex-sharma',
      handle: 'alex-sharma',
      createdAt: new Date().toISOString(),
      meta: {
        parserMode: 'deterministic',
        pageCount: 1,
        extractedSections: computeExtractedSections(ALEX_SHARMA_SAMPLE_PORTFOLIO),
      },
      portfolio: ALEX_SHARMA_SAMPLE_PORTFOLIO,
    };
    this.recordsById.set(seedRecord.id, seedRecord);
    this.idByHandle.set(seedRecord.handle, seedRecord.id);
  }

  save(portfolio: PortfolioData, meta: ExtractionMeta): GeneratedPortfolioRecord {
    const id = crypto.randomUUID();
    const baseHandle = portfolio.contact?.handle || 'portfolio';
    const handle = this.idByHandle.has(baseHandle) ? `${baseHandle}-${id.slice(0, 6)}` : baseHandle;

    const normalizedPortfolio: PortfolioData = {
      ...portfolio,
      contact: {
        ...portfolio.contact,
        handle,
      },
    };

    const record: GeneratedPortfolioRecord = {
      id,
      handle,
      createdAt: new Date().toISOString(),
      meta,
      portfolio: normalizedPortfolio,
    };

    this.recordsById.set(id, record);
    this.idByHandle.set(handle, id);
    return record;
  }

  getByIdOrHandle(idOrHandle: string): GeneratedPortfolioRecord | undefined {
    const direct = this.recordsById.get(idOrHandle);
    if (direct) return direct;
    const mappedId = this.idByHandle.get(idOrHandle);
    return mappedId ? this.recordsById.get(mappedId) : undefined;
  }

  listAll(): GeneratedPortfolioRecord[] {
    return Array.from(this.recordsById.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }
}

export const portfolioStore = new PortfolioStore();
