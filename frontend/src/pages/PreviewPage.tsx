import { useEffect, useState } from 'react';
import {
  BookCheck,
  Check,
  ExternalLink,
  Feather,
  Lock,
  Monitor,
  ShieldCheck,
  Smartphone,
  Upload,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PortfolifyHeader } from '../components/PortfolifyHeader';
import { NightSkyStars } from '../components/NightSkyStars';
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
    document.title = 'Your Story is Bound! — Portfolify';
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
  const githubDisplay = portfolio.contact?.githubUrl?.replace(/^https?:\/\//, '');
  const isSampleAlex = Boolean(portfolio.sourceFile?.isSample && portfolio.name === 'Alex Sharma');

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-low text-on-surface overflow-x-hidden">
      <PortfolifyHeader variant="preview" />

      <main className="flex-1 py-lg sm:py-xl lg:py-2xl">
        <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl flex flex-col gap-lg sm:gap-xl">
          {/* Success Banner with Scenic Backdrop */}
          <section
            aria-label="Success summary"
            className="relative overflow-hidden rounded-lg border border-outline-variant bg-on-surface p-md sm:p-lg lg:p-xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-md sm:gap-lg"
          >
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-0">
              <img src="/images/scenic_hero_bg.jpg" alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-on-surface/80 via-on-surface/65 to-on-surface/45" />
              <NightSkyStars variant="banner" />
            </div>

            <div className="relative z-10 flex items-start gap-md min-w-0">
              <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-success-container text-success flex items-center justify-center shrink-0">
                <BookCheck className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-xs min-w-0">
                <h1 className="font-headline text-display-md-mobile sm:text-headline-lg text-on-primary">
                  Your Story is Bound!
                </h1>
                <p className="font-body text-body-md text-on-primary/90">
                  We&apos;ve transcribed your resume into a quiet, personal portfolio ready for the world.
                </p>
              </div>
            </div>

            <div className="relative z-10 w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-sm sm:gap-md shrink-0">
              <button
                type="button"
                onClick={() => navigate('/#resume-upload')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-surface/95 text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Try Another Draft</span>
              </button>

              <Link
                to={`/portfolio/${handle}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
              >
                <span>Open Full Journal</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* Journal Summary Card */}
          <section aria-label="Portfolio information">
            <article className="bg-surface rounded-md border border-outline-variant p-md sm:p-lg lg:p-xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-lg">
              <div className="flex items-center gap-md min-w-0">
                {isSampleAlex ? (
                  <img
                    src="/images/avatar_alex.jpg"
                    alt="Alex Sharma portrait"
                    className="w-14 h-14 rounded-full object-cover border border-primary/30 shrink-0"
                  />
                ) : (
                  <div
                    className="w-14 h-14 rounded-full bg-primary-container text-on-primary-container border border-primary/30 flex items-center justify-center shrink-0"
                    aria-label={`${portfolio.name} initials`}
                  >
                    <span className="font-display text-title-lg">{initials}</span>
                  </div>
                )}
                <div className="flex flex-col gap-xs min-w-0">
                  <h2 className="font-title text-title-lg text-on-surface truncate">{portfolio.name}</h2>
                  {portfolio.role && (
                    <p className="font-body text-body-md text-on-surface-variant italic truncate">
                      {portfolio.role} · Personal Chronicle
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-sm lg:gap-md">
                {education.length > 0 && (
                  <div className="px-md py-sm rounded bg-surface-container-low border border-outline-variant flex items-center gap-xs">
                    <Check className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-md text-on-surface">Studies</span>
                  </div>
                )}
                {experience.length > 0 && (
                  <div className="px-md py-sm rounded bg-surface-container-low border border-outline-variant flex items-center gap-xs">
                    <Check className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-md text-on-surface">Chronicle</span>
                  </div>
                )}
                {projects.length > 0 && (
                  <div className="px-md py-sm rounded bg-surface-container-low border border-outline-variant flex items-center gap-xs">
                    <Check className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-md text-on-surface">Works</span>
                    <span className="font-mono text-mono-sm text-primary tabular-nums ml-xs">{projects.length}</span>
                  </div>
                )}
                {skillList.length > 0 && (
                  <div className="px-md py-sm rounded bg-surface-container-low border border-outline-variant flex items-center gap-xs">
                    <Check className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-md text-on-surface">Craft</span>
                    <span className="font-mono text-mono-sm text-primary tabular-nums ml-xs">{skillList.length}</span>
                  </div>
                )}
              </div>
            </article>
          </section>

          {/* Large Embedded Journal Preview Card */}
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

              {/* Miniature Bound vCard Journal Preview */}
              <div className="p-sm sm:p-xl bg-surface-container flex justify-center">
                <div
                  className={`bg-surface rounded-md border border-outline-variant shadow-sm overflow-hidden flex transition-all duration-surface-enter ease-surface-enter ${
                    viewportMode === 'mobile' ? 'w-full max-w-[390px] flex-col' : 'w-full flex-col lg:flex-row'
                  }`}
                >
                  {/* Mini Left Diary Index Sidebar */}
                  <div
                    className={`shrink-0 bg-surface-container-low p-md flex flex-col items-center text-center gap-sm border-outline-variant ${
                      viewportMode === 'mobile' ? 'border-b' : 'border-b lg:w-48 lg:border-b-0 lg:border-r'
                    }`}
                  >
                    {isSampleAlex ? (
                      <img
                        src="/images/avatar_alex.jpg"
                        alt={portfolio.name}
                        className="w-12 h-12 rounded-full object-cover border border-primary/30"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container border border-primary/30 flex items-center justify-center">
                        <span className="font-display text-title-md">{initials}</span>
                      </div>
                    )}
                    <div className="min-w-0 max-w-full">
                      <p className="font-title text-title-md text-on-surface truncate">{portfolio.name}</p>
                      <p className="font-body text-body-sm text-primary italic">Field Notes</p>
                    </div>
                    {viewportMode === 'desktop' && (
                      <div className="hidden lg:flex flex-col w-full gap-xs pt-sm border-t border-outline-variant text-left">
                        <span className="px-sm py-xs rounded bg-primary-container text-on-primary-container font-label text-label-sm">
                          Cover
                        </span>
                        {portfolio.summary && portfolio.summary.length > 0 && (
                          <span className="px-sm py-xs font-label text-label-sm text-on-surface-variant">Foreword</span>
                        )}
                        {(experience.length > 0 || education.length > 0 || skillList.length > 0) && (
                          <span className="px-sm py-xs font-label text-label-sm text-on-surface-variant">
                            Chronicle
                          </span>
                        )}
                        {projects.length > 0 && (
                          <span className="px-sm py-xs font-label text-label-sm text-on-surface-variant">Works</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Mini Right Journal Pages */}
                  <div className="flex-1 min-w-0 flex flex-col">
                    {/* Mini Scenic Cover */}
                    <div className="relative overflow-hidden p-lg lg:p-xl bg-on-surface text-center flex flex-col items-center gap-xs">
                      <img
                        src="/images/scenic_hero_bg.jpg"
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-on-surface/65" />
                      <div className="relative z-10 flex flex-col items-center gap-xs">
                        <span className="font-mono text-mono-sm text-primary-container">ENTRY NO. 01 · DEC 2026</span>
                        <h3 className="font-headline text-headline-lg text-on-primary uppercase">
                          {portfolio.name}
                        </h3>
                        <p className="font-body text-body-md text-on-primary/90 italic">
                          {portfolio.tagline ?? portfolio.role ?? 'Personal Chronicle'}
                        </p>
                      </div>
                    </div>

                    {/* Mini Ruled Journal Entries */}
                    <div className="p-md sm:p-lg diary-ruled flex flex-col gap-lg">
                      {projects.length > 0 && (
                        <>
                          <div className="flex items-center justify-between gap-sm flex-wrap">
                            <h4 className="font-title text-title-md text-on-surface">
                              Selected Works ({projects.length})
                            </h4>
                            {githubDisplay && (
                              <span className="font-mono text-mono-sm text-primary truncate">{githubDisplay}</span>
                            )}
                          </div>
                          <div
                            className={`grid grid-cols-1 gap-md ${
                              viewportMode === 'desktop' ? 'md:grid-cols-2' : ''
                            }`}
                          >
                            {projects.slice(0, 2).map((proj) => (
                              <div
                                key={proj.id}
                                className="rounded-md border border-outline-variant bg-surface overflow-hidden flex flex-col"
                              >
                                {proj.imageUrl && (
                                  <img
                                    src={proj.imageUrl}
                                    alt={`${proj.name} preview`}
                                    className="w-full h-32 object-cover border-b border-outline-variant"
                                  />
                                )}
                                <div className="p-md flex flex-col gap-xs">
                                  <h5 className="font-title text-title-md text-on-surface">{proj.name}</h5>
                                  <p className="font-body text-body-sm text-on-surface-variant">{proj.description}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}

                      {(experience.length > 0 || education.length > 0) && (
                        <div
                          className={`grid grid-cols-1 gap-md pt-md border-t border-outline-variant ${
                            viewportMode === 'desktop' ? 'md:grid-cols-2' : ''
                          }`}
                        >
                          {experience[0] && (
                            <div className="p-md rounded bg-surface-container-low border border-outline-variant flex flex-col gap-xs">
                              <p className="font-label text-label-lg text-on-surface">
                                {experience[0].role} · {experience[0].company}
                              </p>
                              <p className="font-body text-body-sm text-on-surface-variant">{experience[0].duration}</p>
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
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Automated Transcription & Privacy Notes */}
          <section
            aria-label="Generation and privacy information"
            className="bg-surface rounded-md border border-outline-variant p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md"
          >
            <div className="flex items-start gap-sm">
              <Feather className="w-4 h-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <p className="font-body text-body-sm text-on-surface-variant">
                {portfolio.sourceFile?.extractionNote ? (
                  portfolio.sourceFile.extractionNote
                ) : (
                  <>
                    Transcribed automatically from{' '}
                    <span className="text-on-surface font-medium">
                      {portfolio.sourceFile?.name ?? 'Alex_Sharma_Resume.pdf'}
                    </span>
                    . Proofread any chapter before sharing.
                  </>
                )}
              </p>
            </div>
            <div className="flex items-start gap-sm">
              <ShieldCheck className="w-4 h-4 text-success mt-0.5 shrink-0" aria-hidden="true" />
              <p className="font-body text-body-sm text-on-surface-variant">
                Kept private: your original PDF stays protected and is never shared publicly.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
