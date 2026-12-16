import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ExternalLinkItem,
  PortfolioData,
  ProjectItem,
  SkillCategories,
} from '../types/portfolio.js';
import type { ExtractedPdfContent, PdfLineLink, PdfLineMeta } from './pdfExtractor.js';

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
      'React Native',
      'React',
      'Next.js',
      'Expo',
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
      'React Hook Form',
      'Clerk',
    ],
  },
  {
    category: 'backend',
    items: [
      'Node.js',
      'Express.js',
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
      'Socket.io',
      'WebSockets',
      'JWT',
      'RBAC',
      'Multer',
      'LangChain',
      'Gemini API',
      'RAG',
    ],
  },
  {
    category: 'databases',
    items: [
      'MongoDB Atlas',
      'MongoDB',
      'PostgreSQL',
      'MySQL',
      'Redis',
      'SQLite',
      'DynamoDB',
      'Supabase',
      'NeonDB',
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
      'GitHub Actions',
      'Git',
      'GitHub',
      'Linux',
      'Terraform',
      'CI/CD',
      'Render',
      'Vercel',
      'EAS Build',
      'Vitest',
      'Jest',
      'Postman',
      'Figma',
    ],
  },
];

const DATE_RANGE_REGEX =
  /(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(?:19|20)\d{2}\s*(?:[-–—to]+)\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(?:(?:19|20)\d{2}|Present|Current|Now)/i;
const SINGLE_YEAR_REGEX = /\b(?:19|20)\d{2}\b/;
const DEGREE_REGEX =
  /\b(?:B\.?Tech|B\.?E\.?|B\.?S\.?|B\.?Sc\.?|M\.?Tech|M\.?S\.?|M\.?Sc\.?|MBA|Ph\.?D\.?|Bachelor(?:'s)?(?:\s+of\s+[A-Za-z]+)?|Master(?:'s)?(?:\s+of\s+[A-Za-z]+)?|Associate|Diploma|Intermediate|Class\s+X(?:II)?|Senior\s+Secondary|High\s+School)\b/i;
const INSTITUTION_REGEX =
  /\b(?:University|Institute|College|School|Academy|IIIT|IIT|NIT|BITS|Polytechnic)\b/i;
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

function inferLinkLabel(url: string, rawLabel?: string): string {
  const cleanLabel = rawLabel?.replace(/^[•●▪◦‣\-*>|·\s]+|[|·.,;:\s]+$/g, '').trim();
  const isGeneric = !cleanLabel || /^(?:profile|link|url|here|view|certificate)$/i.test(cleanLabel);

  if (/leetcode\.com/i.test(url)) return isGeneric ? 'LeetCode Profile' : cleanLabel!;
  if (/codechef\.com/i.test(url)) return isGeneric ? 'CodeChef Profile' : cleanLabel!;
  if (/codeforces\.com/i.test(url)) return isGeneric ? 'Codeforces Profile' : cleanLabel!;
  if (/hackerrank\.com/i.test(url)) return isGeneric ? 'HackerRank Profile' : cleanLabel!;
  if (/geeksforgeeks\.org/i.test(url)) return isGeneric ? 'GeeksforGeeks Profile' : cleanLabel!;
  if (/kaggle\.com/i.test(url)) return isGeneric ? 'Kaggle Profile' : cleanLabel!;
  if (/github\.com/i.test(url)) return cleanLabel && !/^profile$/i.test(cleanLabel) ? cleanLabel : 'GitHub';
  if (/linkedin\.com/i.test(url)) return 'LinkedIn';
  if (/expo\.dev/i.test(url)) return cleanLabel || 'Download APK';
  if (/drive\.google\.com|credly\.com|coursera\.org|udemy\.com|edx\.org/i.test(url)) {
    return cleanLabel && !/^(?:link|url|here)$/i.test(cleanLabel) ? cleanLabel : 'View Certificate';
  }
  return cleanLabel || 'View Link';
}

function mergeUniqueLinks(existing: ExternalLinkItem[], incoming: PdfLineLink[]): ExternalLinkItem[] {
  const seen = new Set(existing.map((l) => l.url));
  const result = [...existing];
  for (const item of incoming) {
    const url = normalizeUrl(item.url);
    if (!url || /^mailto:/i.test(item.url) || seen.has(url)) continue;
    seen.add(url);
    result.push({ label: inferLinkLabel(url, item.label), url });
  }
  return result;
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
  return found.slice(0, 8);
}

function parseExperienceLines(lines: PdfLineMeta[]): ExperienceItem[] | undefined {
  if (lines.length === 0) return undefined;
  const items: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;
  let inBulletBlock = false;

  const pushCurrent = () => {
    if (current && (current.role || current.company)) {
      if (current.links && current.links.length === 0) {
        delete current.links;
      }
      items.push(current);
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const meta = lines[i];
    const line = meta.text;
    const bullet = isBulletLine(line);

    if (bullet) {
      inBulletBlock = true;
      const text = stripBullet(line);
      if (current) {
        if (meta.linkDetails.length > 0) {
          current.links = mergeUniqueLinks(current.links ?? [], meta.linkDetails);
        }
        const isPureLinkLabel =
          meta.linkDetails.length > 0 &&
          (meta.linkDetails.some((d) => d.label && d.label.toLowerCase() === text.toLowerCase()) ||
            /^(?:internship\s+)?certificate$/i.test(text));
        if (text && !isPureLinkLabel) {
          current.responsibilities.push(text);
        }
      }
      continue;
    }

    const dateMatch = line.match(DATE_RANGE_REGEX);
    if (dateMatch) {
      inBulletBlock = false;
      const duration = dateMatch[0].trim();
      const withoutDate = line
        .replace(dateMatch[0], '')
        .replace(/[|·•\-–—,\s]+$/g, '')
        .trim();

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
      } else if (!withoutDate && i > 0 && !isBulletLine(lines[i - 1].text)) {
        role = lines[i - 1].text;
      }

      current = {
        id: `exp-${items.length + 1}`,
        role: role || 'Software Engineer',
        company: company || '',
        duration,
        responsibilities: [],
        links: meta.linkDetails.length > 0 ? mergeUniqueLinks([], meta.linkDetails) : undefined,
      };
      continue;
    }

    // Wrapped continuation of the previous bullet line!
    if (inBulletBlock && current && current.responsibilities.length > 0) {
      if (meta.linkDetails.length > 0) {
        current.links = mergeUniqueLinks(current.links ?? [], meta.linkDetails);
      }
      const lastIdx = current.responsibilities.length - 1;
      current.responsibilities[lastIdx] = `${current.responsibilities[lastIdx]} ${line}`.trim();
      continue;
    }

    // Non-bullet line right after role+date is the company/location line
    const parts = line.split(/\s*(?:\||·|@|—|–|\s-\s)\s*/).filter(Boolean);
    if (current && !current.company && current.responsibilities.length === 0) {
      current.company = parts.join(' · ');
      if (meta.linkDetails.length > 0) {
        current.links = mergeUniqueLinks(current.links ?? [], meta.linkDetails);
      }
    } else if (parts.length >= 2 && ROLE_HINT_REGEX.test(parts[0])) {
      inBulletBlock = false;
      pushCurrent();
      current = {
        id: `exp-${items.length + 1}`,
        role: parts[0],
        company: parts.slice(1).join(' · '),
        duration: '',
        responsibilities: [],
        links: meta.linkDetails.length > 0 ? mergeUniqueLinks([], meta.linkDetails) : undefined,
      };
    } else if (current) {
      if (meta.linkDetails.length > 0) {
        current.links = mergeUniqueLinks(current.links ?? [], meta.linkDetails);
      }
      current.responsibilities.push(line);
    }
  }

  pushCurrent();
  return items.length > 0 ? items : undefined;
}

function parseEducationLines(lines: PdfLineMeta[]): EducationItem[] | undefined {
  if (lines.length === 0) return undefined;
  const items: EducationItem[] = [];
  let current: EducationItem | null = null;
  let pendingInstitution: string | undefined;

  const pushCurrent = () => {
    if (current && (current.degree || current.institution)) {
      items.push(current);
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = stripBullet(lines[i].text);
    if (!line) continue;

    const dateMatch = line.match(DATE_RANGE_REGEX) || line.match(SINGLE_YEAR_REGEX);
    const hasDegree = DEGREE_REGEX.test(line);
    const hasInstitutionHint = INSTITUTION_REGEX.test(line);
    const nextLine = i + 1 < lines.length ? stripBullet(lines[i + 1].text) : '';
    const nextIsDegreeOrDate =
      Boolean(nextLine) &&
      (DEGREE_REGEX.test(nextLine) || DATE_RANGE_REGEX.test(nextLine) || SINGLE_YEAR_REGEX.test(nextLine));

    // Handle 2-line format where Institution appears BEFORE Degree + Year
    if (!hasDegree && !dateMatch && (hasInstitutionHint || nextIsDegreeOrDate)) {
      if (current && !current.institution && !nextIsDegreeOrDate) {
        current.institution = line.replace(/\s*\|\s*/g, ' · ');
      } else {
        pendingInstitution = line.replace(/\s*\|\s*/g, ' · ');
      }
      continue;
    }

    if (hasDegree || dateMatch) {
      if (hasDegree || !current || current.duration) {
        pushCurrent();
        const duration = dateMatch ? dateMatch[0].trim() : '';
        const cleaned = duration
          ? line.replace(duration, '').replace(/[|·•\-–—,\s]+$/g, '').trim()
          : line;
        const parts = cleaned.split(/\s*(?:\||·|—|–|\s-\s)\s*/).filter(Boolean);

        // Determine degree vs institution on single-line entries
        let degree = parts[0] || cleaned;
        let institution = pendingInstitution || parts.slice(1).join(' · ');
        if (!pendingInstitution && parts.length >= 2 && INSTITUTION_REGEX.test(parts[0]) && !DEGREE_REGEX.test(parts[0])) {
          institution = parts[0];
          degree = parts.slice(1).join(' · ');
        }

        current = {
          id: `edu-${items.length + 1}`,
          degree,
          institution,
          duration,
        };
        pendingInstitution = undefined;
      } else if (dateMatch && !current.duration) {
        current.duration = dateMatch[0].trim();
        const rem = line.replace(current.duration, '').replace(/[|·•\-–—,\s]+$/g, '').trim();
        if (rem && !current.institution) {
          current.institution = rem.replace(/\s*\|\s*/g, ' · ');
        }
      }
      continue;
    }

    if (current) {
      if (!current.institution) {
        current.institution = line.replace(/\s*\|\s*/g, ' · ');
      } else {
        current.details = current.details ? `${current.details} ${line}` : line;
      }
    }
  }

  pushCurrent();
  return items.length > 0 ? items : undefined;
}

function looksLikeTechStackLine(line: string): boolean {
  const commaCount = (line.match(/,/g) || []).length;
  if (commaCount < 2) return false;
  if (/[.!?]$/.test(line.trim())) return false;
  return extractTagsFromText(line).length >= 2;
}

function isProjectHeaderCandidate(
  meta: PdfLineMeta,
  current: ProjectItem | null,
  inBulletBlock: boolean,
): boolean {
  const line = meta.text;
  if (isBulletLine(line)) return false;

  const hasHeaderBadgesOrLinks =
    /\|\s*(?:Live(?:\s+Portal)?|GitHub|Download\s+APK|Demo|Source)\b/i.test(line) ||
    /(?:Live(?:\s+Portal)?|GitHub|Download\s+APK)\s*·\s*(?:Live(?:\s+Portal)?|GitHub|Download\s+APK)/i.test(line) ||
    meta.links.length > 0;

  if (hasHeaderBadgesOrLinks) return true;

  // Never split a wrapped continuation line inside a bullet list unless it's clearly bold or a link header
  if (inBulletBlock) {
    return meta.isBold && !looksLikeTechStackLine(line) && line.length <= 95;
  }

  if (meta.isBold && !looksLikeTechStackLine(line) && line.length <= 100) return true;

  if (!current) return true;

  // Fallback for plain PDFs (like pdfkit tests without bold metadata or bullet lists)
  const startsLowercase = /^[a-z]/.test(line);
  if (startsLowercase || looksLikeTechStackLine(line)) return false;
  return line.length <= 95 && current.description.length > 0;
}

function cleanProjectTitle(line: string): string {
  return line
    .replace(/https?:\/\/[^\s]+/gi, '')
    .replace(/\b(?:Download\s+APK|Live\s+Portal|Live\s+Demo|Live|GitHub|Demo|Source)\b(?:\s*[·|]\s*\b(?:Download\s+APK|Live\s+Portal|Live\s+Demo|Live|GitHub|Demo|Source)\b)*/gi, '')
    .replace(/[|·—–\s]+$/g, '')
    .trim();
}

function parseProjectsLines(lines: PdfLineMeta[], pdfLinks: string[]): ProjectItem[] | undefined {
  if (lines.length === 0) return undefined;
  const items: ProjectItem[] = [];
  let current: ProjectItem | null = null;
  let inBulletBlock = false;
  const bullets: string[] = [];

  const githubRepoLinks = pdfLinks.filter((u) => /github\.com\/[^/\s]+\/[^/\s]+/i.test(u));

  const finalizeCurrent = () => {
    if (!current) return;
    if (bullets.length > 0) {
      current.description = bullets.join(' ');
    }
    const combinedText = `${current.name} ${current.description}`;
    const detectedTags = extractTagsFromText(combinedText);
    current.tags = Array.from(new Set([...current.tags, ...detectedTags])).slice(0, 8);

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
    bullets.length = 0;
  };

  for (let i = 0; i < lines.length; i += 1) {
    const meta = lines[i];
    const rawLine = meta.text;
    const bullet = isBulletLine(rawLine);
    const line = stripBullet(rawLine);

    const ghInline = line.match(/https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/i);
    const liveInline = line.match(/https?:\/\/(?!.*(?:github\.com|linkedin\.com))[^\s]+/i);

    const ghFromMeta = meta.links.find((l) => /github\.com\/[^/\s]+\/[^/\s]+/i.test(l));
    const liveFromMeta = meta.links.find(
      (l) => !/github\.com|linkedin\.com|expo\.dev|drive\.google\.com|mailto:/i.test(l),
    );

    if (isProjectHeaderCandidate(meta, current, inBulletBlock)) {
      finalizeCurrent();
      inBulletBlock = false;

      const cleanedTitle = cleanProjectTitle(line);
      const parts = cleanedTitle.split(/\s*\|\s*/).filter(Boolean);
      const name = parts[0] || cleanedTitle;
      const inlineTech = parts.slice(1).join(' ');

      const ghUrl = normalizeUrl(ghFromMeta || ghInline?.[0]);
      const liveUrl = normalizeUrl(liveFromMeta || liveInline?.[0]);
      const remainingDetails = meta.linkDetails.filter((d) => {
        const u = normalizeUrl(d.url);
        return u && u !== ghUrl && u !== liveUrl;
      });
      const extraLinks = remainingDetails.length > 0 ? mergeUniqueLinks([], remainingDetails) : undefined;

      current = {
        id: `proj-${items.length + 1}`,
        name,
        description: '',
        tags: extractTagsFromText(inlineTech),
        githubUrl: ghUrl,
        liveDemoUrl: liveUrl,
        extraLinks,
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

    if (!bullet && bullets.length === 0 && !current.description && looksLikeTechStackLine(line)) {
      current.tags = Array.from(new Set([...current.tags, ...extractTagsFromText(line)])).slice(0, 8);
      continue;
    }

    if (ghFromMeta || ghInline) current.githubUrl = current.githubUrl || normalizeUrl(ghFromMeta || ghInline?.[0]);
    if (liveFromMeta || liveInline) {
      current.liveDemoUrl = current.liveDemoUrl || normalizeUrl(liveFromMeta || liveInline?.[0]);
    }
    const extraOnLine = meta.linkDetails.filter((d) => {
      const u = normalizeUrl(d.url);
      return u && u !== current?.githubUrl && u !== current?.liveDemoUrl;
    });
    if (extraOnLine.length > 0) {
      current.extraLinks = mergeUniqueLinks(current.extraLinks ?? [], extraOnLine);
    }

    const cleanedDesc = line
      .replace(ghInline?.[0] ?? '', '')
      .replace(liveInline?.[0] ?? '', '')
      .replace(/\b(?:GitHub|Live Demo)\s*:\s*/gi, '')
      .trim();

    if (!cleanedDesc) continue;

    if (bullet) {
      inBulletBlock = true;
      bullets.push(cleanedDesc);
    } else if (inBulletBlock && bullets.length > 0) {
      bullets[bullets.length - 1] = `${bullets[bullets.length - 1]} ${cleanedDesc}`.trim();
    } else {
      current.description = current.description ? `${current.description} ${cleanedDesc}` : cleanedDesc;
    }
  }

  finalizeCurrent();
  return items.length > 0 ? items : undefined;
}

function parseCertificationLines(lines: PdfLineMeta[]): CertificationItem[] | undefined {
  if (lines.length === 0) return undefined;
  const items: CertificationItem[] = [];
  const icons: Array<'award' | 'shield' | 'star'> = ['award', 'shield', 'star'];

  for (const meta of lines) {
    const line = stripBullet(meta.text);
    if (!line) continue;

    const inlineUrls = Array.from(line.matchAll(/https?:\/\/[^\s)]+/gi)).map((m) => ({
      url: m[0],
      label: undefined,
    }));
    const combinedLinks = mergeUniqueLinks([], [...meta.linkDetails, ...inlineUrls]);
    const cleanedLine = line.replace(/https?:\/\/[^\s)]+/gi, '').trim();

    const colonParts = cleanedLine.split(/:\s+/);
    if (colonParts.length >= 2 && colonParts[0].length <= 36) {
      items.push({
        id: `cert-${items.length + 1}`,
        title: colonParts[0].trim(),
        issuer: colonParts.slice(1).join(': ').trim(),
        icon: icons[items.length % icons.length],
        links: combinedLinks.length > 0 ? combinedLinks : undefined,
      });
      continue;
    }

    const parts = cleanedLine.split(/\s*(?:\||·|—|–|\s-\s)\s*/).filter(Boolean);
    items.push({
      id: `cert-${items.length + 1}`,
      title: parts[0] || cleanedLine,
      issuer: parts.slice(1).join(' · '),
      icon: icons[items.length % icons.length],
      links: combinedLinks.length > 0 ? combinedLinks : undefined,
    });
  }

  return items.length > 0 ? items : undefined;
}

export function parseResumeDeterministically(
  extracted: ExtractedPdfContent,
  filename: string,
  sizeBytes: number,
): PortfolioData {
  const sections: Record<SectionKey, PdfLineMeta[]> = {
    header: [],
    about: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
  };

  let activeSection: SectionKey = 'header';
  const metaList =
    extracted.lineMeta && extracted.lineMeta.length === extracted.lines.length
      ? extracted.lineMeta
      : extracted.lines.map((text) => ({ text, links: [], linkDetails: [], isBold: false }));

  for (const meta of metaList) {
    const matchedHeading = detectSectionHeading(meta.text);
    if (matchedHeading) {
      activeSection = matchedHeading;
      continue;
    }
    sections[activeSection].push(meta);
  }

  const combinedTextAndLinks = `${extracted.rawText}\n${extracted.links.join('\n')}`;

  // Prefer full hyperlink annotations for contact links over shortened display text
  const emailFromLink = extracted.links.find((l) => /^mailto:/i.test(l))?.replace(/^mailto:/i, '');
  const emailFromText = extracted.rawText.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/)?.[0];
  const email = emailFromLink || emailFromText;

  const githubRaw =
    extracted.links.find((l) => /github\.com\/[A-Za-z0-9_-]+\/?$/i.test(l)) ||
    combinedTextAndLinks.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_-]+/i)?.[0];

  const linkedinRaw =
    extracted.links.find((l) => /linkedin\.com\/in\/[A-Za-z0-9_-]+\/?$/i.test(l)) ||
    combinedTextAndLinks.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+/i)?.[0];

  const cleanHeaderLines = sections.header
    .map((m) => m.text)
    .filter(
      (l) =>
        !/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(l) &&
        !/github\.com|linkedin\.com|https?:\/\//i.test(l) &&
        !/^\+?\d[\d\s().-]{7,}$/.test(l),
    );

  const nameLine =
    cleanHeaderLines.find((l) => l.length >= 2 && l.length <= 45 && !ROLE_HINT_REGEX.test(l)) ||
    cleanHeaderLines[0] ||
    deriveNameFromFilename(filename);

  const experience = parseExperienceLines(sections.experience);
  const education = parseEducationLines(sections.education);
  const skillsText =
    sections.skills.length > 0 ? sections.skills.map((m) => m.text).join(' ') : extracted.rawText;
  const skills = extractMatchingSkills(skillsText);
  const projects = parseProjectsLines(sections.projects, extracted.links);
  const certifications = parseCertificationLines(sections.certifications);

  const roleFromHeader =
    cleanHeaderLines.find((l) => l !== nameLine && (ROLE_HINT_REGEX.test(l) || l.length <= 55)) ||
    undefined;
  const roleLine = roleFromHeader || experience?.[0]?.role;

  const summary =
    sections.about.length > 0
      ? [sections.about.map((m) => stripBullet(m.text)).join(' ').replace(/\s+/g, ' ').trim()]
      : undefined;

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

  const normalizedGh = normalizeUrl(githubRaw);
  const normalizedLi = normalizeUrl(linkedinRaw);
  const headerExtraDetails = sections.header
    .flatMap((m) => m.linkDetails)
    .filter((d) => {
      const u = normalizeUrl(d.url);
      return u && !/^mailto:/i.test(d.url) && u !== normalizedGh && u !== normalizedLi;
    });
  const headerExtraLinks = headerExtraDetails.length > 0 ? mergeUniqueLinks([], headerExtraDetails) : undefined;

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
            focus: roleLine,
          }
        : undefined,
    experience,
    education,
    skills,
    projects,
    certifications,
    contact: {
      email,
      githubUrl: normalizedGh,
      linkedinUrl: normalizedLi,
      handle,
      extraLinks: headerExtraLinks,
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
