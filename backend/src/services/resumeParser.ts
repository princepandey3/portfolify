import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  PortfolioData,
  ProjectItem,
  SkillCategories,
} from '../types/portfolio.js';
import type { ExtractedPdfContent } from './pdfExtractor.js';

type SectionKey =
  | 'header'
  | 'about'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications';

const SECTION_PATTERNS: Array<{ key: SectionKey; pattern: RegExp }> = [
  {
    key: 'about',
    pattern: /^(?:about(?:\s+me)?|professional\s+summary|summary|profile|objective|career\s+objective)$/i,
  },
  {
    key: 'experience',
    pattern: /^(?:(?:professional|work|relevant)\s+experience|experience|employment(?:\s+history)?|internships?|work\s+history)$/i,
  },
  {
    key: 'education',
    pattern: /^(?:education|academic\s+background|academics|qualifications)$/i,
  },
  {
    key: 'skills',
    pattern: /^(?:technical\s+skills|skills(?:\s*&\s*tools)?|core\s+competencies|technologies|tech\s+stack)$/i,
  },
  {
    key: 'projects',
    pattern: /^(?:featured\s+projects|key\s+projects|personal\s+projects|academic\s+projects|projects)$/i,
  },
  {
    key: 'certifications',
    pattern: /^(?:certifications?(?:\s*(?:&|and)\s*achievements?)?|achievements?|awards?(?:\s*(?:&|and)\s*honou?rs?)?|credentials?|licenses?)$/i,
  },
];

const SKILL_DICTIONARY: Array<{ category: keyof SkillCategories; items: string[] }> = [
  {
    category: 'programmingLanguages',
    items: [
      'TypeScript',
      'JavaScript',
      'Python',
      'Go',
      'Golang',
      'Java',
      'C++',
      'C#',
      'Rust',
      'SQL',
      'Ruby',
      'PHP',
      'Kotlin',
      'Swift',
      'Scala',
    ],
  },
  {
    category: 'frontend',
    items: [
      'React',
      'Next.js',
      'Vue',
      'Angular',
      'Tailwind CSS',
      'HTML5',
      'CSS3',
      'HTML',
      'CSS',
      'Redux',
      'Vite',
      'Svelte',
      'Bootstrap',
    ],
  },
  {
    category: 'backend',
    items: [
      'Node.js',
      'Express',
      'FastAPI',
      'Django',
      'Flask',
      'Spring Boot',
      'REST APIs',
      'REST',
      'GraphQL',
      'NestJS',
      'gRPC',
      'Microservices',
    ],
  },
  {
    category: 'databases',
    items: [
      'PostgreSQL',
      'MySQL',
      'MongoDB',
      'Redis',
      'SQLite',
      'DynamoDB',
      'Supabase',
      'Firebase',
      'Prisma',
    ],
  },
  {
    category: 'tools',
    items: [
      'Docker',
      'Kubernetes',
      'AWS',
      'GCP',
      'Azure',
      'Git',
      'GitHub Actions',
      'GitHub',
      'Linux',
      'Terraform',
      'CI/CD',
      'Jest',
      'Vitest',
      'Figma',
    ],
  },
];

const DATE_RANGE_REGEX =
  /(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(?:19|20)\d{2}\s*(?:[-–—to]+)\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(?:(?:19|20)\d{2}|Present|Current|Now)/i;
const SINGLE_YEAR_REGEX = /\b(?:19|20)\d{2}\b/;
const DEGREE_REGEX =
  /\b(?:B\.?Tech|B\.?E\.?|B\.?S\.?|B\.?Sc\.?|M\.?Tech|M\.?S\.?|M\.?Sc\.?|MBA|Ph\.?D\.?|Bachelor(?:'s)?|Master(?:'s)?|Associate|Diploma)\b/i;
const ROLE_HINT_REGEX =
  /\b(?:Engineer|Developer|Architect|Designer|Scientist|Analyst|Manager|Lead|Intern|Consultant|Specialist|Director|Programmer)\b/i;
const BULLET_PREFIX_REGEX = /^[•●▪◦‣\-*>]+\s*/;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function detectSectionHeading(line: string): SectionKey | null {
  const cleaned = line.replace(/[:\-–—|]+$/g, '').trim();
  if (cleaned.length > 48) return null;
  for (const entry of SECTION_PATTERNS) {
    if (entry.pattern.test(cleaned)) {
      return entry.key;
    }
  }
  return null;
}

function isBulletLine(line: string): boolean {
  return BULLET_PREFIX_REGEX.test(line);
}

function stripBullet(line: string): string {
  return line.replace(BULLET_PREFIX_REGEX, '').trim();
}

function deriveNameFromFilename(filename: string): string {
  const base = filename
    .replace(/\.pdf$/i, '')
    .replace(/\b(?:resume|cv|portfolio)\b/gi, ' ')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!base) return 'Developer Portfolio';
  return base
    .split(' ')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
}

