export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  duration: string;
  responsibilities: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  duration: string;
  details?: string;
}

export interface SkillCategories {
  programmingLanguages?: string[];
  frontend?: string[];
  backend?: string[];
  databases?: string[];
  tools?: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  tags: string[];
  imageUrl?: string;
  githubUrl?: string;
  liveDemoUrl?: string;
  demoNotes?: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  icon?: 'award' | 'shield' | 'star';
}

export interface ContactInfo {
  email?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  handle?: string;
}

export interface SourceFileMeta {
  name: string;
  sizeLabel: string;
  isSample?: boolean;
  extractionNote?: string;
}

export interface PortfolioData {
  name: string;
  logoBrand?: string;
  role?: string;
  tagline?: string;
  summary?: string[];
  heroStats?: Array<{ value: string; label: string }>;
  profileSnippet?: {
    stack?: string[];
    focus?: string;
    openToOpportunities?: boolean;
  };
  experience?: ExperienceItem[];
  education?: EducationItem[];
  skills?: SkillCategories;
  projects?: ProjectItem[];
  certifications?: CertificationItem[];
  contact?: ContactInfo;
  sourceFile?: SourceFileMeta;
}

export interface ExtractionMeta {
  parserMode: 'llm-gemini' | 'deterministic';
  pageCount: number;
  extractedSections: string[];
}

export interface GeneratedPortfolioRecord {
  id: string;
  handle: string;
  createdAt: string;
  meta: ExtractionMeta;
  portfolio: PortfolioData;
}
