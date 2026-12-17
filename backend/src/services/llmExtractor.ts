import type { ExternalLinkItem, PortfolioData } from '../types/portfolio.js';
import { sanitizeEmail, sanitizeExternalUrl } from '../utils/urlValidator.js';
import type { ExtractedPdfContent } from './pdfExtractor.js';
import { formatFileSize, parseResumeDeterministically } from './resumeParser.js';
import { assertIsResumeDocument } from './resumeValidator.js';

interface LlmExtractionResult {
  portfolio: PortfolioData;
  parserMode: 'llm-gemini' | 'deterministic';
}

function buildPrompt(extracted: ExtractedPdfContent): string {
  const lineLinkMappings = extracted.lineMeta
    .filter((m) => m.linkDetails.length > 0)
    .map((m) => {
      const linkStr = m.linkDetails.map((d) => `${d.label || 'Link'} -> ${d.url}`).join('; ');
      return `"${m.text}" => [${linkStr}]`;
    });

  return [
    'You are a strict resume-to-portfolio structured information extractor.',
    'Extract ONLY facts explicitly present in the provided resume text and embedded links.',
    'NEVER invent, guess, or fabricate personal details, dates, employers, degrees, projects, skills, or URLs.',
    'Keep each bullet point intact as a single sentence/string—do NOT split wrapped lines into separate bullet points.',
    'Keep each project as a single entry (do NOT split project bullet points into separate projects).',
    'Match each institution with its own degree and dates accurately.',
    'IMPORTANT: Attach EVERY relevant certificate, GitHub, live demo, APK, or profile link from the line-link mappings into its respective section (experience[].links, projects[].githubUrl/liveDemoUrl/extraLinks, certifications[].links, contact.extraLinks). Do not leave link-only bullets like "Internship Certificate" as plain text when a URL is attached—place them in experience[].links instead.',
    'If a section or field is not present in the resume, omit it or return null/empty array.',
    'Set "isResume" to true ONLY if this PDF is a personal resume or CV; set "isResume" to false if it is an invoice, receipt, assignment, question paper, ticket, medical report, book chapter, or unrelated document.',
    'Return valid JSON matching this exact schema:',
    JSON.stringify({
      isResume: 'boolean',
      name: 'string',
      role: 'string | null',
      tagline: 'string | null',
      summary: ['string'],
      experience: [
        {
          role: 'string',
          company: 'string',
          duration: 'string',
          responsibilities: ['string'],
          links: [{ label: 'string', url: 'string' }],
        },
      ],
      education: [
        {
          degree: 'string',
          institution: 'string',
          duration: 'string',
          details: 'string | null',
        },
      ],
      skills: {
        programmingLanguages: ['string'],
        frontend: ['string'],
        backend: ['string'],
        databases: ['string'],
        tools: ['string'],
      },
      projects: [
        {
          name: 'string',
          description: 'string',
          tags: ['string'],
          githubUrl: 'string | null',
          liveDemoUrl: 'string | null',
          extraLinks: [{ label: 'string', url: 'string' }],
        },
      ],
      certifications: [
        {
          title: 'string',
          issuer: 'string',
          links: [{ label: 'string', url: 'string' }],
        },
      ],
      contact: {
        email: 'string | null',
        githubUrl: 'string | null',
        linkedinUrl: 'string | null',
        extraLinks: [{ label: 'string', url: 'string' }],
      },
    }),
    '',
    'Line-to-Hyperlink Mappings from PDF:',
    lineLinkMappings.length > 0 ? lineLinkMappings.join('\n') : '(none)',
    '',
    'All Embedded PDF Hyperlinks:',
    extracted.links.length > 0 ? extracted.links.join('\n') : '(none)',
    '',
    'Resume Text:',
    extracted.rawText.slice(0, 18000),
  ].join('\n');
}

function sanitizeArray<T>(val: unknown): T[] | undefined {
  return Array.isArray(val) && val.length > 0 ? (val as T[]) : undefined;
}

