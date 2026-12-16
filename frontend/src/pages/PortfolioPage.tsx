import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  BookOpen,
  Briefcase,
  Check,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Mail,
  Menu,
  Send,
  ShieldCheck,
  Sparkles,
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
  numeral: string;
  label: string;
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
  if (icon === 'shield') return <ShieldCheck className="w-5 h-5 text-primary" />;
  if (icon === 'star') return <Star className="w-5 h-5 text-primary" />;
  return <Award className="w-5 h-5 text-primary" />;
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
    const items: ChapterNavItem[] = [{ id: 'cover', numeral: '00', label: 'Cover' }];
    if (hasForeword) items.push({ id: 'foreword', numeral: 'I', label: 'Foreword' });
    if (hasChronicle) items.push({ id: 'chronicle', numeral: 'II', label: 'Chronicle' });
    if (hasProjects) items.push({ id: 'works', numeral: 'III', label: 'Works' });
    if (hasContact) items.push({ id: 'contact', numeral: 'IV', label: 'Write Me' });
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
      <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6 font-body">
        <div className="bg-surface-container-low border border-outline-variant rounded-xl p-8 max-w-md w-full text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-primary-container text-primary flex items-center justify-center mx-auto animate-pulse">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-on-surface">Opening Journal...</h1>
          <p className="text-sm text-on-surface-variant">
            Fetching bound folio entries for <span className="font-mono text-primary">@{handle}</span>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body overflow-x-hidden flex flex-col lg:flex-row">
      {/* Mobile Top Diary Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface-container-low/95 backdrop-blur-md border-b border-outline-variant px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => jumpToChapter('cover')}
            className="flex items-center gap-2.5 min-w-0 text-left"
          >
            {isSampleAlex ? (
              <img
                src="/images/avatar_alex.jpg"
                alt={portfolio.name}
                className="w-9 h-9 rounded-full object-cover border border-outline-variant shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-primary-container border border-outline-variant text-primary font-display font-bold text-xs flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-on-surface truncate">
                {portfolio.name}
              </p>
              {portfolio.role && (
                <p className="text-[11px] text-primary truncate">{portfolio.role}</p>
              )}
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {hasContact && (
              <button
                type="button"
                onClick={() => jumpToChapter('contact')}
                className="px-3 py-1.5 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover transition-colors"
              >
                Write Me
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label="Toggle chapter index"
              aria-expanded={mobileMenuOpen}
              className="p-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container transition-colors"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="mt-3 pt-3 border-t border-outline-variant space-y-2">
            <p className="font-mono text-[10px] tracking-widest uppercase text-outline">
              Diary Index
            </p>
            <nav className="grid grid-cols-2 gap-2">
              {chapters.map((chapter) => {
                const isActive = activeSection === chapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => jumpToChapter(chapter.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded text-left text-xs transition-colors ${
                      isActive
                        ? 'bg-primary text-on-primary font-semibold'
                        : 'bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-80">{chapter.numeral}</span>
                    <span className="truncate">{chapter.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="pt-2 flex items-center justify-between gap-2 text-xs">
              <Link
                to="/preview"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-1.5 rounded border border-outline-variant text-on-surface-variant hover:text-on-surface"
              >
                Folio Preview
              </Link>
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-outline-variant text-primary font-medium"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Resume</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Desktop Left Diary Index Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:w-64 xl:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:self-start lg:min-h-screen bg-surface-container-low border-r border-outline-variant p-6 z-20">
        <div className="space-y-8">
          {/* Author Stamp */}
          <div className="space-y-3 pb-6 border-b border-outline-variant">
            <div className="flex items-center gap-3">
              {isSampleAlex ? (
                <img
                  src="/images/avatar_alex.jpg"
                  alt={portfolio.name}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-outline-variant shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-primary-container ring-2 ring-outline-variant text-primary font-display font-bold text-base flex items-center justify-center shrink-0">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-on-surface leading-tight break-words">
                  {portfolio.name}
                </p>
                {portfolio.role && (
                  <p className="text-xs text-primary font-medium mt-0.5 break-words">
                    {portfolio.role}
                  </p>
                )}
              </div>
            </div>

            {portfolio.profileSnippet?.openToOpportunities && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-[11px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-success" />
                <span>Open to new chapters</span>
              </div>
            )}

            {portfolio.contact?.handle && (
              <p className="font-mono text-[11px] text-outline truncate">
                folio / {portfolio.contact.handle}
              </p>
            )}
          </div>

          {/* Chapter Navigation */}
          <div>
            <p className="font-mono text-[11px] tracking-widest uppercase text-outline mb-3">
              Diary Index
            </p>
            <nav className="space-y-1.5" aria-label="Portfolio chapters">
              {chapters.map((chapter) => {
                const isActive = activeSection === chapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => jumpToChapter(chapter.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                      isActive
                        ? 'bg-primary text-on-primary font-semibold shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`font-mono text-[11px] ${
                          isActive ? 'text-primary-container' : 'text-outline'
                        }`}
                      >
                        {chapter.numeral}
                      </span>
                      <span>{chapter.label}</span>
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isActive ? 'bg-primary-container' : 'bg-transparent'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Sidebar Colophon & Controls */}
        <div className="space-y-4 pt-6 border-t border-outline-variant">
          {(safeGithub || safeLinkedin || safeEmail) && (
            <div className="flex items-center gap-2">
              {safeGithub && (
                <a
                  href={safeGithub}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub profile"
                  className="p-2 rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-primary hover:border-primary/40 transition-colors"
                >
                  <GitHubIcon className="w-4 h-4" />
                </a>
              )}
              {safeLinkedin && (
                <a
                  href={safeLinkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn profile"
                  className="p-2 rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-primary hover:border-primary/40 transition-colors"
                >
                  <LinkedInIcon className="w-4 h-4" />
                </a>
              )}
              {safeEmail && (
                <a
                  href={`mailto:${safeEmail}`}
                  aria-label={`Email ${portfolio.name}`}
                  className="p-2 rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-primary hover:border-primary/40 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                </a>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2 text-xs">
            <Link
              to="/preview"
              className="flex items-center justify-between px-3 py-2 rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <span>Folio Preview</span>
              <Compass className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/"
              className="flex items-center justify-between px-3 py-2 rounded bg-surface-container text-primary font-semibold hover:bg-primary-container transition-colors"
            >
              <span>Upload New PDF</span>
              <Upload className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Diary Pages */}
      <main className="flex-1 min-w-0 flex flex-col pb-20 sm:pb-16">
        {lookupError && (
          <div className="bg-primary-container border-b border-primary/25 px-4 sm:px-8 py-3">
            <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm text-on-primary-container">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-primary shrink-0" />
                <span>{lookupError}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/portfolio')}
                  className="px-2.5 py-1 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover"
                >
                  View Active Folio
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedErrorHandle(handle ?? null)}
                  className="px-2.5 py-1 rounded border border-primary/30 text-xs font-medium hover:bg-surface/60"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 00 · Scenic Cover */}
        <section id="cover" className="relative overflow-hidden border-b border-outline-variant">
          <div
            className="absolute inset-0 bg-cover bg-center scale-105"
            style={{ backgroundImage: "url('/images/scenic_hero_bg.jpg')" }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#17120E]/75 via-[#1C1611]/72 to-[#17120E]/90"
            aria-hidden="true"
          />

          {/* Falling & Twinkling Stars */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
            <span className="falling-star" style={{ top: '12%', right: '8%', animationDelay: '0s' }} />
            <span
              className="falling-star"
              style={{ top: '24%', right: '34%', animationDelay: '2.1s' }}
            />
            <span
              className="twinkle-star w-1.5 h-1.5 rounded-full bg-primary-container"
              style={{ top: '18%', left: '16%', animationDelay: '0.4s' }}
            />
            <span
              className="twinkle-star w-2 h-2 rounded-full bg-surface"
              style={{ top: '30%', right: '20%', animationDelay: '1.3s' }}
            />
            <span
              className="twinkle-star w-1 h-1 rounded-full bg-primary-container"
              style={{ bottom: '28%', left: '28%', animationDelay: '2.2s' }}
            />
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20 space-y-8 text-surface">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface/10 border border-surface/20 font-mono text-[11px] tracking-widest uppercase text-primary-container">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Entry No. 01 · Personal Folio</span>
              </span>
              {portfolio.sourceFile?.name && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/10 border border-surface/20 font-mono text-[11px] text-surface/80 max-w-full truncate">
                  <FileText className="w-3 h-3 shrink-0" />
                  <span className="truncate">{portfolio.sourceFile.name}</span>
                </span>
              )}
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-display-lg font-bold tracking-tight text-surface break-words">
                {portfolio.name}
              </h1>
              {portfolio.role && (
                <p className="font-title text-xl sm:text-2xl text-primary-container font-semibold">
                  {portfolio.role}
                </p>
              )}
              {portfolio.tagline && (
                <p className="font-body italic text-base sm:text-lg text-surface/85 max-w-2xl leading-relaxed border-l-2 border-primary-container/60 pl-4">
                  “{portfolio.tagline}”
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {hasProjects && (
                <button
                  type="button"
                  onClick={() => jumpToChapter('works')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-hover transition-colors shadow-sm"
                >
                  <FolderGit2 className="w-4 h-4" />
                  <span>Selected Works</span>
                </button>
              )}
              {hasContact && (
                <button
                  type="button"
                  onClick={() => jumpToChapter('contact')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-surface/10 border border-surface/30 text-surface text-sm font-semibold hover:bg-surface/20 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>Write Me</span>
                </button>
              )}
              {safeGithub && (
                <a
                  href={safeGithub}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-surface/10 border border-surface/20 text-surface/90 text-xs font-medium hover:bg-surface/20 transition-colors"
                >
                  <GitHubIcon className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
              )}
              {safeLinkedin && (
                <a
                  href={safeLinkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-surface/10 border border-surface/20 text-surface/90 text-xs font-medium hover:bg-surface/20 transition-colors"
                >
                  <LinkedInIcon className="w-4 h-4" />
                  <span>LinkedIn</span>
                </a>
              )}
            </div>

            {hasStats && portfolio.heroStats && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-surface/15">
                {portfolio.heroStats.map((stat) => (
                  <div
                    key={`${stat.label}-${stat.value}`}
                    className="rounded-lg bg-surface/10 backdrop-blur-sm border border-surface/15 px-4 py-3"
                  >
                    <p className="font-display text-xl sm:text-2xl font-bold text-primary-container">
                      {stat.value}
                    </p>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-surface/80 mt-0.5">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* I · Foreword */}
        {hasForeword && (
          <section id="foreword" className="border-b border-outline-variant py-12 sm:py-16">
            <div className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-10 space-y-8">
              <div className="space-y-1.5">
                <p className="font-mono text-xs tracking-widest uppercase text-primary">
                  Chapter I
                </p>
                <h2 className="font-display text-3xl sm:text-headline-lg font-bold text-on-surface">
                  Foreword
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {hasSummary && portfolio.summary && (
                  <div
                    className={`${
                      hasProfileSnippet ? 'lg:col-span-7' : 'lg:col-span-12'
                    } diary-ruled bg-surface-container-low border border-outline-variant rounded-xl p-6 sm:p-8 space-y-4 shadow-sm`}
                  >
                    {portfolio.summary.map((paragraph, index) => (
                      <p
                        key={index}
                        className={`font-body text-base leading-8 text-on-surface ${
                          index === 0
                            ? 'first-letter:font-display first-letter:text-4xl first-letter:font-bold first-letter:text-primary first-letter:mr-2 first-letter:float-left first-letter:leading-none'
                            : ''
                        }`}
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
                    } bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4 shadow-sm`}
                  >
                    <div className="flex items-center justify-between border-b border-outline-variant pb-3">
                      <span className="font-mono text-xs uppercase tracking-widest text-primary font-semibold">
                        Notebook Summary
                      </span>
                      <BookOpen className="w-4 h-4 text-primary" />
                    </div>

                    {portfolio.profileSnippet.focus && (
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-outline">
                          Primary Focus
                        </p>
                        <p className="text-sm font-medium text-on-surface mt-1">
                          {portfolio.profileSnippet.focus}
                        </p>
                      </div>
                    )}

                    {portfolio.profileSnippet.stack &&
                      portfolio.profileSnippet.stack.length > 0 && (
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-wider text-outline mb-2">
                            Desk Stack
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {portfolio.profileSnippet.stack.map((tech) => (
                              <span
                                key={tech}
                                className="px-2.5 py-1 rounded bg-surface border border-outline-variant font-mono text-xs text-on-surface"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                    {portfolio.sourceFile?.extractionNote && (
                      <p className="text-xs text-on-surface-variant italic border-t border-outline-variant pt-3">
                        {portfolio.sourceFile.extractionNote}
                      </p>
                    )}
                  </aside>
                )}
              </div>

              {/* Dynamic Craft Focus Notes derived from extracted skills */}
              {skillGroups.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {skillGroups.slice(0, 4).map(({ key, label }) => {
                    const items = portfolio.skills?.[key] ?? [];
                    return (
                      <div
                        key={key}
                        className="bg-surface-container-low border border-outline-variant rounded-lg p-4 space-y-2"
                      >
                        <p className="font-mono text-[11px] uppercase tracking-wider text-primary font-semibold">
                          {label}
                        </p>
                        <p className="text-xs text-on-surface-variant leading-relaxed">
                          {items.slice(0, 5).join(' · ')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* II · Chronicle */}
        {hasChronicle && (
          <section id="chronicle" className="border-b border-outline-variant py-12 sm:py-16">
            <div className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-10 space-y-12">
              <div className="space-y-1.5">
                <p className="font-mono text-xs tracking-widest uppercase text-primary">
                  Chapter II
                </p>
                <h2 className="font-display text-3xl sm:text-headline-lg font-bold text-on-surface">
                  Chronicle
                </h2>
              </div>

              {/* Work Chapters */}
              {hasExperience && portfolio.experience && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-on-surface">
                    <Briefcase className="w-5 h-5 text-primary" />
                    <h3 className="font-display text-xl font-bold">Work Chapters</h3>
                  </div>

                  <div className="relative pl-6 sm:pl-8 border-l-2 border-outline-variant space-y-6">
                    {portfolio.experience.map((exp) => {
                      const validLinks = (exp.links ?? [])
                        .map((link) => {
                          const safeUrl = getSafeExternalUrl(link.url);
                          return safeUrl ? { label: link.label, url: safeUrl } : null;
                        })
                        .filter((item): item is { label: string; url: string } => item !== null);

                      return (
                        <article
                          key={exp.id}
                          className="relative diary-ruled bg-surface-container-low border border-outline-variant rounded-xl p-5 sm:p-6 shadow-sm"
                        >
                          <span
                            className="absolute -left-[31px] sm:-left-[39px] top-6 w-3.5 h-3.5 rounded-full bg-primary ring-4 ring-surface"
                            aria-hidden="true"
                          />
                          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-3">
                            <div className="min-w-0">
                              <h4 className="font-display text-lg font-bold text-on-surface break-words">
                                {exp.role}
                              </h4>
                              <p className="text-sm font-semibold text-primary break-words">
                                {exp.company}
                              </p>
                            </div>
                            {exp.duration && (
                              <span className="font-mono text-xs text-outline shrink-0">
                                {exp.duration}
                              </span>
                            )}
                          </div>

                          {exp.responsibilities.length > 0 && (
                            <ul className="space-y-2 text-sm text-on-surface-variant leading-relaxed">
                              {exp.responsibilities.map((item, idx) => (
                                <li key={idx} className="flex items-start gap-2.5">
                                  <span className="text-primary mt-1.5 text-xs shrink-0">◆</span>
                                  <span className="break-words">{item}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {validLinks.length > 0 && (
                            <div className="mt-4 pt-3 border-t border-outline-variant flex flex-wrap gap-2">
                              {validLinks.map((link) => (
                                <a
                                  key={`${link.label}-${link.url}`}
                                  href={link.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface border border-outline-variant text-xs font-medium text-primary hover:bg-primary-container transition-colors"
                                >
                                  <ExternalLink className="w-3 h-3" />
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

              {/* Studies & Milestones */}
              {hasEducation && portfolio.education && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-on-surface">
                    <GraduationCap className="w-5 h-5 text-primary" />
                    <h3 className="font-display text-xl font-bold">Studies & Milestones</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {portfolio.education.map((edu) => (
                      <article
                        key={edu.id}
                        className="bg-surface-container-low border border-outline-variant rounded-xl p-5 space-y-2 shadow-sm"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h4 className="font-display text-base font-bold text-on-surface break-words">
                            {edu.degree}
                          </h4>
                          {edu.duration && (
                            <span className="font-mono text-xs text-primary bg-primary-container px-2 py-0.5 rounded shrink-0">
                              {edu.duration}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-on-surface-variant break-words">
                          {edu.institution}
                        </p>
                        {edu.details && (
                          <p className="text-xs text-outline leading-relaxed break-words">
                            {edu.details}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* Stamps & Credentials */}
              {hasCertifications && portfolio.certifications && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-on-surface">
                    <Award className="w-5 h-5 text-primary" />
                    <h3 className="font-display text-xl font-bold">Stamps & Credentials</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {portfolio.certifications.map((cert) => {
                      const validCertLinks = (cert.links ?? [])
                        .map((link) => {
                          const safeUrl = getSafeExternalUrl(link.url);
                          return safeUrl ? { label: link.label, url: safeUrl } : null;
                        })
                        .filter((item): item is { label: string; url: string } => item !== null);

                      return (
                        <article
                          key={cert.id}
                          className="bg-surface-container-low border border-outline-variant rounded-xl p-5 flex items-start gap-3.5 shadow-sm"
                        >
                          <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center shrink-0">
                            {renderCertIcon(cert.icon)}
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <h4 className="font-display text-base font-bold text-on-surface break-words">
                              {cert.title}
                            </h4>
                            <p className="text-xs text-on-surface-variant break-words">
                              {cert.issuer}
                            </p>
                            {validCertLinks.length > 0 && (
                              <div className="pt-2 flex flex-wrap gap-2">
                                {validCertLinks.map((link) => (
                                  <a
                                    key={`${link.label}-${link.url}`}
                                    href={link.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface border border-outline-variant text-[11px] font-medium text-primary hover:bg-primary-container transition-colors"
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                    <span>{link.label}</span>
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tools on My Desk */}
              {hasSkills && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-on-surface">
                    <Wrench className="w-5 h-5 text-primary" />
                    <h3 className="font-display text-xl font-bold">Tools on My Desk</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {skillGroups.map(({ key, label }) => {
                      const items = portfolio.skills?.[key] ?? [];
                      return (
                        <div
                          key={key}
                          className="bg-surface-container-low border border-outline-variant rounded-xl p-5 space-y-3"
                        >
                          <h4 className="font-mono text-xs uppercase tracking-widest text-primary font-semibold">
                            {label}
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {items.map((skill) => (
                              <span
                                key={skill}
                                className="px-2.5 py-1 rounded bg-surface border border-outline-variant text-xs font-medium text-on-surface"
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

        {/* III · Selected Works */}
        {hasProjects && portfolio.projects && (
          <section id="works" className="border-b border-outline-variant py-12 sm:py-16">
            <div className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-10 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="font-mono text-xs tracking-widest uppercase text-primary">
                    Chapter III
                  </p>
                  <h2 className="font-display text-3xl sm:text-headline-lg font-bold text-on-surface">
                    Selected Works
                  </h2>
                </div>

                {filterTags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {filterTags.map((tag) => {
                      const selected = activeFilterTag === tag;
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSelectedTag(tag)}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                            selected
                              ? 'bg-primary text-on-primary'
                              : 'bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                      className="bg-surface-container-low border border-outline-variant rounded-xl overflow-hidden flex flex-col justify-between shadow-sm hover:border-primary/40 transition-colors"
                    >
                      <div>
                        {safeImageUrl && (
                          <div className="h-44 overflow-hidden border-b border-outline-variant bg-surface-container">
                            <img
                              src={safeImageUrl}
                              alt={project.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <div className="p-6 space-y-3">
                          <h3 className="font-display text-xl font-bold text-on-surface break-words">
                            {project.name}
                          </h3>
                          <p className="text-sm text-on-surface-variant leading-relaxed break-words">
                            {project.description}
                          </p>
                          {project.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {project.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 rounded bg-surface border border-outline-variant font-mono text-[11px] text-on-surface-variant"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="px-6 py-4 bg-surface/60 border-t border-outline-variant flex flex-wrap items-center gap-2.5">
                        {safeRepoUrl && (
                          <a
                            href={safeRepoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface text-xs font-medium text-on-surface hover:border-primary/50 hover:text-primary transition-colors"
                          >
                            <GitHubIcon className="w-3.5 h-3.5" />
                            <span>Code</span>
                          </a>
                        )}

                        {safeDemoTarget &&
                          (isModalDemo ? (
                            <button
                              type="button"
                              onClick={() => setActiveDemoProject(project)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Live Notes</span>
                            </button>
                          ) : (
                            <a
                              href={safeDemoTarget}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Live Demo</span>
                            </a>
                          ))}

                        {validExtraLinks.map((link) => (
                          <a
                            key={`${link.label}-${link.url}`}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-outline-variant bg-surface text-xs font-medium text-primary hover:bg-primary-container transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>{link.label}</span>
                          </a>
                        ))}

                        {!safeRepoUrl && !safeDemoTarget && validExtraLinks.length === 0 && (
                          <span className="font-mono text-[11px] text-outline">
                            Repository link not specified in resume
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* IV · Write Me */}
        {hasContact && (
          <section id="contact" className="py-12 sm:py-16">
            <div className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-10 space-y-8">
              <div className="space-y-1.5">
                <p className="font-mono text-xs tracking-widest uppercase text-primary">
                  Chapter IV
                </p>
                <h2 className="font-display text-3xl sm:text-headline-lg font-bold text-on-surface">
                  Write Me
                </h2>
                <p className="text-sm text-on-surface-variant max-w-xl">
                  Leave a note on the desk or reach out directly through any verified channel below.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Direct Channels */}
                <div className="lg:col-span-5 space-y-3">
                  {safeEmail && (
                    <div className="bg-surface-container-low border border-outline-variant rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-outline">
                        <Mail className="w-4 h-4 text-primary" />
                        <span>Direct Post</span>
                      </div>
                      <p className="font-mono text-xs sm:text-sm text-on-surface break-all">
                        {safeEmail}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={`mailto:${safeEmail}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Send Email</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface text-xs font-medium text-on-surface hover:bg-surface-container transition-colors"
                        >
                          {copiedEmail ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-success" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {(safeGithub || safeLinkedin || safeExtraContactLinks.length > 0) && (
                    <div className="bg-surface-container-low border border-outline-variant rounded-xl p-4 space-y-2.5">
                      <p className="font-mono text-xs uppercase tracking-wider text-outline">
                        Verified Profiles
                      </p>
                      <div className="flex flex-col gap-2">
                        {safeGithub && (
                          <a
                            href={safeGithub}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between px-3 py-2 rounded bg-surface border border-outline-variant text-sm text-on-surface hover:border-primary/40 hover:text-primary transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <GitHubIcon className="w-4 h-4" />
                              <span>GitHub</span>
                            </span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {safeLinkedin && (
                          <a
                            href={safeLinkedin}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between px-3 py-2 rounded bg-surface border border-outline-variant text-sm text-on-surface hover:border-primary/40 hover:text-primary transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <LinkedInIcon className="w-4 h-4" />
                              <span>LinkedIn</span>
                            </span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {safeExtraContactLinks.map((link) => (
                          <a
                            key={`${link.label}-${link.url}`}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between px-3 py-2 rounded bg-surface border border-outline-variant text-sm text-on-surface hover:border-primary/40 hover:text-primary transition-colors"
                          >
                            <span className="truncate">{link.label}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Correspondence Card */}
                <form
                  onSubmit={handleSendNote}
                  className="lg:col-span-7 diary-ruled bg-surface-container-low border border-outline-variant rounded-xl p-6 space-y-4 shadow-sm"
                >
                  <div className="flex items-center justify-between border-b border-outline-variant pb-3">
                    <span className="font-mono text-xs uppercase tracking-widest text-primary font-semibold">
                      Correspondence Note
                    </span>
                    <Send className="w-4 h-4 text-primary" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-outline">
                        Your Name
                      </span>
                      <input
                        type="text"
                        value={noteForm.sender}
                        onChange={(e) => setNoteForm((prev) => ({ ...prev, sender: e.target.value }))}
                        placeholder="Reader or Recruiter"
                        className="w-full rounded border-outline-variant bg-surface text-sm text-on-surface placeholder:text-outline/70 focus:border-primary focus:ring-primary"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-outline">
                        Subject
                      </span>
                      <input
                        type="text"
                        value={noteForm.subject}
                        onChange={(e) =>
                          setNoteForm((prev) => ({ ...prev, subject: e.target.value }))
                        }
                        placeholder="Project or opportunity"
                        className="w-full rounded border-outline-variant bg-surface text-sm text-on-surface placeholder:text-outline/70 focus:border-primary focus:ring-primary"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-outline">
                      Message
                    </span>
                    <textarea
                      rows={4}
                      required
                      value={noteForm.message}
                      onChange={(e) =>
                        setNoteForm((prev) => ({ ...prev, message: e.target.value }))
                      }
                      placeholder={`Write a quick note for ${portfolio.name}...`}
                      className="w-full rounded border-outline-variant bg-surface text-sm text-on-surface placeholder:text-outline/70 focus:border-primary focus:ring-primary"
                    />
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-hover transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      <span>{safeEmail ? 'Compose in Mail App' : 'Copy Note to Clipboard'}</span>
                    </button>

                    {noteStatus === 'sent' && (
                      <span className="text-xs font-medium text-success">
                        Opening your mail app with this note.
                      </span>
                    )}
                    {noteStatus === 'copied' && (
                      <span className="text-xs font-medium text-success">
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
        <footer className="mt-auto border-t border-outline-variant bg-surface-container-low px-5 sm:px-8 lg:px-10 py-6">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-on-surface-variant">
            <p className="font-mono">
              © {CURRENT_YEAR} {portfolio.name} · Bound by Portfolify
            </p>
            <div className="flex flex-wrap items-center gap-4">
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
      <div className="fixed bottom-4 right-4 z-30 flex items-center gap-2 bg-surface-container-low/95 backdrop-blur-md border border-outline-variant rounded-full px-3 py-1.5 shadow-md">
        <Link
          to="/preview"
          className="text-xs font-medium text-on-surface-variant hover:text-on-surface px-2 py-1"
        >
          Folio Preview
        </Link>
        <span className="w-px h-3.5 bg-outline-variant" aria-hidden="true" />
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover px-2 py-1"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Resume</span>
        </Link>
      </div>

      {/* Live Demo Notes Modal */}
      {activeDemoProject && (
        <div
          className="fixed inset-0 z-50 bg-[#17120E]/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          onClick={() => setActiveDemoProject(null)}
        >
          <div
            className="bg-surface border border-outline-variant rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-outline-variant pb-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-primary">
                  Work Notes
                </p>
                <h3
                  id="demo-modal-title"
                  className="font-display text-xl font-bold text-on-surface"
                >
                  {activeDemoProject.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDemoProject(null)}
                aria-label="Close modal"
                className="p-1.5 rounded border border-outline-variant text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-on-surface leading-relaxed">
              {activeDemoProject.demoNotes || activeDemoProject.description}
            </p>

            {activeDemoProject.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeDemoProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded bg-surface-container-low border border-outline-variant font-mono text-xs text-on-surface-variant"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-outline-variant">
              {getSafeExternalUrl(activeDemoProject.githubUrl) && (
                <a
                  href={getSafeExternalUrl(activeDemoProject.githubUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:border-primary/40"
                >
                  <GitHubIcon className="w-3.5 h-3.5" />
                  <span>View Repository</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setActiveDemoProject(null)}
                className="px-4 py-2 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover"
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
