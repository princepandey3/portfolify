import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  BookOpen,
  Bookmark,
  Briefcase,
  Check,
  Compass,
  Copy,
  ExternalLink,
  Feather,
  FileText,
  GraduationCap,
  Mail,
  Menu,
  Send,
  ShieldCheck,
  Star,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '../components/SocialIcons';
import { usePortfolio } from '../context/usePortfolio';
import type { ProjectItem, SkillCategories } from '../types/portfolio';
import { getSafeDemoTarget, getSafeEmail, getSafeExternalUrl } from '../utils/formatters';

const CURRENT_YEAR = new Date().getFullYear();

const SKILL_GROUPS: Array<{ key: keyof SkillCategories; label: string }> = [
  { key: 'programmingLanguages', label: 'Languages' },
  { key: 'frontend', label: 'Frontend' },
  { key: 'backend', label: 'Backend' },
  { key: 'databases', label: 'Databases' },
  { key: 'tools', label: 'Tools & Cloud' },
];

interface ChapterNavItem {
  id: string;
  label: string;
  icon: 'cover' | 'foreword' | 'chronicle' | 'works' | 'contact';
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'PF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function renderCertIcon(icon?: 'award' | 'shield' | 'star') {
  if (icon === 'shield') return <ShieldCheck className="w-5 h-5" aria-hidden="true" />;
  if (icon === 'star') return <Star className="w-5 h-5" aria-hidden="true" />;
  return <Award className="w-5 h-5" aria-hidden="true" />;
}

function renderChapterIcon(icon: ChapterNavItem['icon']) {
  if (icon === 'foreword') return <Feather className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (icon === 'chronicle') return <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (icon === 'works') return <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (icon === 'contact') return <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />;
  return <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />;
}

