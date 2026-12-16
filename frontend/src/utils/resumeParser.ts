import type { PortfolioData, SkillCategories } from '../types/portfolio';

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const KNOWN_SKILLS: Array<{ category: keyof SkillCategories; items: string[] }> = [
  {
    category: 'programmingLanguages',
    items: ['TypeScript', 'JavaScript', 'Python', 'Go', 'Java', 'C++', 'C#', 'Rust', 'SQL', 'Ruby', 'PHP', 'Kotlin', 'Swift'],
  },
  {
    category: 'frontend',
    items: ['React', 'Next.js', 'Vue', 'Angular', 'Tailwind CSS', 'HTML5', 'CSS3', 'Redux', 'Vite', 'Svelte'],
  },
  {
    category: 'backend',
    items: ['Node.js', 'Express', 'FastAPI', 'Django', 'Spring Boot', 'REST APIs', 'GraphQL', 'NestJS', 'gRPC'],
  },
  {
    category: 'databases',
    items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite', 'DynamoDB', 'Supabase', 'Prisma'],
  },
  {
    category: 'tools',
    items: ['Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'Git', 'GitHub Actions', 'Linux', 'Terraform'],
  },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function deriveNameFromFilename(filename: string): string {
  const base = filename
    .replace(/\.pdf$/i, '')
    .replace(/resume|cv|portfolio/gi, ' ')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!base) return 'Developer Portfolio';
  return base
    .split(' ')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function buildBrandFromName(name: string): string {
  const first = name.trim().split(/\s+/)[0] || 'PORTFOLIO';
  return `${first.toUpperCase()}.DEV`;
}

export async function parsePdfResume(file: File): Promise<PortfolioData> {
  const sizeLabel = formatFileSize(file.size);
  let extractedText = '';

  try {
    const [pdfjsLib, workerModule] = await Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]);
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
    const buffer = await file.arrayBuffer();
    const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
    const pages: string[] = [];

    for (let i = 1; i <= doc.numPages; i += 1) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const pageLines = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ');
      pages.push(pageLines);
    }
    extractedText = pages.join('\n').replace(/\s+/g, ' ').trim();
  } catch {
    extractedText = '';
  }

  // Extract only information genuinely present in the PDF text (never invent personal details).
  const emailMatch = extractedText.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  const githubMatch = extractedText.match(/https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)?/i) ||
    extractedText.match(/github\.com\/[A-Za-z0-9_-]+/i);
  const linkedinMatch = extractedText.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+/i) ||
    extractedText.match(/linkedin\.com\/in\/[A-Za-z0-9_-]+/i);

  const detectedSkills: SkillCategories = {};
  for (const group of KNOWN_SKILLS) {
    const matched = group.items.filter((skill) => {
      const pattern = new RegExp(`(?:^|[^A-Za-z0-9+#.])${escapeRegex(skill)}(?:$|[^A-Za-z0-9+#.])`, 'i');
      return pattern.test(extractedText);
    });
    if (matched.length > 0) {
      detectedSkills[group.category] = matched;
    }
  }

  const hasAnySkills = Object.values(detectedSkills).some((list) => list && list.length > 0);
  const candidateName = deriveNameFromFilename(file.name);

  const normalizeUrl = (raw?: string) => {
    if (!raw) return undefined;
    return raw.startsWith('http') ? raw : `https://${raw}`;
  };

  const slug = candidateName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'portfolio';

  return {
    name: candidateName,
    logoBrand: buildBrandFromName(candidateName),
    summary: extractedText.length > 40 ? [extractedText.slice(0, 420) + (extractedText.length > 420 ? '…' : '')] : undefined,
    skills: hasAnySkills ? detectedSkills : undefined,
    contact:
      emailMatch || githubMatch || linkedinMatch
        ? {
            email: emailMatch ? emailMatch[0] : undefined,
            githubUrl: normalizeUrl(githubMatch?.[0]),
            linkedinUrl: normalizeUrl(linkedinMatch?.[0]),
            handle: slug,
          }
        : { handle: slug },
    sourceFile: {
      name: file.name,
      sizeLabel,
      isSample: false,
      extractionNote:
        extractedText.length === 0
          ? 'No selectable text was found in this PDF. Empty sections are hidden automatically.'
          : undefined,
    },
  };
}
