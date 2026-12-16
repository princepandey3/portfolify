import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  Check,
  ChevronRight,
  Code2,
  Copy,
  Database,
  ExternalLink,
  Feather,
  GraduationCap,
  Layout,
  Mail,
  Menu,
  Server,
  ShieldCheck,
  Star,
  Wrench,
  X,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { GitHubIcon, LinkedInIcon } from '../components/SocialIcons';
import { usePortfolio } from '../context/usePortfolio';
import type { ProjectItem, SkillCategories } from '../types/portfolio';
import { getSafeDemoTarget, getSafeEmail, getSafeExternalUrl } from '../utils/formatters';

const SKILL_CATEGORY_META: Array<{
  key: keyof SkillCategories;
  label: string;
  Icon: typeof Code2;
}> = [
  { key: 'programmingLanguages', label: 'Programming Languages', Icon: Code2 },
  { key: 'frontend', label: 'Frontend', Icon: Layout },
  { key: 'backend', label: 'Backend', Icon: Server },
  { key: 'databases', label: 'Databases', Icon: Database },
  { key: 'tools', label: 'Tools', Icon: Wrench },
];

export function PortfolioPage() {
  const { handle } = useParams<{ handle?: string }>();
  const { portfolio, loadPortfolioByHandle } = usePortfolio();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDemoProject, setActiveDemoProject] = useState<ProjectItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showBackBar, setShowBackBar] = useState(true);
  const [failedHandle, setFailedHandle] = useState<string | null>(null);
  const [dismissedErrorHandle, setDismissedErrorHandle] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (handle && handle !== portfolio.contact?.handle) {
      void loadPortfolioByHandle(handle).then((found) => {
        if (active && !found) {
          setFailedHandle(handle);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [handle, portfolio.contact?.handle, loadPortfolioByHandle]);

  const lookupError = Boolean(
    handle &&
      failedHandle === handle &&
      dismissedErrorHandle !== handle &&
      handle !== portfolio.contact?.handle,
  );

  useEffect(() => {
    document.title = portfolio.role
      ? `${portfolio.name} — ${portfolio.role}`
      : `${portfolio.name} — Personal Folio`;
  }, [portfolio.name, portfolio.role]);

  const safeEmail = getSafeEmail(portfolio.contact?.email);
  const safeGithubUrl = getSafeExternalUrl(portfolio.contact?.githubUrl);
  const safeLinkedinUrl = getSafeExternalUrl(portfolio.contact?.linkedinUrl);
  const safeContactExtras = (portfolio.contact?.extraLinks ?? []).filter((l) =>
    Boolean(getSafeExternalUrl(l.url)),
  );

  const hasAbout = Boolean(portfolio.summary && portfolio.summary.length > 0);
  const hasExperience = Boolean(portfolio.experience && portfolio.experience.length > 0);
  const hasEducation = Boolean(portfolio.education && portfolio.education.length > 0);
  const skillGroups = SKILL_CATEGORY_META.filter(
    ({ key }) => portfolio.skills?.[key] && portfolio.skills[key]!.length > 0,
  );
  const hasSkills = skillGroups.length > 0;
  const hasProjects = Boolean(portfolio.projects && portfolio.projects.length > 0);
  const hasCertifications = Boolean(portfolio.certifications && portfolio.certifications.length > 0);
  const hasContact = Boolean(
    safeEmail || safeGithubUrl || safeLinkedinUrl || safeContactExtras.length > 0,
  );

  const navItems = [
    hasAbout ? { id: 'about', label: 'About' } : null,
    hasExperience ? { id: 'experience', label: 'Experience' } : null,
    hasEducation ? { id: 'education', label: 'Education' } : null,
    hasSkills ? { id: 'skills', label: 'Skills' } : null,
    hasProjects ? { id: 'projects', label: 'Projects' } : null,
    hasContact ? { id: 'contact', label: 'Contact' } : null,
  ].filter((item): item is { id: string; label: string } => item !== null);

  const totalSkillsCount = skillGroups.reduce(
    (sum, group) => sum + (portfolio.skills?.[group.key]?.length ?? 0),
    0,
  );

  const brandName = portfolio.logoBrand ?? 'ALEX.DEV';
  const brandParts = brandName.split('.');

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCopyEmail = async () => {
    if (!safeEmail) return;
    try {
      await navigator.clipboard.writeText(safeEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const renderCertificationIcon = (icon?: 'award' | 'shield' | 'star') => {
    if (icon === 'shield') return <ShieldCheck className="w-5 h-5" aria-hidden="true" />;
    if (icon === 'star') return <Star className="w-5 h-5" aria-hidden="true" />;
    return <Award className="w-5 h-5" aria-hidden="true" />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased overflow-x-hidden">
      {/* 1. Sticky Classic Folio Navbar */}
      <header className="sticky top-0 z-30 bg-surface-elevated border-b border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl h-16 flex items-center justify-between gap-sm sm:gap-md">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('top');
            }}
            className="flex items-center gap-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded min-w-0"
          >
            <span className="font-display text-title-md sm:text-title-lg text-on-surface tracking-tight truncate">
              {brandParts.length > 1 ? (
                <>
                  {brandParts[0]}
                  <span className="text-primary">.</span>
                  {brandParts.slice(1).join('.')}
                </>
              ) : (
                brandName
              )}
            </span>
          </a>

          {navItems.length > 0 && (
            <nav aria-label="Portfolio navigation" className="hidden lg:flex items-center gap-xl">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change ease-state-change"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-xs sm:gap-sm shrink-0">
            {hasContact && (
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('contact');
                }}
                className="inline-flex items-center justify-center gap-sm px-md sm:px-lg py-sm rounded-sm bg-primary text-on-primary font-label text-label-md sm:text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change shrink-0 whitespace-nowrap"
              >
                <span>Let&apos;s Connect</span>
              </a>
            )}

            {navItems.length > 0 && (
              <button
                type="button"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm bg-surface text-on-surface border border-outline-variant hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && navItems.length > 0 && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-outline-variant bg-surface-elevated px-md sm:px-lg py-md flex flex-col gap-sm"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className="font-label text-label-md text-on-surface-variant hover:text-primary py-xs"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {lookupError && (
          <div
            role="status"
            className="bg-error-container/50 border-b border-error/30 px-md sm:px-lg py-sm"
          >
            <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-sm">
              <div className="flex items-center gap-xs text-on-error-container font-body text-body-sm">
                <AlertCircle className="w-4 h-4 text-error shrink-0" aria-hidden="true" />
                <span>
                  Portfolio link &ldquo;{handle}&rdquo; was not found or expired on the server. Showing your latest
                  available portfolio instead.
                </span>
              </div>
              <div className="flex items-center gap-sm">
                <Link
                  to="/#resume-upload"
                  className="font-label text-label-sm text-primary hover:underline whitespace-nowrap"
                >
                  Upload Resume
                </Link>
                <button
                  type="button"
                  aria-label="Dismiss notice"
                  onClick={() => setDismissedErrorHandle(handle ?? null)}
                  className="text-on-surface-variant hover:text-on-surface"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. Hero (Split Editorial Folio Layout) */}
        <section className="py-xl sm:py-2xl lg:py-section bg-surface surface-enter-anim">
          <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl lg:gap-2xl items-center">
              {/* Left: Typography & CTAs */}
              <div className="lg:col-span-7 min-w-0 flex flex-col items-start gap-md sm:gap-lg">
                <div className="flex flex-col gap-xs max-w-full">
                  <span className="inline-flex items-center gap-xs font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                    <Feather className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>HELLO, I&apos;M</span>
                  </span>
                  <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface break-words">
                    {portfolio.name}
                  </h1>
                  {portfolio.role && (
                    <p className="font-display italic text-title-lg sm:text-headline-md text-on-surface-variant break-words">
                      {portfolio.role}
                    </p>
                  )}
                </div>

                {portfolio.tagline && (
                  <blockquote className="pl-md border-l-2 border-primary/50 font-body italic text-body-md sm:text-body-lg text-on-surface-variant text-pretty max-w-xl">
                    &ldquo;{portfolio.tagline}&rdquo;
                  </blockquote>
                )}

                <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-sm sm:gap-md pt-xs">
                  {hasProjects && (
                    <a
                      href="#projects"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection('projects');
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-xl py-md rounded-sm bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                    >
                      <span>View My Projects</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}

                  {hasContact && (
                    <a
                      href="#contact"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection('contact');
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-xl py-md rounded-sm bg-surface-elevated text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                    >
                      <span>Contact Me</span>
                    </a>
                  )}
                </div>

                {/* Social Links */}
                {(safeGithubUrl || safeLinkedinUrl) && (
                  <div className="flex items-center gap-sm pt-sm">
                    {safeGithubUrl && (
                      <a
                        href={safeGithubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${portfolio.name} on GitHub`}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-sm bg-surface-elevated border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary transition-colors duration-state-change ease-state-change shadow-paper"
                      >
                        <GitHubIcon className="w-4 h-4" />
                      </a>
                    )}
                    {safeLinkedinUrl && (
                      <a
                        href={safeLinkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${portfolio.name} on LinkedIn`}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-sm bg-surface-elevated border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary transition-colors duration-state-change ease-state-change shadow-paper"
                      >
                        <LinkedInIcon className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Right: Classic Journal Index / Colophon Card */}
              <div className="lg:col-span-5 min-w-0">
                <div className="bg-surface-container-low border border-outline-variant rounded-md p-md sm:p-lg shadow-folio flex flex-col gap-md">
                  <div className="flex items-center justify-between pb-sm border-b border-outline-variant">
                    <div className="flex items-center gap-xs" aria-hidden="true">
                      <Bookmark className="w-3.5 h-3.5 text-primary" />
                      <span className="font-mono text-mono-sm uppercase tracking-[0.12em] text-outline">
                        Ex Libris
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm text-secondary">folio.profile</span>
                  </div>

                  <div className="bg-surface-elevated border border-outline-variant rounded-sm p-md sm:p-lg diary-ruled diary-margin-rule font-mono text-mono-sm text-on-surface flex flex-col gap-xs overflow-x-auto whitespace-pre-wrap break-words">
                    <p className="text-outline uppercase tracking-[0.12em] text-label-sm pb-xs">
                      — Author&apos;s Ledger —
                    </p>
                    <p>
                      <span className="text-outline">Author:</span>{' '}
                      <span className="text-primary font-medium">{portfolio.name}</span>
                    </p>
                    {portfolio.role && (
                      <p>
                        <span className="text-outline">Craft:</span>{' '}
                        <span className="text-on-surface">{portfolio.role}</span>
                      </p>
                    )}
                    {portfolio.profileSnippet?.stack && portfolio.profileSnippet.stack.length > 0 && (
                      <p>
                        <span className="text-outline">Tools:</span>{' '}
                        <span className="text-secondary">{portfolio.profileSnippet.stack.join(' · ')}</span>
                      </p>
                    )}
                    {portfolio.profileSnippet?.focus && (
                      <p>
                        <span className="text-outline">Focus:</span>{' '}
                        <span className="text-on-surface">{portfolio.profileSnippet.focus}</span>
                      </p>
                    )}
                    {portfolio.profileSnippet?.openToOpportunities !== undefined && (
                      <p>
                        <span className="text-outline">Status:</span>{' '}
                        <span className="text-success">
                          {portfolio.profileSnippet.openToOpportunities ? 'Open to new chapters' : 'In residence'}
                        </span>
                      </p>
                    )}
                  </div>

                  {(portfolio.heroStats?.length || hasExperience || hasProjects || hasSkills) && (
                    <div className="grid grid-cols-3 gap-xs sm:gap-sm">
                      {portfolio.heroStats ? (
                        portfolio.heroStats.map((stat) => (
                          <div
                            key={stat.label}
                            className="p-sm rounded-sm bg-surface-elevated border border-outline-variant text-center shadow-paper"
                          >
                            <p className="font-display text-title-md text-on-surface tabular-nums">{stat.value}</p>
                            <p className="font-label text-body-sm text-on-surface-variant">{stat.label}</p>
                          </div>
                        ))
                      ) : (
                        <>
                          {hasExperience && (
                            <div className="p-sm rounded-sm bg-surface-elevated border border-outline-variant text-center shadow-paper">
                              <p className="font-display text-title-md text-on-surface tabular-nums">
                                {portfolio.experience!.length}
                              </p>
                              <p className="font-label text-body-sm text-on-surface-variant">
                                {portfolio.experience!.length === 1 ? 'Role' : 'Roles'}
                              </p>
                            </div>
                          )}
                          {hasProjects && (
                            <div className="p-sm rounded-sm bg-surface-elevated border border-outline-variant text-center shadow-paper">
                              <p className="font-display text-title-md text-on-surface tabular-nums">
                                {portfolio.projects!.length}
                              </p>
                              <p className="font-label text-body-sm text-on-surface-variant">
                                {portfolio.projects!.length === 1 ? 'Project' : 'Projects'}
                              </p>
                            </div>
                          )}
                          {hasSkills && (
                            <div className="p-sm rounded-sm bg-surface-elevated border border-outline-variant text-center shadow-paper">
                              <p className="font-display text-title-md text-on-surface tabular-nums">
                                {totalSkillsCount}
                              </p>
                              <p className="font-label text-body-sm text-on-surface-variant">Skills</p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. About Me */}
        {hasAbout && (
          <section
            id="about"
            className="py-xl sm:py-2xl lg:py-section bg-surface-container-low border-y border-outline-variant"
          >
            <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg lg:gap-xl items-start">
                <div className="lg:col-span-4 min-w-0 flex flex-col gap-xs">
                  <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                    § 01 · Preface
                  </span>
                  <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                    About Me
                  </h2>
                </div>
                <div className="lg:col-span-8 min-w-0 bg-surface-elevated border border-outline-variant rounded-sm p-lg sm:p-xl shadow-paper diary-margin-rule flex flex-col gap-md max-w-prose">
                  {portfolio.summary!.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className={
                        idx === 0
                          ? 'font-body text-body-lg text-on-surface text-pretty'
                          : 'font-body text-body-md text-on-surface-variant text-pretty'
                      }
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 4. Professional Experience (Diary Chronicle Timeline) */}
        {hasExperience && (
          <section id="experience" className="py-xl sm:py-2xl lg:py-section bg-surface">
            <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
              <div className="flex flex-col gap-xs mb-xl sm:mb-2xl">
                <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                  § 02 · Chronicle
                </span>
                <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                  Professional Experience
                </h2>
              </div>

              <div className="max-w-4xl relative pl-md sm:pl-xl ml-xs sm:ml-0 border-l-2 border-outline-variant flex flex-col gap-lg sm:gap-xl">
                {portfolio.experience!.map((item, idx) => (
                  <article
                    key={item.id}
                    className="relative bg-surface-elevated rounded-sm border border-outline-variant p-md sm:p-xl shadow-paper flex flex-col gap-md hover:border-primary/45 transition-colors duration-state-change ease-state-change min-w-0"
                  >
                    <span
                      className={`absolute -left-[24px] sm:-left-[40px] top-7 sm:top-8 w-3.5 h-3.5 rounded-full border-2 border-surface ${
                        idx === 0 ? 'bg-primary' : 'bg-secondary/60'
                      }`}
                      aria-hidden="true"
                    />
                    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-xs pb-sm border-b border-outline-variant">
                      <div className="min-w-0">
                        <h3 className="font-display text-title-lg text-on-surface break-words">{item.role}</h3>
                        <p className="font-body italic text-title-md text-primary break-words">{item.company}</p>
                      </div>
                      <span className="font-mono text-mono-sm text-secondary tabular-nums shrink-0">
                        {item.duration}
                      </span>
                    </header>

                    {item.responsibilities.length > 0 && (
                      <ul className="flex flex-col gap-sm text-on-surface-variant">
                        {item.responsibilities.map((resp, rIdx) => (
                          <li key={rIdx} className="flex items-start gap-sm min-w-0">
                            <ChevronRight className="w-4 h-4 text-primary mt-1.5 shrink-0" aria-hidden="true" />
                            <span className="font-body text-body-md break-words min-w-0">{resp}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {(() => {
                      const validLinks = (item.links ?? []).filter((l) => Boolean(getSafeExternalUrl(l.url)));
                      if (validLinks.length === 0) return null;
                      return (
                        <div className="pt-sm border-t border-outline-variant flex flex-wrap items-center gap-sm">
                          {validLinks.map((link) => {
                            const href = getSafeExternalUrl(link.url)!;
                            return (
                              <a
                                key={href}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-xs px-md py-xs rounded-sm bg-secondary-container text-on-secondary-container border border-outline-variant font-label text-label-sm hover:bg-primary-container hover:text-on-primary-container transition-colors duration-state-change ease-state-change"
                              >
                                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>{link.label}</span>
                              </a>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 5. Education */}
        {hasEducation && (
          <section
            id="education"
            className="py-xl sm:py-2xl lg:py-section bg-surface-container-low border-y border-outline-variant"
          >
            <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
              <div className="flex flex-col gap-xs mb-xl">
                <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                  § 03 · Academic Record
                </span>
                <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">Education</h2>
              </div>

              <div className="max-w-4xl flex flex-col gap-lg">
                {portfolio.education!.map((edu) => (
                  <article
                    key={edu.id}
                    className="bg-surface-elevated rounded-sm border border-outline-variant p-md sm:p-xl shadow-paper flex flex-col sm:flex-row sm:items-start justify-between gap-md diary-margin-rule"
                  >
                    <div className="flex items-start gap-md min-w-0">
                      <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <GraduationCap className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div className="flex flex-col gap-xs min-w-0">
                        <h3 className="font-display text-title-md sm:text-title-lg text-on-surface break-words">
                          {edu.degree}
                        </h3>
                        <p className="font-body italic text-body-md sm:text-title-md text-on-surface-variant break-words">
                          {edu.institution}
                        </p>
                        {edu.details && (
                          <p className="font-body text-body-md text-on-surface-variant pt-xs break-words">
                            {edu.details}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-mono-sm text-primary tabular-nums shrink-0 self-start sm:self-auto pl-14 sm:pl-0">
                      {edu.duration}
                    </span>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 6. Technical Skills */}
        {hasSkills && (
          <section id="skills" className="py-xl sm:py-2xl lg:py-section bg-surface">
            <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
              <div className="flex flex-col gap-xs mb-xl sm:mb-2xl">
                <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                  § 04 · Craft &amp; Tools
                </span>
                <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                  Technical Skills
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
                {skillGroups.map(({ key, label, Icon }) => (
                  <div
                    key={key}
                    className="bg-surface-elevated rounded-sm border border-outline-variant p-lg shadow-paper flex flex-col gap-md"
                  >
                    <div className="flex items-center gap-sm pb-xs border-b border-outline-variant">
                      <Icon className="w-4 h-4 text-primary" aria-hidden="true" />
                      <h3 className="font-display text-title-md text-on-surface">{label}</h3>
                    </div>
                    <div className="flex flex-wrap gap-xs">
                      {portfolio.skills![key]!.map((skill) => (
                        <span
                          key={skill}
                          className="px-md py-xs rounded-sm bg-surface border border-outline-variant font-mono text-mono-sm text-on-surface hover:border-primary/55 transition-colors duration-state-change ease-state-change"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 7. Featured Projects */}
        {hasProjects && (
          <section
            id="projects"
            className="py-xl sm:py-2xl lg:py-section bg-surface-container-low border-y border-outline-variant"
          >
            <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
              <div className="flex flex-col gap-xs mb-xl sm:mb-2xl">
                <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                  § 05 · Selected Works
                </span>
                <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                  Featured Projects
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
                {portfolio.projects!.map((project, idx) => (
                  <article
                    key={project.id}
                    className="bg-surface-elevated rounded-sm border border-outline-variant overflow-hidden shadow-paper flex flex-col justify-between hover:border-primary/45 transition-colors duration-state-change ease-state-change min-w-0"
                  >
                    <div className="flex flex-col min-w-0">
                      {project.imageUrl && (
                        <img
                          src={project.imageUrl}
                          alt={`${project.name} preview`}
                          className="w-full h-44 sm:h-52 object-cover border-b border-outline-variant"
                        />
                      )}
                      <div className="p-md sm:p-lg flex flex-col gap-md min-w-0">
                        <div className="flex items-start justify-between gap-sm">
                          <h3 className="font-display text-title-lg text-on-surface break-words">{project.name}</h3>
                          <span className="font-mono text-mono-sm text-outline shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <p className="font-body text-body-md text-on-surface-variant break-words">
                          {project.description}
                        </p>
                        {project.tags.length > 0 && (
                          <div className="flex flex-wrap gap-xs">
                            {project.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-sm py-xs rounded-sm bg-surface border border-outline-variant font-mono text-mono-sm text-on-surface"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {(() => {
                      const safeProjectGithub = getSafeExternalUrl(project.githubUrl);
                      const safeProjectDemo = getSafeDemoTarget(project.liveDemoUrl);
                      const safeExtras = (project.extraLinks ?? []).filter((l) =>
                        Boolean(getSafeExternalUrl(l.url)),
                      );
                      if (!safeProjectGithub && !safeProjectDemo && safeExtras.length === 0) {
                        return null;
                      }
                      return (
                        <footer className="px-md sm:px-lg py-md bg-surface/60 border-t border-outline-variant flex flex-wrap items-center gap-md">
                          {safeProjectGithub && (
                            <a
                              href={safeProjectGithub}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-xs font-label text-label-md text-on-surface hover:text-primary transition-colors duration-state-change ease-state-change"
                            >
                              <GitHubIcon className="w-4 h-4" />
                              <span>GitHub</span>
                            </a>
                          )}
                          {safeProjectDemo && (
                            <button
                              type="button"
                              onClick={() => {
                                if (safeProjectDemo.startsWith('http')) {
                                  window.open(safeProjectDemo, '_blank', 'noopener,noreferrer');
                                } else {
                                  setActiveDemoProject(project);
                                }
                              }}
                              className="inline-flex items-center gap-xs font-label text-label-md text-primary hover:underline"
                            >
                              <ExternalLink className="w-4 h-4" aria-hidden="true" />
                              <span>Live Demo</span>
                            </button>
                          )}
                          {safeExtras.map((extra) => {
                            const href = getSafeExternalUrl(extra.url)!;
                            return (
                              <a
                                key={href}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-xs font-label text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change ease-state-change"
                              >
                                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                                <span>{extra.label}</span>
                              </a>
                            );
                          })}
                        </footer>
                      );
                    })()}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 8. Certifications and Achievements */}
        {hasCertifications && (
          <section id="certifications" className="py-xl sm:py-2xl lg:py-section bg-surface">
            <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
              <div className="flex flex-col gap-xs mb-xl sm:mb-2xl">
                <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                  § 06 · Honors &amp; Credentials
                </span>
                <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                  Certifications &amp; Achievements
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-md sm:gap-lg items-stretch">
                {portfolio.certifications!.map((cert) => (
                  <article
                    key={cert.id}
                    className="bg-surface-elevated rounded-sm border border-outline-variant p-md sm:p-lg shadow-paper flex items-start gap-md min-w-0"
                  >
                    <span className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                      {renderCertificationIcon(cert.icon)}
                    </span>
                    <div className="flex flex-col gap-xs min-w-0">
                      <h3 className="font-display text-title-md text-on-surface break-words">{cert.title}</h3>
                      {cert.issuer && (
                        <p className="font-body text-body-sm text-on-surface-variant break-words">{cert.issuer}</p>
                      )}
                      {(() => {
                        const validCertLinks = (cert.links ?? []).filter((l) =>
                          Boolean(getSafeExternalUrl(l.url)),
                        );
                        if (validCertLinks.length === 0) return null;
                        return (
                          <div className="flex flex-wrap items-center gap-xs pt-xs">
                            {validCertLinks.map((link) => {
                              const href = getSafeExternalUrl(link.url)!;
                              return (
                                <a
                                  key={href}
                                  href={href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-xs px-sm py-xs rounded-sm bg-surface border border-outline-variant font-label text-label-sm text-primary hover:border-primary transition-colors duration-state-change ease-state-change"
                                >
                                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  <span>{link.label}</span>
                                </a>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 9. Contact / Correspondence */}
        {hasContact && (
          <section
            id="contact"
            className="py-xl sm:py-2xl lg:py-section bg-surface-container-low border-t border-outline-variant"
          >
            <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
              <div className="max-w-3xl mx-auto bg-surface-elevated rounded-md border border-outline-variant p-lg sm:p-xl lg:p-2xl shadow-folio text-center flex flex-col items-center gap-lg">
                <div className="flex flex-col gap-xs">
                  <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                    § 07 · Correspondence
                  </span>
                  <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                    Let&apos;s Work Together
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant max-w-lg mx-auto">
                    Have an engineering role, technical collaboration, or product idea in mind? Send a note directly.
                  </p>
                </div>

                {safeEmail && (
                  <div className="max-w-full inline-flex flex-wrap items-center justify-center gap-sm px-md py-xs rounded-sm bg-surface border border-outline-variant">
                    <span className="font-mono text-mono-sm text-on-surface break-all">{safeEmail}</span>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-xs text-primary font-label text-label-sm hover:underline shrink-0"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                          <span className="text-success">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-sm sm:gap-md">
                  {safeEmail && (
                    <a
                      href={`mailto:${safeEmail}`}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-xl py-md rounded-sm bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      <span>Send Email</span>
                    </a>
                  )}

                  {safeLinkedinUrl && (
                    <a
                      href={safeLinkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-md rounded-sm bg-surface text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
                    >
                      <LinkedInIcon className="w-4 h-4" />
                      <span>LinkedIn</span>
                    </a>
                  )}

                  {safeGithubUrl && (
                    <a
                      href={safeGithubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-md rounded-sm bg-surface text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
                    >
                      <GitHubIcon className="w-4 h-4" />
                      <span>GitHub</span>
                    </a>
                  )}

                  {safeContactExtras.map((link) => {
                    const href = getSafeExternalUrl(link.url)!;
                    return (
                      <a
                        key={href}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-md rounded-sm bg-surface text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
                      >
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        <span>{link.label}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 10. Colophon Footer */}
      <footer
        className={`bg-surface-elevated border-t border-outline-variant pt-xl ${
          showBackBar ? 'pb-20 sm:pb-xl' : 'pb-xl'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl flex flex-col sm:flex-row items-center justify-between gap-md text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-xs sm:gap-sm">
            <span className="font-display text-title-md text-on-surface">{portfolio.name}</span>
            <span className="font-mono text-body-sm text-on-surface-variant">
              © 2026 {portfolio.name}. All rights reserved.
            </span>
          </div>
          <div className="flex items-center justify-center gap-lg">
            {safeGithubUrl && (
              <a
                href={safeGithubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-body-sm text-on-surface-variant hover:text-primary"
              >
                GitHub
              </a>
            )}
            {safeLinkedinUrl && (
              <a
                href={safeLinkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-body-sm text-on-surface-variant hover:text-primary"
              >
                LinkedIn
              </a>
            )}
            {safeEmail && (
              <a
                href={`mailto:${safeEmail}`}
                className="font-label text-body-sm text-on-surface-variant hover:text-primary"
              >
                Email
              </a>
            )}
          </div>
        </div>
      </footer>

      {/* Discreet Bookmark Ribbon Switcher back to Portfolify Preview / Home */}
      {showBackBar && (
        <div className="fixed bottom-sm sm:bottom-md left-md right-md sm:left-auto sm:right-md z-40 flex items-center justify-between sm:justify-start gap-xs bg-surface-elevated border border-outline-variant rounded-sm px-md py-xs shadow-folio">
          <div className="flex items-center gap-xs min-w-0">
            <Link
              to="/preview"
              className="inline-flex items-center gap-xs font-label text-label-sm text-primary hover:underline truncate"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Folio Preview</span>
            </Link>
            <span className="text-outline-variant shrink-0" aria-hidden="true">
              ·
            </span>
            <Link
              to="/"
              className="font-label text-label-sm text-on-surface-variant hover:text-on-surface whitespace-nowrap"
            >
              Upload Resume
            </Link>
          </div>
          <button
            type="button"
            aria-label="Dismiss navigation bar"
            onClick={() => setShowBackBar(false)}
            className="ml-xs text-outline hover:text-on-surface shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Project Live Demo Modal */}
      {activeDemoProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-md"
          onClick={() => setActiveDemoProject(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-elevated rounded-md border border-outline-variant shadow-folio flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="px-lg py-md border-b border-outline-variant flex items-center justify-between gap-md">
              <div>
                <h3 id="demo-modal-title" className="font-display text-title-lg text-on-surface">
                  {activeDemoProject.name} — Live Preview
                </h3>
                <p className="font-mono text-mono-sm text-on-surface-variant">
                  {activeDemoProject.tags.join(' · ')}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close live demo preview"
                onClick={() => setActiveDemoProject(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-sm border border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            {activeDemoProject.imageUrl && (
              <img
                src={activeDemoProject.imageUrl}
                alt={`${activeDemoProject.name} live demo`}
                className="w-full max-h-80 object-cover border-b border-outline-variant"
              />
            )}

            <div className="p-lg flex flex-col gap-md">
              <p className="font-body text-body-md text-on-surface-variant">
                {activeDemoProject.demoNotes ?? activeDemoProject.description}
              </p>
              <div className="flex flex-wrap items-center justify-end gap-sm pt-sm border-t border-outline-variant">
                {getSafeExternalUrl(activeDemoProject.githubUrl) && (
                  <a
                    href={getSafeExternalUrl(activeDemoProject.githubUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-xs px-lg py-sm rounded-sm border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
                  >
                    <GitHubIcon className="w-4 h-4" />
                    <span>View Source on GitHub</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveDemoProject(null)}
                  className="inline-flex items-center gap-xs px-lg py-sm rounded-sm bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover"
                >
                  <span>Close Preview</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