export function PortfolioPage() {
  const { handle } = useParams<{ handle?: string }>();
  const navigate = useNavigate();
  const { portfolio, portfolioId, loadPortfolioByHandle } = usePortfolio();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeDemoProject, setActiveDemoProject] = useState<ProjectItem | null>(null);
  const [activeSection, setActiveSection] = useState('cover');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [noteForm, setNoteForm] = useState({ sender: '', subject: '', message: '' });
  const [noteStatus, setNoteStatus] = useState<'idle' | 'sent' | 'copied'>('idle');

  const needsHandleFetch = Boolean(
    handle && handle !== portfolioId && handle !== portfolio.contact?.handle,
  );
  const [resolvedHandle, setResolvedHandle] = useState<string | null>(null);
  const [failedHandle, setFailedHandle] = useState<string | null>(null);
  const [dismissedErrorHandle, setDismissedErrorHandle] = useState<string | null>(null);

  const loadingPortfolio = Boolean(needsHandleFetch && resolvedHandle !== handle);

  useEffect(() => {
    document.title = `${portfolio.name} — Personal Diary & Portfolio`;
  }, [portfolio.name]);

  useEffect(() => {
    if (!handle || !needsHandleFetch) {
      return;
    }
    let active = true;
    loadPortfolioByHandle(handle)
      .then((found) => {
        if (!active) return;
        setFailedHandle(found ? null : handle);
        setResolvedHandle(handle);
      })
      .catch(() => {
        if (!active) return;
        setFailedHandle(handle);
        setResolvedHandle(handle);
      });
    return () => {
      active = false;
    };
  }, [handle, needsHandleFetch, loadPortfolioByHandle]);

  const lookupError =
    handle && failedHandle === handle && dismissedErrorHandle !== handle
      ? `We couldn't find a portfolio for "${handle}". Showing the active folio instead.`
      : null;

  const isSampleAlex = Boolean(
    portfolio.sourceFile?.isSample && portfolio.name.trim().toLowerCase() === 'alex sharma',
  );
  const initials = getInitials(portfolio.name);

  const nameParts = portfolio.name.trim().split(/\s+/).filter(Boolean);
  const firstNamePart = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : portfolio.name;
  const lastNamePart = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

  const skillGroups = useMemo(
    () =>
      SKILL_GROUPS.filter(({ key }) => {
        const items = portfolio.skills?.[key];
        return Boolean(items && items.length > 0);
      }),
    [portfolio.skills],
  );

  const hasSummary = Boolean(portfolio.summary && portfolio.summary.length > 0);
  const hasStats = Boolean(portfolio.heroStats && portfolio.heroStats.length > 0);
  const hasProfileSnippet = Boolean(
    portfolio.profileSnippet &&
      ((portfolio.profileSnippet.stack && portfolio.profileSnippet.stack.length > 0) ||
        portfolio.profileSnippet.focus ||
        portfolio.profileSnippet.openToOpportunities),
  );
  const hasForeword = hasSummary || hasProfileSnippet || skillGroups.length > 0;
  const hasExperience = Boolean(portfolio.experience && portfolio.experience.length > 0);
  const hasEducation = Boolean(portfolio.education && portfolio.education.length > 0);
  const hasCertifications = Boolean(portfolio.certifications && portfolio.certifications.length > 0);
  const hasSkills = skillGroups.length > 0;
  const hasChronicle = hasExperience || hasEducation || hasCertifications || hasSkills;
  const hasProjects = Boolean(portfolio.projects && portfolio.projects.length > 0);

  const safeEmail = getSafeEmail(portfolio.contact?.email);
  const safeGithub = getSafeExternalUrl(portfolio.contact?.githubUrl);
  const safeLinkedin = getSafeExternalUrl(portfolio.contact?.linkedinUrl);
  const safeExtraContactLinks = (portfolio.contact?.extraLinks ?? [])
    .map((link) => {
      const safeUrl = getSafeExternalUrl(link.url);
      return safeUrl ? { label: link.label, url: safeUrl } : null;
    })
    .filter((item): item is { label: string; url: string } => item !== null);

  const hasContact = Boolean(
    safeEmail || safeGithub || safeLinkedin || safeExtraContactLinks.length > 0,
  );

  const chapters = useMemo<ChapterNavItem[]>(() => {
    const items: ChapterNavItem[] = [{ id: 'cover', label: 'Cover', icon: 'cover' }];
    if (hasForeword) items.push({ id: 'foreword', label: 'Foreword', icon: 'foreword' });
    if (hasChronicle) items.push({ id: 'chronicle', label: 'Chronicle', icon: 'chronicle' });
    if (hasProjects) items.push({ id: 'works', label: 'Works', icon: 'works' });
    if (hasContact) items.push({ id: 'contact', label: 'Write Me', icon: 'contact' });
    return items;
  }, [hasForeword, hasChronicle, hasProjects, hasContact]);

  const filterTags = useMemo(() => {
    if (!portfolio.projects || portfolio.projects.length < 2) return [];
    const counts = new Map<string, number>();
    for (const proj of portfolio.projects) {
      const seenInProj = new Set<string>();
      for (const tag of proj.tags) {
        const clean = tag.trim();
        if (!clean || seenInProj.has(clean)) continue;
        seenInProj.add(clean);
        counts.set(clean, (counts.get(clean) ?? 0) + 1);
      }
    }
    const topTags = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([tag]) => tag);
    return topTags.length > 0 ? ['All', ...topTags] : [];
  }, [portfolio.projects]);

  const activeFilterTag =
    selectedTag === 'All' || filterTags.includes(selectedTag) ? selectedTag : 'All';

  const visibleProjects = useMemo(() => {
    if (!portfolio.projects) return [];
    if (activeFilterTag === 'All') return portfolio.projects;
    return portfolio.projects.filter((project) =>
      project.tags.some((t) => t.trim().toLowerCase() === activeFilterTag.toLowerCase()),
    );
  }, [portfolio.projects, activeFilterTag]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const elements = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: 0.05 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveDemoProject(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const handleCopyEmail = async () => {
    if (!safeEmail) return;
    try {
      await navigator.clipboard.writeText(safeEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard failures silently
    }
  };

  const handleSendNote = async (event: React.FormEvent) => {
    event.preventDefault();
    const subject = noteForm.subject.trim() || `Hello ${portfolio.name}`;
    const bodyText = [
      noteForm.sender.trim() ? `From: ${noteForm.sender.trim()}` : '',
      '',
      noteForm.message.trim(),
    ]
      .filter(Boolean)
      .join('\n');

    if (safeEmail) {
      const mailto = `mailto:${safeEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      window.location.href = mailto;
      setNoteStatus('sent');
      window.setTimeout(() => setNoteStatus('idle'), 3500);
      return;
    }

    try {
      await navigator.clipboard.writeText(`${subject}\n\n${bodyText}`);
      setNoteStatus('copied');
      window.setTimeout(() => setNoteStatus('idle'), 3500);
    } catch {
      // Ignore clipboard fallback failures
    }
  };

  const jumpToChapter = (id: string) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (loadingPortfolio) {
    return (
      <div className="min-h-screen bg-surface-container-low text-on-surface flex items-center justify-center p-lg font-body">
        <div className="bg-surface diary-ruled border border-outline-variant rounded-md p-xl max-w-md w-full text-center space-y-md shadow-sm">
          <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-headline text-headline-md text-on-surface">Opening Journal...</h1>
          <p className="text-body-md text-on-surface-variant">
            Fetching bound folio entries for <span className="font-mono text-primary">@{handle}</span>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-container-low text-on-surface font-body antialiased overflow-x-hidden flex flex-col lg:flex-row">
      {/* Mobile Top Bar (< lg) */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface border-b border-outline-variant">
        <div className="px-md sm:px-lg h-16 flex items-center justify-between gap-md">
          <button
            type="button"
            onClick={() => jumpToChapter('cover')}
            className="flex items-center gap-sm min-w-0 text-left"
          >
            {isSampleAlex ? (
              <img
                src="/images/avatar_alex.jpg"
                alt={portfolio.name}
                className="w-8 h-8 rounded-full object-cover border border-primary/30 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-primary-container border border-primary/30 text-on-primary-container font-display font-bold text-xs flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}
            <div className="min-w-0">
              <p className="font-title text-title-md text-on-surface truncate">{portfolio.name}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface text-on-surface border border-outline-variant hover:bg-surface-container-low transition-colors duration-state-change ease-state-change shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-outline-variant bg-surface px-lg py-md flex flex-col gap-xs"
          >
            {chapters.map((chapter) => {
              const isActive = activeSection === chapter.id;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => jumpToChapter(chapter.id)}
                  className={`py-xs text-left font-label text-label-md transition-colors ${
                    isActive ? 'text-primary font-semibold' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {chapter.label}
                </button>
              );
            })}
            <div className="pt-sm mt-xs border-t border-outline-variant flex items-center justify-between gap-sm">
              <Link
                to="/preview"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-sm text-on-surface-variant hover:text-on-surface"
              >
                Folio Preview
              </Link>
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-xs font-label text-label-sm text-primary"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Resume</span>
              </Link>
            </div>
          </nav>
        )}
      </header>

      {/* Desktop Fixed-Width Diary Index Sidebar (lg+) */}
      <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:self-start lg:min-h-screen bg-surface-container-low border-r border-outline-variant">
        <div className="flex flex-col">
          {/* Profile Header Banner */}
          <div className="p-xl bg-surface border-b border-outline-variant flex flex-col items-center text-center gap-md">
            {isSampleAlex ? (
              <img
                src="/images/avatar_alex.jpg"
                alt={`${portfolio.name} portrait`}
                className="w-24 h-24 rounded-full object-cover border-2 border-primary/30 shadow-sm"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-primary-container border-2 border-primary/30 shadow-sm text-on-primary-container font-display text-2xl font-bold flex items-center justify-center">
                {initials}
              </div>
            )}

            <div className="flex flex-col gap-xs min-w-0 max-w-full">
              <span className="font-title text-title-lg text-on-surface break-words">
                {portfolio.name}
              </span>
              <span className="font-body text-body-sm text-primary italic break-words">
                {portfolio.role || 'Field Notes & Portfolio'}
              </span>
            </div>

            {portfolio.profileSnippet?.openToOpportunities && (
              <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-success" />
                <span>Open to opportunities</span>
              </span>
            )}
          </div>

          {/* Vertical Diary Chapters Navigation */}
          <nav
            aria-label="Sidebar navigation"
            className="flex flex-col divide-y divide-outline-variant border-b border-outline-variant"
          >
            {chapters.map((chapter) => {
              const isActive = activeSection === chapter.id;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => jumpToChapter(chapter.id)}
                  className={`px-xl py-md flex items-center gap-md text-left transition-colors duration-state-change ease-state-change ${
                    isActive
                      ? 'bg-primary-container text-on-primary-container border-r-2 border-primary font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface'
                  }`}
                >
                  {renderChapterIcon(chapter.icon)}
                  <span className="font-label text-label-md">{chapter.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Social Icons & Colophon */}
        <div className="p-lg border-t border-outline-variant flex flex-col items-center gap-md">
          {(safeGithub || safeLinkedin || safeEmail) && (
            <div className="flex items-center gap-sm">
              {safeGithub && (
                <a
                  href={safeGithub}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${portfolio.name} on GitHub`}
                  className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary transition-colors duration-state-change ease-state-change"
                >
                  <GitHubIcon className="w-4 h-4" />
                </a>
              )}
              {safeLinkedin && (
                <a
                  href={safeLinkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${portfolio.name} on LinkedIn`}
                  className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary transition-colors duration-state-change ease-state-change"
                >
                  <LinkedInIcon className="w-4 h-4" />
                </a>
              )}
              {safeEmail && (
                <a
                  href={`mailto:${safeEmail}`}
                  aria-label={`Email ${portfolio.name}`}
                  className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary transition-colors duration-state-change ease-state-change"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
            </div>
          )}

          <div className="w-full flex flex-col gap-xs text-label-sm">
            <Link
              to="/preview"
              className="flex items-center justify-between px-md py-xs rounded bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <span>Folio Preview</span>
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/"
              className="flex items-center justify-between px-md py-xs rounded bg-surface border border-outline-variant text-primary font-medium hover:bg-primary-container hover:text-on-primary-container transition-colors"
            >
              <span>Upload New PDF</span>
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <p className="font-mono text-mono-sm text-on-surface-variant text-center">
            © {CURRENT_YEAR} · {portfolio.name}
          </p>
        </div>
      </aside>

      {/* Main Scrollable Diary Pages */}
      <main className="flex-1 min-w-0 bg-surface flex flex-col pb-20 sm:pb-16">
        {lookupError && (
          <div className="bg-primary-container border-b border-primary/30 px-md sm:px-xl py-sm">
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-sm text-body-sm text-on-primary-container">
              <div className="flex items-center gap-sm">
                <AlertCircle className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>{lookupError}</span>
              </div>
              <div className="flex items-center gap-sm shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/portfolio')}
                  className="px-sm py-xs rounded bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover transition-colors"
                >
                  View Active Folio
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedErrorHandle(handle ?? null)}
                  className="px-sm py-xs rounded border border-primary/30 bg-surface font-label text-label-sm text-on-surface hover:bg-surface-container-low transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 1. Cover / Hero Section */}
        <section
          id="cover"
          className="relative overflow-hidden py-3xl lg:py-section bg-on-surface border-b border-outline-variant"
        >
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            <img src="/images/scenic_hero_bg.jpg" alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-on-surface/70 via-on-surface/60 to-on-surface/75" />

            <span
              className="falling-star"
              style={{ top: '-20px', left: '22%', animationDelay: '0s', animationDuration: '4.6s' }}
            />
            <span
              className="falling-star"
              style={{ top: '-10px', left: '48%', animationDelay: '1.4s', animationDuration: '5.2s' }}
            />
            <span
              className="falling-star"
              style={{ top: '10px', left: '74%', animationDelay: '0.7s', animationDuration: '4.2s' }}
            />

            <svg
              className="twinkle-star w-3.5 h-3.5 text-primary-container"
              style={{ top: '18%', left: '12%', animationDelay: '0.2s' }}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
            </svg>
            <svg
              className="twinkle-star w-4 h-4 text-primary-container"
              style={{ top: '14%', left: '84%', animationDelay: '0.9s' }}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
            </svg>
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-lg lg:px-2xl py-xl lg:py-2xl text-center flex flex-col items-center gap-lg">
            <span className="font-mono text-mono-sm text-primary-container tracking-wider">
              ENTRY NO. 01 · PERSONAL FOLIO
              {portfolio.sourceFile?.name ? ` · ${portfolio.sourceFile.name}` : ''}
            </span>

            <div className="flex flex-col items-center gap-xs">
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-primary break-words">
                {firstNamePart}
                {lastNamePart ? (
                  <>
                    {' '}
                    <span className="italic text-primary-container">{lastNamePart}</span>
                  </>
                ) : null}
              </h1>
              {portfolio.role && (
                <p className="font-headline text-headline-md italic text-on-primary">
                  {portfolio.role}
                </p>
              )}
            </div>

            {portfolio.tagline && (
              <p className="font-body text-body-lg text-on-primary text-pretty max-w-xl">
                {portfolio.tagline}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-md pt-xs">
              {hasProjects && (
                <button
                  type="button"
                  onClick={() => jumpToChapter('works')}
                  className="inline-flex items-center justify-center gap-sm px-xl py-md rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
                >
                  <span>Read Selected Works</span>
                </button>
              )}
              {hasContact && (
                <button
                  type="button"
                  onClick={() => jumpToChapter('contact')}
                  className="inline-flex items-center justify-center gap-sm px-xl py-md rounded bg-surface/95 text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface transition-colors duration-state-change ease-state-change"
                >
                  <span>Pen a Note</span>
                </button>
              )}
            </div>

            {(safeGithub || safeLinkedin) && (
              <div className="flex flex-wrap items-center justify-center gap-sm">
                {safeGithub && (
                  <a
                    href={safeGithub}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-xs px-md py-xs rounded bg-surface/95 text-on-surface border border-outline-variant font-label text-label-sm hover:bg-surface hover:text-primary transition-colors"
                  >
                    <GitHubIcon className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </a>
                )}
                {safeLinkedin && (
                  <a
                    href={safeLinkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-xs px-md py-xs rounded bg-surface/95 text-on-surface border border-outline-variant font-label text-label-sm hover:bg-surface hover:text-primary transition-colors"
                  >
                    <LinkedInIcon className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            )}

            {hasStats && portfolio.heroStats && (
              <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-md pt-md border-t border-outline-variant/40">
                {portfolio.heroStats.map((stat) => (
                  <div
                    key={`${stat.label}-${stat.value}`}
                    className="rounded-md bg-surface/95 border border-outline-variant px-md py-sm text-center shadow-sm"
                  >
                    <p className="font-display text-headline-md text-primary tabular-nums">
                      {stat.value}
                    </p>
                    <p className="font-mono text-mono-sm text-on-surface-variant">{stat.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 2. Foreword (About Me) */}
        {hasForeword && (
          <section id="foreword" className="py-2xl lg:py-section bg-surface diary-ruled">
            <div className="max-w-5xl mx-auto px-lg lg:px-2xl flex flex-col gap-2xl">
              <div className="flex items-center justify-between pb-md border-b border-outline-variant">
                <div>
                  <span className="font-mono text-mono-sm text-primary">CHAPTER I</span>
                  <h2 className="font-headline text-headline-lg text-on-surface">Foreword</h2>
                </div>
                <Feather className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
              </div>

              {(hasSummary || hasProfileSnippet) && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-2xl items-start">
                  {hasSummary && portfolio.summary && (
                    <div
                      className={`${
                        hasProfileSnippet ? 'lg:col-span-7' : 'lg:col-span-12'
                      } flex flex-col gap-md`}
                    >
                      {portfolio.summary.map((paragraph, index) => (
                        <p
                          key={index}
                          className="font-body text-body-md text-on-surface-variant text-pretty leading-relaxed"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  )}

                  {hasProfileSnippet && portfolio.profileSnippet && (
                    <aside
                      className={`${
                        hasSummary ? 'lg:col-span-5' : 'lg:col-span-12'
                      } bg-surface-container-low rounded-md border border-outline-variant p-lg flex flex-col gap-md`}
                    >
                      <h3 className="font-title text-title-md text-on-surface pb-sm border-b border-outline-variant">
                        Notebook Summary
                      </h3>

                      <dl className="flex flex-col gap-sm">
                        <div className="flex items-center justify-between gap-sm">
                          <dt className="font-label text-label-md text-on-surface-variant">Author</dt>
                          <dd className="font-body text-body-sm text-on-surface text-right">
                            {portfolio.name}
                          </dd>
                        </div>

                        {portfolio.role && (
                          <div className="flex items-center justify-between gap-sm">
                            <dt className="font-label text-label-md text-on-surface-variant">
                              Vocation
                            </dt>
                            <dd className="font-body text-body-sm text-on-surface text-right">
                              {portfolio.role}
                            </dd>
                          </div>
                        )}

                        {portfolio.profileSnippet.focus && (
                          <div className="flex items-start justify-between gap-sm">
                            <dt className="font-label text-label-md text-on-surface-variant shrink-0">
                              Focus
                            </dt>
                            <dd className="font-body text-body-sm text-on-surface text-right">
                              {portfolio.profileSnippet.focus}
                            </dd>
                          </div>
                        )}

                        {safeEmail && (
                          <div className="flex items-center justify-between gap-sm">
                            <dt className="font-label text-label-md text-on-surface-variant">
                              Post
                            </dt>
                            <dd className="font-mono text-mono-sm text-primary truncate">
                              {safeEmail}
                            </dd>
                          </div>
                        )}
                      </dl>

                      {portfolio.profileSnippet.stack && portfolio.profileSnippet.stack.length > 0 && (
                        <div className="pt-sm border-t border-outline-variant flex flex-wrap gap-xs">
                          {portfolio.profileSnippet.stack.map((tech) => (
                            <span
                              key={tech}
                              className="px-sm py-xs rounded bg-surface border border-outline-variant font-mono text-mono-sm text-on-surface"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      {portfolio.sourceFile?.extractionNote && (
                        <p className="font-body text-body-sm text-on-surface-variant italic border-t border-outline-variant pt-sm">
                          {portfolio.sourceFile.extractionNote}
                        </p>
                      )}
                    </aside>
                  )}
                </div>
              )}

              {/* Dynamic Craft Focus Notes */}
              {skillGroups.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
                  {skillGroups.slice(0, 4).map(({ key, label }) => {
                    const items = portfolio.skills?.[key] ?? [];
                    return (
                      <div
                        key={key}
                        className="p-lg rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-xs"
                      >
                        <Wrench className="w-5 h-5 text-primary" aria-hidden="true" />
                        <h3 className="font-title text-title-md text-on-surface pt-xs">{label}</h3>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {items.slice(0, 5).join(', ')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 3. Chronicle (Experience, Studies, Credentials, Tools) */}
        {hasChronicle && (
          <section
            id="chronicle"
            className="py-2xl lg:py-section bg-surface-container-low border-y border-outline-variant"
          >
            <div className="max-w-5xl mx-auto px-lg lg:px-2xl flex flex-col gap-2xl">
              <div className="flex items-center justify-between pb-md border-b border-outline-variant">
                <div>
                  <span className="font-mono text-mono-sm text-primary">CHAPTER II</span>
                  <h2 className="font-headline text-headline-lg text-on-surface">Chronicle</h2>
                </div>
                <FileText className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
              </div>

              {(hasExperience || hasEducation || hasCertifications) && (
                <div
                  className={`grid grid-cols-1 gap-2xl ${
                    hasExperience && (hasEducation || hasCertifications) ? 'lg:grid-cols-2' : ''
                  }`}
                >
                  {/* Work Chapters */}
                  {hasExperience && portfolio.experience && (
                    <div className="flex flex-col gap-lg">
                      <div className="flex items-center gap-sm">
                        <Briefcase className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                        <h3 className="font-title text-title-lg text-on-surface">Work Chapters</h3>
                      </div>

                      <div className="relative pl-lg border-l-2 border-primary/30 flex flex-col gap-lg">
                        {portfolio.experience.map((exp, idx) => {
                          const validLinks = (exp.links ?? [])
                            .map((link) => {
                              const safeUrl = getSafeExternalUrl(link.url);
                              return safeUrl ? { label: link.label, url: safeUrl } : null;
                            })
                            .filter(
                              (item): item is { label: string; url: string } => item !== null,
                            );

                          return (
                            <article
                              key={exp.id}
                              className="relative bg-surface rounded-md border border-outline-variant p-lg shadow-sm flex flex-col gap-sm"
                            >
                              <span
                                className={`absolute -left-[25px] top-6 w-3 h-3 rounded-full border-2 border-surface ${
                                  idx === 0 ? 'bg-primary' : 'bg-outline-variant'
                                }`}
                                aria-hidden="true"
                              />
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-xs">
                                <h4 className="font-title text-title-md text-on-surface break-words">
                                  {exp.role}
                                </h4>
                                {exp.duration && (
                                  <span
                                    className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                                      idx === 0 ? 'text-primary' : 'text-on-surface-variant'
                                    }`}
                                  >
                                    {exp.duration}
                                  </span>
                                )}
                              </div>
                              <p className="font-label text-label-md text-on-surface-variant italic break-words">
                                {exp.company}
                              </p>

                              {exp.responsibilities.length > 0 && (
                                <ul className="flex flex-col gap-xs pt-xs text-body-sm text-on-surface-variant">
                                  {exp.responsibilities.map((item, rIdx) => (
                                    <li key={rIdx} className="flex items-start gap-sm">
                                      <span className="text-primary mt-1 text-xs shrink-0">•</span>
                                      <span className="break-words">{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}

                              {validLinks.length > 0 && (
                                <div className="pt-sm mt-xs border-t border-outline-variant flex flex-wrap gap-xs">
                                  {validLinks.map((link) => (
                                    <a
                                      key={`${link.label}-${link.url}`}
                                      href={link.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-xs px-sm py-xs rounded bg-surface-container-low border border-outline-variant font-label text-label-sm text-primary hover:bg-primary-container hover:text-on-primary-container transition-colors"
                                    >
                                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                      <span>{link.label}</span>
                                    </a>
                                  ))}
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Studies & Credentials Column */}
                  {(hasEducation || hasCertifications) && (
                    <div className="flex flex-col gap-lg">
                      <div className="flex items-center gap-sm">
                        <GraduationCap
                          className="w-5 h-5 text-primary shrink-0"
                          aria-hidden="true"
                        />
                        <h3 className="font-title text-title-lg text-on-surface">
                          Studies &amp; Milestones
                        </h3>
                      </div>

                      <div className="relative pl-lg border-l-2 border-primary/30 flex flex-col gap-lg">
                        {hasEducation &&
                          portfolio.education?.map((edu, idx) => (
                            <article
                              key={edu.id}
                              className="relative bg-surface rounded-md border border-outline-variant p-lg shadow-sm flex flex-col gap-sm"
                            >
                              <span
                                className={`absolute -left-[25px] top-6 w-3 h-3 rounded-full border-2 border-surface ${
                                  idx === 0 ? 'bg-primary' : 'bg-outline-variant'
                                }`}
                                aria-hidden="true"
                              />
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-xs">
                                <h4 className="font-title text-title-md text-on-surface break-words">
                                  {edu.degree}
                                </h4>
                                {edu.duration && (
                                  <span
                                    className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                                      idx === 0 ? 'text-primary' : 'text-on-surface-variant'
                                    }`}
                                  >
                                    {edu.duration}
                                  </span>
                                )}
                              </div>
                              <p className="font-label text-label-md text-on-surface-variant italic break-words">
                                {edu.institution}
                              </p>
                              {edu.details && (
                                <p className="font-body text-body-sm text-on-surface-variant break-words">
                                  {edu.details}
                                </p>
                              )}
                            </article>
                          ))}

                        {hasCertifications && portfolio.certifications && (
                          <article className="relative bg-surface rounded-md border border-outline-variant p-lg shadow-sm flex flex-col gap-md">
                            <span
                              className="absolute -left-[25px] top-6 w-3 h-3 rounded-full bg-outline-variant border-2 border-surface"
                              aria-hidden="true"
                            />
                            <h4 className="font-title text-title-md text-on-surface">
                              Stamps &amp; Credentials
                            </h4>
                            <ul className="flex flex-col gap-sm">
                              {portfolio.certifications.map((cert) => {
                                const validCertLinks = (cert.links ?? [])
                                  .map((link) => {
                                    const safeUrl = getSafeExternalUrl(link.url);
                                    return safeUrl ? { label: link.label, url: safeUrl } : null;
                                  })
                                  .filter(
                                    (item): item is { label: string; url: string } => item !== null,
                                  );

                                return (
                                  <li
                                    key={cert.id}
                                    className="p-sm rounded bg-surface-container-low border border-outline-variant flex items-start gap-sm"
                                  >
                                    <span className="w-8 h-8 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                                      {renderCertIcon(cert.icon)}
                                    </span>
                                    <div className="min-w-0 flex-1 flex flex-col gap-xs">
                                      <p className="font-label text-label-md text-on-surface break-words">
                                        {cert.title}
                                      </p>
                                      <p className="font-body text-body-sm text-on-surface-variant break-words">
                                        {cert.issuer}
                                      </p>
                                      {validCertLinks.length > 0 && (
                                        <div className="flex flex-wrap gap-xs pt-xs">
                                          {validCertLinks.map((link) => (
                                            <a
                                              key={`${link.label}-${link.url}`}
                                              href={link.url}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="inline-flex items-center gap-xs px-sm py-xs rounded bg-surface border border-outline-variant font-label text-label-sm text-primary hover:bg-primary-container hover:text-on-primary-container transition-colors"
                                            >
                                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                              <span>{link.label}</span>
                                            </a>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </li>
                                );
                              })}
                            </ul>
                          </article>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tools on My Desk */}
              {hasSkills && (
                <div className="flex flex-col gap-lg">
                  <h3 className="font-title text-title-lg text-on-surface">Tools on My Desk</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-md">
                    {skillGroups.map(({ key, label }) => {
                      const items = portfolio.skills?.[key] ?? [];
                      return (
                        <div
                          key={key}
                          className="bg-surface rounded-md border border-outline-variant p-lg flex flex-col gap-sm"
                        >
                          <span className="font-label text-label-md text-primary">{label}</span>
                          <div className="flex flex-wrap gap-xs">
                            {items.map((skill) => (
                              <span
                                key={skill}
                                className="px-sm py-xs rounded bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 4. Selected Works (Filterable Portfolio) */}
        {hasProjects && portfolio.projects && (
          <section id="works" className="py-2xl lg:py-section bg-surface diary-ruled">
            <div className="max-w-5xl mx-auto px-lg lg:px-2xl flex flex-col gap-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md pb-md border-b border-outline-variant">
                <div>
                  <span className="font-mono text-mono-sm text-primary">CHAPTER III</span>
                  <h2 className="font-headline text-headline-lg text-on-surface">Selected Works</h2>
                </div>

                {filterTags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-xs" role="group" aria-label="Filter projects">
                    {filterTags.map((tag) => {
                      const selected = activeFilterTag === tag;
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSelectedTag(tag)}
                          className={`px-md py-xs rounded-full font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                            selected
                              ? 'bg-primary text-on-primary'
                              : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:text-on-surface'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
                {visibleProjects.map((project) => {
                  const safeRepoUrl = getSafeExternalUrl(project.githubUrl);
                  const safeDemoTarget = getSafeDemoTarget(project.liveDemoUrl);
                  const isModalDemo = Boolean(safeDemoTarget && safeDemoTarget.startsWith('#demo-'));
                  const safeImageUrl =
                    project.imageUrl && project.imageUrl.startsWith('/images/')
                      ? project.imageUrl
                      : getSafeExternalUrl(project.imageUrl);
                  const validExtraLinks = (project.extraLinks ?? [])
                    .map((link) => {
                      const safeUrl = getSafeExternalUrl(link.url);
                      return safeUrl ? { label: link.label, url: safeUrl } : null;
                    })
                    .filter((item): item is { label: string; url: string } => item !== null);

                  return (
                    <article
                      key={project.id}
                      className="bg-surface rounded-md border border-outline-variant overflow-hidden shadow-sm flex flex-col justify-between"
                    >
                      <div className="flex flex-col">
                        {safeImageUrl && (
                          <img
                            src={safeImageUrl}
                            alt={`${project.name} preview`}
                            className="w-full h-48 object-cover border-b border-outline-variant"
                          />
                        )}
                        <div className="p-lg flex flex-col gap-sm">
                          <h3 className="font-title text-title-lg text-on-surface break-words">
                            {project.name}
                          </h3>
                          <p className="font-body text-body-sm text-on-surface-variant break-words">
                            {project.description}
                          </p>
                          {project.tags.length > 0 && (
                            <div className="flex flex-wrap gap-xs pt-xs">
                              {project.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-sm py-xs rounded bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <footer className="px-lg py-md border-t border-outline-variant flex flex-wrap items-center gap-md">
                        {safeRepoUrl && (
                          <a
                            href={safeRepoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-xs font-label text-label-md text-on-surface hover:text-primary transition-colors"
                          >
                            <GitHubIcon className="w-4 h-4" />
                            <span>GitHub</span>
                          </a>
                        )}

                        {safeDemoTarget &&
                          (isModalDemo ? (
                            <button
                              type="button"
                              onClick={() => setActiveDemoProject(project)}
                              className="inline-flex items-center gap-xs font-label text-label-md text-primary hover:underline"
                            >
                              <ExternalLink className="w-4 h-4" aria-hidden="true" />
                              <span>Live Demo</span>
                            </button>
                          ) : (
                            <a
                              href={safeDemoTarget}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-xs font-label text-label-md text-primary hover:underline"
                            >
                              <ExternalLink className="w-4 h-4" aria-hidden="true" />
                              <span>Live Demo</span>
                            </a>
                          ))}

                        {validExtraLinks.map((link) => (
                          <a
                            key={`${link.label}-${link.url}`}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-xs font-label text-label-sm text-primary hover:underline"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{link.label}</span>
                          </a>
                        ))}

                        {!safeRepoUrl && !safeDemoTarget && validExtraLinks.length === 0 && (
                          <span className="font-mono text-mono-sm text-outline">
                            Repository link not specified in resume
                          </span>
                        )}
                      </footer>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 5. Write Me (Contact Section) */}
        {hasContact && (
          <section
            id="contact"
            className="py-2xl lg:py-section bg-surface-container-low border-t border-outline-variant"
          >
            <div className="max-w-5xl mx-auto px-lg lg:px-2xl flex flex-col gap-2xl">
              <div className="flex items-center justify-between pb-md border-b border-outline-variant">
                <div>
                  <span className="font-mono text-mono-sm text-primary">CHAPTER IV</span>
                  <h2 className="font-headline text-headline-lg text-on-surface">Write Me</h2>
                </div>
                <Mail className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
                <div className="lg:col-span-5 flex flex-col gap-md">
                  <h3 className="font-title text-title-lg text-on-surface">
                    Leave a Note in the Margin
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant italic">
                    Have an engineering role or technical collaboration in mind? Pen a message or
                    reach out directly.
                  </p>

                  <div className="flex flex-col gap-sm pt-xs">
                    {safeEmail && (
                      <div className="p-md rounded-md bg-surface border border-outline-variant flex items-center justify-between gap-sm hover:border-primary transition-colors duration-state-change ease-state-change">
                        <a
                          href={`mailto:${safeEmail}`}
                          className="flex items-center gap-md min-w-0 flex-1"
                        >
                          <span className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                            <Mail className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface truncate">
                            {safeEmail}
                          </span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          aria-label="Copy email address"
                          className="p-xs rounded border border-outline-variant bg-surface-container-low text-on-surface-variant hover:text-primary shrink-0"
                        >
                          {copiedEmail ? (
                            <Check className="w-4 h-4 text-success" aria-hidden="true" />
                          ) : (
                            <Copy className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    )}

                    {safeLinkedin && (
                      <a
                        href={safeLinkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="p-md rounded-md bg-surface border border-outline-variant flex items-center gap-md hover:border-primary transition-colors duration-state-change ease-state-change"
                      >
                        <span className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                          <LinkedInIcon className="w-4 h-4" />
                        </span>
                        <span className="font-mono text-mono-sm text-on-surface truncate">
                          {safeLinkedin.replace(/^https?:\/\//, '')}
                        </span>
                      </a>
                    )}

                    {safeGithub && (
                      <a
                        href={safeGithub}
                        target="_blank"
                        rel="noreferrer"
                        className="p-md rounded-md bg-surface border border-outline-variant flex items-center gap-md hover:border-primary transition-colors duration-state-change ease-state-change"
                      >
                        <span className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                          <GitHubIcon className="w-4 h-4" />
                        </span>
                        <span className="font-mono text-mono-sm text-on-surface truncate">
                          {safeGithub.replace(/^https?:\/\//, '')}
                        </span>
                      </a>
                    )}

                    {safeExtraContactLinks.map((link) => (
                      <a
                        key={`${link.label}-${link.url}`}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-md rounded-md bg-surface border border-outline-variant flex items-center justify-between gap-md hover:border-primary transition-colors duration-state-change ease-state-change"
                      >
                        <div className="flex items-center gap-md min-w-0">
                          <span className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface truncate">
                            {link.label}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handleSendNote}
                  className="lg:col-span-7 bg-surface diary-ruled rounded-md border border-outline-variant p-lg sm:p-xl shadow-sm flex flex-col gap-md"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                    <label className="flex flex-col gap-xs">
                      <span className="font-label text-label-md text-on-surface">Your Name</span>
                      <input
                        type="text"
                        value={noteForm.sender}
                        onChange={(e) =>
                          setNoteForm((prev) => ({ ...prev, sender: e.target.value }))
                        }
                        placeholder="Signed by..."
                        className="w-full rounded border border-outline-variant bg-surface px-md py-sm text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-xs">
                      <span className="font-label text-label-md text-on-surface">Subject</span>
                      <input
                        type="text"
                        value={noteForm.subject}
                        onChange={(e) =>
                          setNoteForm((prev) => ({ ...prev, subject: e.target.value }))
                        }
                        placeholder="Project or role inquiry"
                        className="w-full rounded border border-outline-variant bg-surface px-md py-sm text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-on-surface">Your Note</span>
                    <textarea
                      rows={4}
                      required
                      value={noteForm.message}
                      onChange={(e) =>
                        setNoteForm((prev) => ({ ...prev, message: e.target.value }))
                      }
                      placeholder={`Write a few lines for ${portfolio.name}...`}
                      className="w-full rounded border border-outline-variant bg-surface px-md py-sm text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    />
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-sm">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-sm px-xl py-sm rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover transition-colors duration-state-change ease-state-change self-start"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{safeEmail ? 'Send Letter' : 'Copy Note'}</span>
                    </button>

                    {noteStatus === 'sent' && (
                      <span className="font-label text-label-sm text-success">
                        Opening your mail app with this letter.
                      </span>
                    )}
                    {noteStatus === 'copied' && (
                      <span className="font-label text-label-sm text-success">
                        Note copied to clipboard.
                      </span>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </section>
        )}

        {/* Diary Colophon Footer */}
        <footer className="mt-auto border-t border-outline-variant bg-surface px-lg lg:px-2xl py-lg">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-sm font-mono text-mono-sm text-on-surface-variant">
            <p>
              © {CURRENT_YEAR} {portfolio.name} · Bound by Portfolify
            </p>
            <div className="flex flex-wrap items-center gap-md">
              {safeGithub && (
                <a
                  href={safeGithub}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  GitHub
                </a>
              )}
              {safeLinkedin && (
                <a
                  href={safeLinkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  LinkedIn
                </a>
              )}
              <Link to="/" className="text-primary font-semibold hover:underline">
                Create Your Folio →
              </Link>
            </div>
          </div>
        </footer>
      </main>

      {/* Discreet Floating Bookmark Controls */}
      <div className="fixed bottom-4 right-4 z-30 flex items-center gap-sm bg-surface border border-outline-variant rounded-full px-md py-xs shadow-md">
        <Link
          to="/preview"
          className="font-label text-label-sm text-on-surface-variant hover:text-on-surface px-xs py-xs"
        >
          Folio Preview
        </Link>
        <span className="w-px h-3.5 bg-outline-variant" aria-hidden="true" />
        <Link
          to="/"
          className="inline-flex items-center gap-xs font-label text-label-sm font-semibold text-primary hover:text-primary-hover px-xs py-xs"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Upload Resume</span>
        </Link>
      </div>

      {/* Live Demo Notes Modal */}
      {activeDemoProject && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/65 flex items-center justify-center p-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          onClick={() => setActiveDemoProject(null)}
        >
          <div
            className="bg-surface diary-ruled border border-outline-variant rounded-md max-w-lg w-full max-h-[90vh] overflow-y-auto p-lg space-y-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-sm border-b border-outline-variant pb-sm">
              <div>
                <p className="font-mono text-mono-sm text-primary">WORK NOTES</p>
                <h3 id="demo-modal-title" className="font-headline text-headline-md text-on-surface">
                  {activeDemoProject.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDemoProject(null)}
                aria-label="Close modal"
                className="p-xs rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
              {activeDemoProject.demoNotes || activeDemoProject.description}
            </p>

            {activeDemoProject.tags.length > 0 && (
              <div className="flex flex-wrap gap-xs">
                {activeDemoProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-sm py-xs rounded bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-sm pt-sm border-t border-outline-variant">
              {getSafeExternalUrl(activeDemoProject.githubUrl) && (
                <a
                  href={getSafeExternalUrl(activeDemoProject.githubUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-xs px-md py-sm rounded border border-outline-variant bg-surface font-label text-label-md text-on-surface hover:border-primary"
                >
                  <GitHubIcon className="w-3.5 h-3.5" />
                  <span>View Repository</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setActiveDemoProject(null)}
                className="px-lg py-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