function buildLogoBrand(name: string): string {
  const first = name.trim().split(/\s+/)[0] || 'PORTFOLIO';
  return `${first.replace(/[^A-Za-z0-9]/g, '').toUpperCase() || 'PORTFOLIO'}.DEV`;
}

function slugifyHandle(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'portfolio'
  );
}

function normalizeUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.replace(/[),.;]+$/, '').trim();
  if (!trimmed) return undefined;
  if (/^mailto:/i.test(trimmed)) return trimmed.replace(/^mailto:/i, '');
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function extractMatchingSkills(text: string): SkillCategories | undefined {
  const categories: SkillCategories = {};
  for (const group of SKILL_DICTIONARY) {
    const found = group.items.filter((skill) => {
      const pattern = new RegExp(`(?:^|[^A-Za-z0-9+#.])${escapeRegex(skill)}(?:$|[^A-Za-z0-9+#.])`, 'i');
      return pattern.test(text);
    });
    if (found.length > 0) {
      categories[group.category] = Array.from(new Set(found));
    }
  }
  return Object.keys(categories).length > 0 ? categories : undefined;
}

function extractTagsFromText(text: string): string[] {
  const allSkills = SKILL_DICTIONARY.flatMap((g) => g.items);
  const found: string[] = [];
  for (const skill of allSkills) {
    const pattern = new RegExp(`(?:^|[^A-Za-z0-9+#.])${escapeRegex(skill)}(?:$|[^A-Za-z0-9+#.])`, 'i');
    if (pattern.test(text) && !found.includes(skill)) {
      found.push(skill);
    }
  }
  return found.slice(0, 6);
}

