import type { PortfolioData } from '../types/portfolio.js';
import { AppError } from '../utils/appError.js';
import type { ExtractedPdfContent } from './pdfExtractor.js';
import { detectSectionHeading } from './resumeParser.js';

const RESUME_VOCAB_REGEX =
  /\b(curriculum\s+vitae|resume|cgpa|gpa|internship|intern|b\.?\s*tech|m\.?\s*tech|bachelor|master|university|college|work\s+experience|relevant\s+coursework|responsibilities|achievements)\b/gi;

const NON_RESUME_DOC_REGEX =
  /\b(tax\s+invoice|invoice\s*(?:no|number|#|:)|bill\s+to|ship\s+to|subtotal|amount\s+due|grand\s+total|gstin|payment\s+receipt|account\s+statement|closing\s+balance|question\s+paper|maximum\s+marks|answer\s+(?:any|all)|technical\s+assessment|submission\s+guidelines|evaluation\s+criteria|grading\s+rubric|boarding\s+pass|pnr\s*(?:number|no|:)?|departure\s+time|arrival\s+time|seat\s+number|booking\s+reference|medical\s+report|patient\s+name|diagnosis|prescription|dosage|lease\s+agreement|hereinafter|plaintiff|defendant|ingredients|tablespoon|preheat\s+the\s+oven|lorem\s+ipsum)\b/gi;

const PHONE_HINT_REGEX = /\+?\d[\d\s().-]{7,}/;

export interface ResumeValidationSignals {
  wordCount: number;
  headingCount: number;
  structuredSectionCount: number;
  skillCount: number;
  hasContact: boolean;
  resumeVocabularyHits: number;
  nonResumeHits: number;
  score: number;
}

function countDistinctMatches(text: string, regex: RegExp): number {
  const seen = new Set<string>();
  const matches = text.match(regex) ?? [];
  for (const match of matches) {
    seen.add(match.toLowerCase().replace(/\s+/g, ' ').trim());
  }
  return seen.size;
}

export function evaluateResumeSignals(
  extracted: ExtractedPdfContent,
  parsed: PortfolioData,
): ResumeValidationSignals {
  const wordCount = extracted.rawText.trim().split(/\s+/).filter(Boolean).length;
  const headingCount = extracted.lines.filter((line) => detectSectionHeading(line) !== null).length;

  const hasExperience = Boolean(parsed.experience && parsed.experience.length > 0);
  const hasEducation = Boolean(parsed.education && parsed.education.length > 0);
  const hasProjects = Boolean(parsed.projects && parsed.projects.length > 0);
  const hasCerts = Boolean(parsed.certifications && parsed.certifications.length > 0);
  const hasSummary = Boolean(parsed.summary && parsed.summary.length > 0);

  const skillCount = parsed.skills
    ? Object.values(parsed.skills).reduce((sum, arr) => sum + (arr?.length ?? 0), 0)
    : 0;

  const structuredSectionCount =
    [hasExperience, hasEducation, hasProjects, hasCerts, hasSummary].filter(Boolean).length +
    (headingCount > 0 && skillCount > 0 ? 1 : 0);

  const hasContact = Boolean(
    parsed.contact?.email ||
      parsed.contact?.githubUrl ||
      parsed.contact?.linkedinUrl ||
      PHONE_HINT_REGEX.test(extracted.rawText),
  );
  const hasRoleHint = Boolean(parsed.role);

  const resumeVocabularyHits = countDistinctMatches(extracted.rawText, RESUME_VOCAB_REGEX);
  const nonResumeHits = countDistinctMatches(extracted.rawText, NON_RESUME_DOC_REGEX);

  const score =
    headingCount * 2 +
    (hasExperience ? 3 : 0) +
    (hasEducation ? 3 : 0) +
    (hasProjects ? 2 : 0) +
    (hasCerts ? 2 : 0) +
    (hasSummary ? 1 : 0) +
    (hasContact ? 2 : 0) +
    (hasRoleHint ? 1 : 0) +
    Math.min(3, resumeVocabularyHits) +
    (skillCount >= 2 && headingCount > 0 ? 2 : 0) -
    nonResumeHits * 3;

  return {
    wordCount,
    headingCount,
    structuredSectionCount,
    skillCount,
    hasContact,
    resumeVocabularyHits,
    nonResumeHits,
    score,
  };
}

export function assertIsResumeDocument(
  extracted: ExtractedPdfContent,
  parsed: PortfolioData,
  llmIsResume?: boolean,
): void {
  const signals = evaluateResumeSignals(extracted, parsed);

  if (extracted.lines.length === 0 || signals.wordCount < 5) {
    throw new AppError(
      'No readable text was found in this PDF, or it is not a resume. Please upload a valid text-based resume or CV PDF.',
      422,
      'NOT_A_RESUME',
    );
  }

  const hasExperienceOrEducation = Boolean(
    (parsed.experience && parsed.experience.length > 0) ||
      (parsed.education && parsed.education.length > 0),
  );

  const isClearlyNonResumeDoc =
    signals.nonResumeHits >= 2 && signals.structuredSectionCount < 2 && !hasExperienceOrEducation;
  const isRejectedByLlm =
    llmIsResume === false && signals.headingCount < 2 && !hasExperienceOrEducation;
  const lacksAnyResumeStructure =
    signals.structuredSectionCount === 0 &&
    !signals.hasContact &&
    signals.resumeVocabularyHits === 0;

  if (isClearlyNonResumeDoc || isRejectedByLlm || lacksAnyResumeStructure || signals.score < 3) {
    throw new AppError(
      'This PDF does not appear to be a resume. Please upload a valid resume or CV PDF containing sections such as Experience, Education, Skills, or Projects.',
      422,
      'NOT_A_RESUME',
    );
  }
}
