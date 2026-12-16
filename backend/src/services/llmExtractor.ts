import type { PortfolioData } from '../types/portfolio.js';
import type { ExtractedPdfContent } from './pdfExtractor.js';
import { formatFileSize, parseResumeDeterministically } from './resumeParser.js';

interface LlmExtractionResult {
  portfolio: PortfolioData;
  parserMode: 'llm-gemini' | 'deterministic';
}

function buildPrompt(extracted: ExtractedPdfContent): string {
  return [
    'You are a strict resume-to-portfolio structured information extractor.',
    'Extract ONLY facts explicitly present in the provided resume text and embedded links.',
    'NEVER invent, guess, or fabricate personal details, dates, employers, degrees, projects, skills, or URLs.',
    'Keep each bullet point intact as a single sentence/string—do NOT split wrapped lines into separate bullet points.',
    'Keep each project as a single entry (do NOT split project bullet points into separate projects).',
    'Match each institution with its own degree and dates accurately.',
    'If a section or field is not present in the resume, omit it or return null/empty array.',
    'Return valid JSON matching this exact schema:',
    JSON.stringify({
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
        },
      ],
      certifications: [
        {
          title: 'string',
          issuer: 'string',
        },
      ],
      contact: {
        email: 'string | null',
        githubUrl: 'string | null',
        linkedinUrl: 'string | null',
      },
    }),
    '',
    'Embedded PDF Hyperlinks (grouped by line when available):',
    extracted.links.length > 0 ? extracted.links.join('\n') : '(none)',
    '',
    'Resume Text:',
    extracted.rawText.slice(0, 18000),
  ].join('\n');
}

function sanitizeArray<T>(val: unknown): T[] | undefined {
  return Array.isArray(val) && val.length > 0 ? (val as T[]) : undefined;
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
      githubUrl: typeof item.githubUrl === 'string' && item.githubUrl.trim() ? item.githubUrl.trim() : undefined,
      liveDemoUrl:
        typeof item.liveDemoUrl === 'string' && item.liveDemoUrl.trim() ? item.liveDemoUrl.trim() : undefined,
    }));

    const rawCerts = sanitizeArray<Record<string, unknown>>(parsed.certifications);
    const icons: Array<'award' | 'shield' | 'star'> = ['award', 'shield', 'star'];
    const certifications = rawCerts?.map((item, idx) => ({
      id: `cert-${idx + 1}`,
      title: String(item.title ?? ''),
      issuer: String(item.issuer ?? ''),
      icon: icons[idx % icons.length],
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
        email:
          typeof rawContact.email === 'string' && rawContact.email.trim()
            ? rawContact.email.trim()
            : deterministic.contact?.email,
        githubUrl:
          typeof rawContact.githubUrl === 'string' && rawContact.githubUrl.trim()
            ? rawContact.githubUrl.trim()
            : deterministic.contact?.githubUrl,
        linkedinUrl:
          typeof rawContact.linkedinUrl === 'string' && rawContact.linkedinUrl.trim()
            ? rawContact.linkedinUrl.trim()
            : deterministic.contact?.linkedinUrl,
        handle,
      },
      sourceFile: {
        name: filename,
        sizeLabel: formatFileSize(sizeBytes),
        isSample: false,
      },
    };

    return { portfolio: merged, parserMode: 'llm-gemini' };
  } catch {
    return { portfolio: deterministic, parserMode: 'deterministic' };
  }
}