function parseExperienceLines(lines: string[]): ExperienceItem[] | undefined {
  if (lines.length === 0) return undefined;
  const items: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;

  const pushCurrent = () => {
    if (current && (current.role || current.company)) {
      items.push(current);
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (isBulletLine(line)) {
      const text = stripBullet(line);
      if (current && text) {
        current.responsibilities.push(text);
      }
      continue;
    }

    const dateMatch = line.match(DATE_RANGE_REGEX);
    if (dateMatch) {
      const duration = dateMatch[0].trim();
      const withoutDate = line.replace(dateMatch[0], '').replace(/[|·•\-–—,\s]+$/g, '').trim();

      // Check if previous line was a role/company without date
      if (!withoutDate && current && !current.duration) {
        current.duration = duration;
        continue;
      }

      pushCurrent();

      let role = withoutDate;
      let company = '';
      const splitParts = withoutDate.split(/\s*(?:\||·|@|—|–|\s-\s)\s*/).filter(Boolean);
      if (splitParts.length >= 2) {
        role = splitParts[0];
        company = splitParts.slice(1).join(' · ');
      } else if (!withoutDate && i > 0 && !isBulletLine(lines[i - 1])) {
        role = lines[i - 1];
      }

      current = {
        id: `exp-${items.length + 1}`,
        role: role || 'Software Engineer',
        company: company || '',
        duration,
        responsibilities: [],
      };
      continue;
    }

    // Non-bullet line without a date: could be company line right after role+date, or a new entry header
    const parts = line.split(/\s*(?:\||·|@|—|–|\s-\s)\s*/).filter(Boolean);
    if (current && !current.company && current.responsibilities.length === 0 && parts.length <= 2) {
      current.company = line;
    } else if (parts.length >= 2 && ROLE_HINT_REGEX.test(parts[0])) {
      pushCurrent();
      current = {
        id: `exp-${items.length + 1}`,
        role: parts[0],
        company: parts.slice(1).join(' · '),
        duration: '',
        responsibilities: [],
      };
    } else if (current) {
      current.responsibilities.push(line);
    }
  }

  pushCurrent();
  return items.length > 0 ? items : undefined;
}

function parseEducationLines(lines: string[]): EducationItem[] | undefined {
  if (lines.length === 0) return undefined;
  const items: EducationItem[] = [];
  let current: EducationItem | null = null;

  const pushCurrent = () => {
    if (current && (current.degree || current.institution)) {
      items.push(current);
    }
  };

  for (const rawLine of lines) {
    const line = stripBullet(rawLine);
    const dateMatch = line.match(DATE_RANGE_REGEX) || line.match(SINGLE_YEAR_REGEX);
    const hasDegree = DEGREE_REGEX.test(line);

    if (hasDegree || (dateMatch && (!current || current.duration))) {
      if (hasDegree || !current) {
        pushCurrent();
        const duration = dateMatch ? dateMatch[0].trim() : '';
        const cleaned = duration
          ? line.replace(duration, '').replace(/[|·•\-–—,\s]+$/g, '').trim()
          : line;
        const parts = cleaned.split(/\s*(?:\||·|—|–|,|\s-\s)\s*/).filter(Boolean);
        current = {
          id: `edu-${items.length + 1}`,
          degree: parts[0] || cleaned,
          institution: parts.slice(1).join(', '),
          duration,
        };
      } else if (dateMatch && !current.duration) {
        current.duration = dateMatch[0].trim();
        const rem = line.replace(current.duration, '').replace(/[|·•\-–—,\s]+$/g, '').trim();
        if (rem && !current.institution) {
          current.institution = rem;
        }
      }
      continue;
    }

    if (current) {
      if (!current.institution) {
        current.institution = line;
      } else {
        current.details = current.details ? `${current.details} ${line}` : line;
      }
    }
  }

  pushCurrent();
  return items.length > 0 ? items : undefined;
}

function parseProjectsLines(lines: string[], pdfLinks: string[]): ProjectItem[] | undefined {
  if (lines.length === 0) return undefined;
  const items: ProjectItem[] = [];
  let current: ProjectItem | null = null;

  const githubRepoLinks = pdfLinks.filter((u) => /github\.com\/[^/\s]+\/[^/\s]+/i.test(u));

  const finalizeCurrent = () => {
    if (!current) return;
    const combinedText = `${current.name} ${current.description}`;
    const detectedTags = extractTagsFromText(combinedText);
    current.tags = Array.from(new Set([...current.tags, ...detectedTags])).slice(0, 6);

    if (!current.githubUrl) {
      const slugMatch = current.name.toLowerCase().replace(/[^a-z0-9]+/g, '');
      const matched = githubRepoLinks.find((link) =>
        link.toLowerCase().replace(/[^a-z0-9]+/g, '').includes(slugMatch.slice(0, 8)),
      );
      if (matched) current.githubUrl = matched;
    }

    if (current.name && (current.description || current.tags.length > 0)) {
      items.push(current);
    }
  };

  for (const rawLine of lines) {
    const bullet = isBulletLine(rawLine);
    const line = stripBullet(rawLine);

    const ghInline = line.match(/https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/i);
    const liveInline = line.match(/https?:\/\/(?!.*(?:github\.com|linkedin\.com))[^\s]+/i);

    if (!bullet && line.length <= 95 && (!current || current.description.length > 0)) {
      // Looks like a project title line
      finalizeCurrent();

      const cleanedTitle = line
        .replace(ghInline?.[0] ?? '', '')
        .replace(liveInline?.[0] ?? '', '')
        .replace(/[|·—–\s]+$/g, '')
        .trim();
      const parts = cleanedTitle.split(/\s*(?:\||—|–)\s*/).filter(Boolean);
      const name = parts[0] || cleanedTitle;
      const inlineTech = parts.slice(1).join(' ');

      current = {
        id: `proj-${items.length + 1}`,
        name,
        description: '',
        tags: extractTagsFromText(inlineTech),
        githubUrl: ghInline ? normalizeUrl(ghInline[0]) : undefined,
        liveDemoUrl: liveInline ? normalizeUrl(liveInline[0]) : undefined,
      };
      continue;
    }

    if (!current) {
      current = {
        id: `proj-${items.length + 1}`,
        name: line.split(/[:.—-]/)[0].trim() || 'Project',
        description: line,
        tags: extractTagsFromText(line),
      };
      continue;
    }

    if (ghInline && !current.githubUrl) current.githubUrl = normalizeUrl(ghInline[0]);
    if (liveInline && !current.liveDemoUrl) current.liveDemoUrl = normalizeUrl(liveInline[0]);

    const cleanedDesc = line
      .replace(ghInline?.[0] ?? '', '')
      .replace(liveInline?.[0] ?? '', '')
      .replace(/\b(?:GitHub|Live Demo)\s*:\s*/gi, '')
      .trim();

    if (cleanedDesc) {
      current.description = current.description ? `${current.description} ${cleanedDesc}` : cleanedDesc;
    }
  }

  finalizeCurrent();
  return items.length > 0 ? items : undefined;
}

function parseCertificationLines(lines: string[]): CertificationItem[] | undefined {
  if (lines.length === 0) return undefined;
  const items: CertificationItem[] = [];
  const icons: Array<'award' | 'shield' | 'star'> = ['award', 'shield', 'star'];

  for (const rawLine of lines) {
    const line = stripBullet(rawLine);
    if (!line) continue;
    const parts = line.split(/\s*(?:\||·|—|–|\s-\s)\s*/).filter(Boolean);
    items.push({
      id: `cert-${items.length + 1}`,
      title: parts[0] || line,
      issuer: parts.slice(1).join(' · '),
      icon: icons[items.length % icons.length],
    });
  }

  return items.length > 0 ? items : undefined;
}

export function parseResumeDeterministically(
  extracted: ExtractedPdfContent,
  filename: string,
  sizeBytes: number,
): PortfolioData {
  const sections: Record<SectionKey, string[]> = {
    header: [],
    about: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
  };

  let activeSection: SectionKey = 'header';
  for (const line of extracted.lines) {
    const matchedHeading = detectSectionHeading(line);
    if (matchedHeading) {
      activeSection = matchedHeading;
      continue;
    }
    sections[activeSection].push(line);
  }

  const combinedTextAndLinks = `${extracted.rawText}\n${extracted.links.join('\n')}`;

  // Contact info from text and PDF annotations
  const emailFromLink = extracted.links.find((l) => /^mailto:/i.test(l))?.replace(/^mailto:/i, '');
  const emailFromText = extracted.rawText.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/)?.[0];
  const email = emailFromLink || emailFromText;

  const githubRaw =
    extracted.links.find((l) => /github\.com\/[A-Za-z0-9_-]+$/i.test(l)) ||
    combinedTextAndLinks.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_-]+/i)?.[0];

  const linkedinRaw =
    extracted.links.find((l) => /linkedin\.com\/in\/[A-Za-z0-9_-]+/i.test(l)) ||
    combinedTextAndLinks.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+/i)?.[0];

  // Header name & role extraction (strictly from resume header lines, fallback to filename only if needed)
  const cleanHeaderLines = sections.header.filter(
    (l) =>
      !/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(l) &&
      !/github\.com|linkedin\.com|https?:\/\//i.test(l) &&
      !/^\+?\d[\d\s().-]{7,}$/.test(l),
  );

  const nameLine = cleanHeaderLines.find((l) => l.length >= 2 && l.length <= 45 && !ROLE_HINT_REGEX.test(l)) ||
    cleanHeaderLines[0] ||
    deriveNameFromFilename(filename);

  const roleLine =
    cleanHeaderLines.find((l) => l !== nameLine && (ROLE_HINT_REGEX.test(l) || l.length <= 55)) || undefined;

  const summary =
    sections.about.length > 0
      ? [sections.about.map(stripBullet).join(' ').replace(/\s+/g, ' ').trim()]
      : undefined;

  const experience = parseExperienceLines(sections.experience);
  const education = parseEducationLines(sections.education);
  const skillsText = sections.skills.length > 0 ? sections.skills.join(' ') : extracted.rawText;
  const skills = extractMatchingSkills(skillsText);
  const projects = parseProjectsLines(sections.projects, extracted.links);
  const certifications = parseCertificationLines(sections.certifications);

  const flatSkills = skills
    ? [
        ...(skills.programmingLanguages ?? []),
        ...(skills.frontend ?? []),
        ...(skills.backend ?? []),
        ...(skills.databases ?? []),
        ...(skills.tools ?? []),
      ]
    : [];

  const handle = slugifyHandle(nameLine);

  return {
    name: nameLine,
    logoBrand: buildLogoBrand(nameLine),
    role: roleLine,
    tagline: roleLine
      ? `${roleLine} focused on building reliable, user-centered software.`
      : undefined,
    summary,
    profileSnippet:
      flatSkills.length > 0
        ? {
            stack: flatSkills.slice(0, 3),
            focus: roleLine || 'Software Engineering',
            openToOpportunities: true,
          }
        : undefined,
    experience,
    education,
    skills,
    projects,
    certifications,
    contact: {
      email,
      githubUrl: normalizeUrl(githubRaw),
      linkedinUrl: normalizeUrl(linkedinRaw),
      handle,
    },
    sourceFile: {
      name: filename,
      sizeLabel: formatFileSize(sizeBytes),
      isSample: false,
      extractionNote:
        extracted.lines.length === 0
          ? 'No selectable text was found in this PDF. Empty sections are hidden automatically.'
          : undefined,
    },
  };
}