function sanitizeLinks(val: unknown): ExternalLinkItem[] | undefined {
  if (!Array.isArray(val)) return undefined;
  const cleaned = val
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const url = sanitizeExternalUrl(obj.url);
      if (!url) return null;
      const label = typeof obj.label === 'string' && obj.label.trim() ? obj.label.trim() : 'View Link';
      return { label, url };
    })
    .filter((x): x is ExternalLinkItem => x !== null);
  return cleaned.length > 0 ? cleaned : undefined;
}

function combineLinks(
  primary?: ExternalLinkItem[],
  fallback?: ExternalLinkItem[],
): ExternalLinkItem[] | undefined {
  const map = new Map<string, ExternalLinkItem>();
  for (const l of [...(primary ?? []), ...(fallback ?? [])]) {
    if (!map.has(l.url)) {
      map.set(l.url, l);
    }
  }
  return map.size > 0 ? Array.from(map.values()) : undefined;
}

const unavailableModels = new Set<string>();

async function callGeminiWithFallback(apiKey: string, prompt: string): Promise<string | null> {
  const configured = process.env.GEMINI_MODEL?.trim();
  const candidates = Array.from(
    new Set(
      [
        configured,
        'gemini-flash-lite-latest',
        'gemini-2.5-flash-lite',
        'gemini-flash-latest',
        'gemini-3-flash-preview',
      ]
        .filter((m): m is string => Boolean(m))
        .filter((m) => !unavailableModels.has(m)),
    ),
  );

  for (const model of candidates) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
          },
        }),
        signal: AbortSignal.timeout(12000),
      });

      if (response.status === 404) {
        unavailableModels.add(model);
        console.warn(`[Gemini Extractor] Model ${model} returned HTTP 404, trying fallback...`);
        continue;
      }
      if (response.status === 429 || response.status >= 500) {
        console.warn(`[Gemini Extractor] Model ${model} returned HTTP ${response.status}, trying fallback...`);
        continue;
      }
      if (!response.ok) {
        console.warn(`[Gemini Extractor] Model ${model} failed with HTTP ${response.status}`);
        return null;
      }

      const payload = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
    } catch (err) {
      console.warn(`[Gemini Extractor] Error calling ${model}:`, err instanceof Error ? err.message : err);
    }
  }

  return null;
}

