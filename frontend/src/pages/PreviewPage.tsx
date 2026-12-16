import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ExternalLink,
  Lock,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PortfolifyHeader } from '../components/PortfolifyHeader';
import { usePortfolio } from '../context/usePortfolio';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function PreviewPage() {
  const navigate = useNavigate();
  const { portfolio } = usePortfolio();
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    document.title = 'Your Portfolio is Ready! — Portfolify';
  }, []);

  const skillList = [
    ...(portfolio.skills?.programmingLanguages ?? []),
    ...(portfolio.skills?.frontend ?? []),
    ...(portfolio.skills?.backend ?? []),
    ...(portfolio.skills?.databases ?? []),
    ...(portfolio.skills?.tools ?? []),
  ];

  const projects = portfolio.projects ?? [];
  const experience = portfolio.experience ?? [];
  const education = portfolio.education ?? [];
  const initials = getInitials(portfolio.name);
  const handle = portfolio.contact?.handle ?? 'alex-sharma';
  const githubDisplay = portfolio.contact?.githubUrl?.replace(/^https?:\/\//, '') ?? 'github.com/alexsharma';

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-low text-on-surface overflow-x-hidden">
      <PortfolifyHeader variant="preview" />

      <main className="flex-1 py-lg sm:py-xl lg:py-2xl">
        <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl flex flex-col gap-lg sm:gap-xl">
          {/* Success Header + Primary Actions */}
          <section aria-label="Success summary" className="flex flex-col lg:flex-row lg:items-center justify-between gap-md sm:gap-lg">
            <div className="flex items-start gap-md min-w-0">
              <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-success-container text-success flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-xs min-w-0">
                <h1 className="font-headline text-display-md-mobile sm:text-headline-lg text-on-surface">
                  Your Portfolio is Ready!
                </h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  We&apos;ve transformed your resume into a professional online portfolio.
                </p>
              </div>
            </div>

            <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-sm sm:gap-md shrink-0">
              <button
                type="button"
                onClick={() => navigate('/#resume-upload')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-surface text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Upload Another Resume</span>
              </button>

              <Link
                to={`/portfolio/${handle}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
              >
                <span>Open Full Portfolio</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* Portfolio Information Card */}
          <section aria-label="Portfolio information">
            <article className="bg-surface rounded-md border border-outline-variant p-lg lg:p-xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-lg">
              <div className="flex items-center gap-md">
                <div
                  className="w-14 h-14 rounded-full bg-primary-container text-on-primary-container border border-primary/20 flex items-center justify-center shrink-0"
                  aria-label={`${portfolio.name} initials`}
                >
                  <span className="font-title text-title-lg">{initials}</span>
                </div>
                <div className="flex flex-col gap-xs">
                  <h2 className="font-title text-title-lg text-on-surface">{portfolio.name}</h2>
                  {portfolio.role && (
                    <p className="font-body text-body-md text-on-surface-variant">{portfolio.role}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-sm lg:gap-md">
                {education.length > 0 && (
                  <div className="px-md py-sm rounded bg-surface-container-low border border-outline-variant flex items-center gap-xs">
                    <Check className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-md text-on-surface">Education</span>
                  </div>
                )}
                {experience.length > 0 && (
                  <div className="px-md py-sm rounded bg-surface-container-low border border-outline-variant flex items-center gap-xs">
                    <Check className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-md text-on-surface">Experience</span>
                  </div>
                )}
                {projects.length > 0 && (
                  <div className="px-md py-sm rounded bg-surface-container-low border border-outline-variant flex items-center gap-xs">
                    <Check className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-md text-on-surface">Projects</span>
                    <span className="font-mono text-mono-sm text-primary tabular-nums ml-xs">{projects.length}</span>
                  </div>
                )}
                {skillList.length > 0 && (
                  <div className="px-md py-sm rounded bg-surface-container-low border border-outline-variant flex items-center gap-xs">
                    <Check className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-md text-on-surface">Skills</span>
                    <span className="font-mono text-mono-sm text-primary tabular-nums ml-xs">{skillList.length}</span>
                  </div>
                )}
              </div>
            </article>
          </section>

          {/* Large Embedded Website Preview Card */}
          <section aria-label="Generated portfolio preview">
            <div className="bg-surface rounded-lg border border-outline-variant shadow-sm overflow-hidden flex flex-col">
              {/* Preview Toolbar */}
              <div className="px-md sm:px-lg py-sm sm:py-md bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-sm sm:gap-md">
                <div className="flex items-center gap-sm sm:gap-md min-w-0 flex-1">
                  <div className="hidden sm:flex items-center gap-xs shrink-0" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" />
                    <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" />
                    <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" />
                  </div>
                  <div className="min-w-0 flex-1 sm:flex-initial max-w-full px-sm sm:px-md py-xs rounded bg-surface border border-outline-variant flex items-center gap-xs">
                    <Lock className="w-3.5 h-3.5 text-success shrink-0" aria-hidden="true" />
                    <span className="font-mono text-mono-sm text-on-surface-variant truncate">
                      portfolify.app/{handle}
                    </span>
                  </div>
                </div>

                {/* Desktop & Mobile Preview Toggles */}
                <div
                  className="flex items-center gap-xs bg-surface p-xs rounded border border-outline-variant shrink-0"
                  role="tablist"
                  aria-label="Preview viewport size"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewportMode === 'desktop'}
                    onClick={() => setViewportMode('desktop')}
                    className={`inline-flex items-center gap-xs px-md py-xs rounded-sm font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                      viewportMode === 'desktop'
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewportMode === 'mobile'}
                    onClick={() => setViewportMode('mobile')}
                    className={`inline-flex items-center gap-xs px-md py-xs rounded-sm font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                      viewportMode === 'mobile'
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Mobile</span>
                  </button>
                </div>
              </div>

              {/* Miniature Actual Generated Personal Portfolio */}
              <div className="p-sm sm:p-xl bg-surface-container flex justify-center">
                <div
                  className={`bg-surface rounded-md border border-outline-variant shadow-sm overflow-hidden transition-all duration-surface-enter ease-surface-enter ${
                    viewportMode === 'mobile' ? 'w-full max-w-[390px]' : 'w-full'
                  }`}
                >
                  {/* Miniature Portfolio Navbar */}
                  <div className="px-md sm:px-lg py-sm sm:py-md border-b border-outline-variant flex items-center justify-between gap-md">
                    <Link to="/portfolio" className="font-title text-title-md text-on-surface hover:text-primary">
                      {portfolio.name}
                    </Link>
                    {viewportMode === 'desktop' && (
                      <div className="hidden sm:flex items-center gap-lg">
                        <Link to="/portfolio#about" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
                          About
                        </Link>
                        <Link to="/portfolio#projects" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
                          Projects
                        </Link>
                        <Link to="/portfolio#experience" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
                          Experience
                        </Link>
                        <Link to="/portfolio#contact" className="font-body text-body-sm text-primary hover:underline">
                          Contact
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* Miniature Portfolio Content */}
                  <div className="p-md sm:p-2xl flex flex-col gap-xl sm:gap-2xl">
                    {/* Mini Hero */}
                    <div
                      className={`flex justify-between gap-lg ${
                        viewportMode === 'mobile' ? 'flex-col' : 'flex-col sm:flex-row sm:items-center'
                      }`}
                    >
                      <div className="flex flex-col gap-sm max-w-xl">
                        {portfolio.role && (
                          <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm self-start">
                            {portfolio.role}
                          </span>
                        )}
                        <h3 className="font-headline text-headline-lg text-on-surface">
                          {portfolio.tagline ?? `${portfolio.name} — Personal Portfolio`}
                        </h3>
                        {portfolio.summary?.[0] && (
                          <p className="font-body text-body-md text-on-surface-variant">{portfolio.summary[0]}</p>
                        )}
                      </div>
                      <div className="w-16 h-16 rounded-full bg-primary-container text-on-primary-container border border-primary/20 flex items-center justify-center shrink-0">
                        <span className="font-title text-title-lg">{initials}</span>
                      </div>
                    </div>

                    {/* Mini Projects Grid */}
                    {projects.length > 0 && (
                      <div className="flex flex-col gap-md">
                        <div className="flex items-center justify-between gap-sm flex-wrap">
                          <h4 className="font-title text-title-md text-on-surface">
                            Featured Projects ({projects.length})
                          </h4>
                          {portfolio.contact?.githubUrl && (
                            <span className="font-mono text-mono-sm text-primary">{githubDisplay}</span>
                          )}
                        </div>
                        <div
                          className={`grid grid-cols-1 gap-lg ${
                            viewportMode === 'desktop' ? 'md:grid-cols-2' : ''
                          }`}
                        >
                          {projects.slice(0, 2).map((proj) => (
                            <div
                              key={proj.id}
                              className="rounded-md border border-outline-variant bg-surface-container-low overflow-hidden flex flex-col"
                            >
                              {proj.imageUrl && (
                                <img
                                  src={proj.imageUrl}
                                  alt={`${proj.name} preview`}
                                  className="w-full h-40 object-cover border-b border-outline-variant"
                                />
                              )}
                              <div className="p-md flex flex-col gap-xs">
                                <h5 className="font-title text-title-md text-on-surface">{proj.name}</h5>
                                <p className="font-body text-body-sm text-on-surface-variant">{proj.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Mini Experience & Skills Row */}
                    {(experience.length > 0 || education.length > 0 || skillList.length > 0) && (
                      <div
                        className={`grid grid-cols-1 gap-lg pt-md border-t border-outline-variant ${
                          viewportMode === 'desktop' ? 'md:grid-cols-2' : ''
                        }`}
                      >
                        {(experience.length > 0 || education.length > 0) && (
                          <div className="flex flex-col gap-sm">
                            <h4 className="font-title text-title-md text-on-surface">Experience &amp; Education</h4>
                            {experience[0] && (
                              <div className="p-md rounded bg-surface-container-low border border-outline-variant flex flex-col gap-xs">
                                <p className="font-label text-label-lg text-on-surface">
                                  {experience[0].role} · {experience[0].company}
                                </p>
                                <p className="font-body text-body-sm text-on-surface-variant">
                                  {experience[0].duration}
                                </p>
                              </div>
                            )}
                            {education[0] && (
                              <div className="p-md rounded bg-surface-container-low border border-outline-variant flex flex-col gap-xs">
                                <p className="font-label text-label-lg text-on-surface">{education[0].degree}</p>
                                <p className="font-body text-body-sm text-on-surface-variant">
                                  {education[0].duration} · {education[0].institution}
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {skillList.length > 0 && (
                          <div className="flex flex-col gap-sm">
                            <h4 className="font-title text-title-md text-on-surface">
                              Extracted Skills ({skillList.length})
                            </h4>
                            <div className="flex flex-wrap gap-xs">
                              {skillList.slice(0, 8).map((skill) => (
                                <span
                                  key={skill}
                                  className="px-sm py-xs rounded bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Automated Generation & Privacy Notes */}
          <section
            aria-label="Generation and privacy information"
            className="bg-surface rounded-md border border-outline-variant p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md"
          >
            <div className="flex items-start gap-sm">
              <Sparkles className="w-4 h-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <p className="font-body text-body-sm text-on-surface-variant">
                {portfolio.sourceFile?.extractionNote ? (
                  portfolio.sourceFile.extractionNote
                ) : (
                  <>
                    This portfolio was generated automatically from{' '}
                    <span className="text-on-surface font-medium">
                      {portfolio.sourceFile?.name ?? 'Alex_Sharma_Resume.pdf'}
                    </span>
                    . Review any section before publishing.
                  </>
                )}
              </p>
            </div>
            <div className="flex items-start gap-sm">
              <ShieldCheck className="w-4 h-4 text-success mt-0.5 shrink-0" aria-hidden="true" />
              <p className="font-body text-body-sm text-on-surface-variant">
                Privacy protected: your source PDF is processed locally and never shared publicly.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