export async function extractStructuredPortfolio(
  extracted: ExtractedPdfContent,
  filename: string,
  sizeBytes: number,
): Promise<LlmExtractionResult> {
  const deterministic = parseResumeDeterministically(extracted, filename, sizeBytes);
  // Pre-screen blank/non-resume documents deterministically before invoking Gemini
  assertIsResumeDocument(extracted, deterministic);

  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey || extracted.rawText.trim().length < 30) {
    return { portfolio: deterministic, parserMode: 'deterministic' };
  }

  try {
    const rawJson = await callGeminiWithFallback(apiKey, buildPrompt(extracted));
    if (!rawJson) {
      return { portfolio: deterministic, parserMode: 'deterministic' };
    }

    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    const llmIsResume = typeof parsed.isResume === 'boolean' ? parsed.isResume : undefined;
    assertIsResumeDocument(extracted, deterministic, llmIsResume);
    const name = typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : deterministic.name;
    const role = typeof parsed.role === 'string' && parsed.role.trim() ? parsed.role.trim() : deterministic.role;
    const first = name.split(/\s+/)[0]?.replace(/[^A-Za-z0-9]/g, '').toUpperCase() || 'PORTFOLIO';
    const handle = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'portfolio';

    const rawSkills = (parsed.skills ?? {}) as Record<string, unknown>;
    const skills = {
      programmingLanguages: sanitizeArray<string>(rawSkills.programmingLanguages),
      frontend: sanitizeArray<string>(rawSkills.frontend),
      backend: sanitizeArray<string>(rawSkills.backend),
      databases: sanitizeArray<string>(rawSkills.databases),
      tools: sanitizeArray<string>(rawSkills.tools),
    };
    const hasSkills = Object.values(skills).some(Boolean);

    const rawExp = sanitizeArray<Record<string, unknown>>(parsed.experience);
    const experience = rawExp?.map((item, idx) => ({
      id: `exp-${idx + 1}`,
      role: String(item.role ?? ''),
      company: String(item.company ?? ''),
      duration: String(item.duration ?? ''),
      responsibilities: Array.isArray(item.responsibilities)
        ? item.responsibilities.map(String).filter(Boolean)
        : [],
      links: combineLinks(sanitizeLinks(item.links), deterministic.experience?.[idx]?.links),
    }));

    const rawEdu = sanitizeArray<Record<string, unknown>>(parsed.education);
    const education = rawEdu?.map((item, idx) => ({
      id: `edu-${idx + 1}`,
      degree: String(item.degree ?? ''),
      institution: String(item.institution ?? ''),
      duration: String(item.duration ?? ''),
      details: typeof item.details === 'string' && item.details.trim() ? item.details.trim() : undefined,
    }));

    const rawProjects = sanitizeArray<Record<string, unknown>>(parsed.projects);
    const projects = rawProjects?.map((item, idx) => ({
      id: `proj-${idx + 1}`,
      name: String(item.name ?? ''),
      description: String(item.description ?? ''),
      tags: Array.isArray(item.tags) ? item.tags.map(String).filter(Boolean) : [],
      githubUrl: sanitizeExternalUrl(item.githubUrl) ?? deterministic.projects?.[idx]?.githubUrl,
      liveDemoUrl: sanitizeExternalUrl(item.liveDemoUrl) ?? deterministic.projects?.[idx]?.liveDemoUrl,
      extraLinks: combineLinks(sanitizeLinks(item.extraLinks), deterministic.projects?.[idx]?.extraLinks),
    }));

    const rawCerts = sanitizeArray<Record<string, unknown>>(parsed.certifications);
    const icons: Array<'award' | 'shield' | 'star'> = ['award', 'shield', 'star'];
    const certifications = rawCerts?.map((item, idx) => ({
      id: `cert-${idx + 1}`,
      title: String(item.title ?? ''),
      issuer: String(item.issuer ?? ''),
      icon: icons[idx % icons.length],
      links: combineLinks(sanitizeLinks(item.links), deterministic.certifications?.[idx]?.links),
    }));

    const rawContact = (parsed.contact ?? {}) as Record<string, unknown>;
    const summary = sanitizeArray<string>(parsed.summary);

    const merged: PortfolioData = {
      name,
      logoBrand: `${first}.DEV`,
      role,
      tagline:
        typeof parsed.tagline === 'string' && parsed.tagline.trim()
          ? parsed.tagline.trim()
          : deterministic.tagline,
      summary: summary ?? deterministic.summary,
      profileSnippet: deterministic.profileSnippet,
      experience: experience ?? deterministic.experience,
      education: education ?? deterministic.education,
      skills: hasSkills ? skills : deterministic.skills,
      projects: projects ?? deterministic.projects,
      certifications: certifications ?? deterministic.certifications,
      contact: {
        email: sanitizeEmail(rawContact.email) ?? deterministic.contact?.email,
        githubUrl: sanitizeExternalUrl(rawContact.githubUrl) ?? deterministic.contact?.githubUrl,
        linkedinUrl: sanitizeExternalUrl(rawContact.linkedinUrl) ?? deterministic.contact?.linkedinUrl,
        handle,
        extraLinks: combineLinks(sanitizeLinks(rawContact.extraLinks), deterministic.contact?.extraLinks),
      },
      sourceFile: {
        name: filename,
        sizeLabel: formatFileSize(sizeBytes),
        isSample: false,
      },
    };

    return { portfolio: merged, parserMode: 'llm-gemini' };
  } catch (err) {
    if (err instanceof Error && 'code' in err && (err as { code?: string }).code === 'NOT_A_RESUME') {
      throw err;
    }
    return { portfolio: deterministic, parserMode: 'deterministic' };
  }
}
