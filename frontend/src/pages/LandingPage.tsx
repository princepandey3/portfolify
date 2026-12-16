import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BookMarked,
  BookOpen,
  BookPlus,
  Bookmark,
  Check,
  Feather,
  FileSearch,
  FileText,
  FolderOpen,
  MonitorSmartphone,
  Sparkles,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PortfolifyHeader } from '../components/PortfolifyHeader';
import { usePortfolio } from '../context/usePortfolio';
import { formatFileSize } from '../utils/formatters';

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export function LandingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { startSampleGeneration, startFileUpload, uploadStatus } = usePortfolio();
  const isUploading = uploadStatus === 'uploading';

  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadSectionRef = useRef<HTMLElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Portfolify — Turn Your Resume Into a Personal Journal';
  }, []);

  useEffect(() => {
    if (location.hash === '#resume-upload') {
      uploadSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  const scrollToUpload = () => {
    uploadSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const validateAndAcceptFile = (file: File) => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setSelectedFile(null);
      setErrorMessage('Please choose a PDF manuscript (.pdf).');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setSelectedFile(null);
      setErrorMessage('File exceeds the 10 MB limit. Please choose a smaller PDF.');
      return;
    }
    setErrorMessage(null);
    setSelectedFile(file);
  };

  const handleGenerateFromSelectedFile = () => {
    if (!selectedFile || isUploading) return;
    void startFileUpload(selectedFile);
    navigate('/processing');
  };

  const handleTrySample = () => {
    if (isUploading) return;
    void startSampleGeneration();
    navigate('/processing');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      validateAndAcceptFile(file);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface overflow-x-hidden">
      <PortfolifyHeader variant="landing" onGetStarted={scrollToUpload} />

      <main className="flex-1">
        {/* Hero with Scenic Background & Falling Stars */}
        <section id="home" className="relative overflow-hidden py-xl sm:py-2xl lg:py-3xl bg-on-surface">
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            <img src="/images/scenic_hero_bg.jpg" alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-on-surface/85 via-on-surface/65 to-on-surface/45" />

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
            <span
              className="falling-star"
              style={{ top: '40px', left: '92%', animationDelay: '2.3s', animationDuration: '5.0s' }}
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

          <div className="relative z-10 max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl lg:gap-2xl items-center">
              {/* Left: Diary Preface & CTAs */}
              <div className="lg:col-span-6 min-w-0 flex flex-col items-start gap-md sm:gap-lg">
                <span className="font-mono text-mono-sm text-primary-container tracking-wider">
                  PREFACE · DEC 16, 2026
                </span>
                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-primary text-balance">
                  Dear Resume, You Deserve <span className="italic text-primary-container">More Than a PDF</span>.
                </h1>

                <p className="font-body text-body-md sm:text-body-lg text-on-primary/90 text-pretty max-w-xl">
                  Turn your career milestones into a living personal chronicle in seconds. Tuck in your PDF and let us
                  pen the chapters for you.
                </p>

                <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-sm sm:gap-md pt-xs">
                  <button
                    type="button"
                    onClick={scrollToUpload}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-xl py-md rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                  >
                    <Feather className="w-4 h-4" aria-hidden="true" />
                    <span>Write My Story</span>
                  </button>

                  <a
                    href="#how-it-works"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-surface/95 text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                  >
                    <span>Read How It Works</span>
                    <ArrowDown className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Right: Resume-to-Diary Illustration */}
              <div className="lg:col-span-6 min-w-0">
                <div className="bg-surface/95 border border-outline-variant rounded-lg p-md sm:p-lg shadow-md flex flex-col gap-md">
                  <div className="grid grid-cols-1 sm:grid-cols-11 gap-md items-center">
                    {/* Source PDF Page */}
                    <div className="sm:col-span-5 bg-surface-container-low border border-outline-variant rounded-md p-md flex flex-col gap-sm">
                      <div className="flex items-center justify-between gap-xs pb-sm border-b border-outline-variant">
                        <div className="flex items-center gap-xs min-w-0">
                          <FileText className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                          <span className="font-mono text-mono-sm text-on-surface truncate">Resume.pdf</span>
                        </div>
                        <span className="px-sm py-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm shrink-0">
                          Draft
                        </span>
                      </div>
                      <div className="flex flex-col gap-xs pt-xs">
                        <div className="h-2.5 w-3/4 rounded-full bg-surface-container-high" />
                        <div className="h-2 w-1/2 rounded-full bg-surface-container" />
                      </div>
                      <div className="flex flex-col gap-xs pt-xs">
                        <div className="h-2 w-full rounded-full bg-surface-container" />
                        <div className="h-2 w-5/6 rounded-full bg-surface-container" />
                        <div className="h-2 w-4/6 rounded-full bg-surface-container" />
                      </div>
                    </div>

                    {/* Transformation Arrow */}
                    <div className="sm:col-span-1 flex items-center justify-center py-xs sm:py-0">
                      <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                        <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" aria-hidden="true" />
                      </span>
                    </div>

                    {/* Bound Journal Card */}
                    <div className="sm:col-span-5 bg-surface border border-primary/30 rounded-md overflow-hidden shadow-sm flex flex-col">
                      <div className="px-sm py-xs bg-surface-container border-b border-outline-variant flex items-center justify-between gap-xs">
                        <span className="font-mono text-mono-sm text-on-surface-variant truncate">journal/maya-lin</span>
                        <Bookmark className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                      </div>
                      <div className="p-md diary-ruled flex flex-col gap-sm">
                        <div className="flex items-center gap-sm">
                          <img
                            src="/images/avatar_maya.jpg"
                            alt="Maya Lin journal portrait"
                            className="w-9 h-9 rounded-full object-cover border border-outline-variant shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-label text-label-md text-on-surface truncate">Maya Lin</p>
                            <p className="font-body text-body-sm text-on-surface-variant italic truncate">
                              Product Engineer
                            </p>
                          </div>
                        </div>
                        <img
                          src="/images/project_telemetry.jpg"
                          alt="Bound journal project entry"
                          className="w-full h-24 rounded object-cover border border-outline-variant"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Resume Upload (First Page) */}
        <section
          id="resume-upload"
          ref={uploadSectionRef}
          className="py-xl sm:py-2xl lg:py-section bg-surface-container-low border-y border-outline-variant"
        >
          <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="max-w-3xl mx-auto">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`bg-surface diary-ruled border-2 border-dashed rounded-lg p-lg sm:p-xl lg:p-3xl text-center flex flex-col items-center gap-md sm:gap-lg shadow-sm transition-colors duration-state-change ease-state-change ${
                  isDragging ? 'border-primary bg-primary-container/25' : 'border-primary/40'
                }`}
              >
                <span className="w-14 h-14 rounded-full bg-primary-container text-primary border border-primary/20 flex items-center justify-center">
                  <BookPlus className="w-7 h-7" aria-hidden="true" />
                </span>

                <div className="flex flex-col gap-xs">
                  <span className="font-mono text-mono-sm text-primary">PAGE ONE · BEGIN HERE</span>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Tuck your resume into the first page
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant italic">
                    or choose a file waiting on your desk
                  </p>
                </div>

                <div className="flex flex-col items-center gap-md w-full max-w-md">
                  <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-sm">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-xl py-md rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                    >
                      <FolderOpen className="w-4 h-4" aria-hidden="true" />
                      <span>Choose PDF File</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleTrySample}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-surface-container-low text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                    >
                      <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
                      <span>Try Sample (Alex Sharma)</span>
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    aria-label="Choose PDF resume file"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) validateAndAcceptFile(file);
                    }}
                  />

                  {selectedFile ? (
                    <div className="w-full bg-surface-container-low border border-outline-variant rounded-md p-md flex flex-col sm:flex-row sm:items-center justify-between gap-md text-left">
                      <div className="flex items-center gap-sm min-w-0">
                        <FileText className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="font-label text-label-md text-on-surface truncate">{selectedFile.name}</p>
                          <p className="font-mono text-mono-sm text-on-surface-variant">
                            {formatFileSize(selectedFile.size)} · Ready to transcribe
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={handleGenerateFromSelectedFile}
                        className="inline-flex items-center justify-center gap-xs px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change ease-state-change shrink-0 disabled:opacity-60"
                      >
                        <span>{isUploading ? 'Uploading...' : 'Bind Journal'}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-xs">
                      <p
                        className={`font-body text-body-sm ${
                          errorMessage ? 'text-error font-medium' : 'text-on-surface-variant'
                        }`}
                      >
                        {errorMessage ?? 'PDF manuscripts only · Up to 10 MB'}
                      </p>
                      <a
                        href="/samples/Alex_Sharma_Resume.pdf"
                        download="Alex_Sharma_Resume.pdf"
                        className="font-label text-label-sm text-primary hover:underline"
                      >
                        Download synthetic sample PDF (Alex_Sharma_Resume.pdf)
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works (Three Quiet Chapters) */}
        <section id="how-it-works" className="py-2xl lg:py-section bg-surface">
          <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="max-w-2xl mx-auto text-center flex flex-col gap-sm mb-2xl">
              <span className="font-mono text-mono-sm text-primary">TABLE OF CONTENTS</span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Three Quiet Chapters
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                From a loose PDF draft to a bound personal portfolio in three unhurried steps.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-lg items-stretch">
              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex flex-col gap-md">
                <span className="font-mono text-mono-sm text-primary">CHAPTER I</span>
                <header>
                  <h3 className="font-title text-title-lg text-on-surface">Tuck In Your Resume</h3>
                </header>
                <p className="font-body text-body-md text-on-surface-variant">
                  Place your PDF resume onto the desk. Single-column letters or detailed CVs read just as smoothly.
                </p>
              </article>

              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex flex-col gap-md">
                <span className="font-mono text-mono-sm text-primary">CHAPTER II</span>
                <header>
                  <h3 className="font-title text-title-lg text-on-surface">Every Milestone Noted</h3>
                </header>
                <p className="font-body text-body-md text-on-surface-variant">
                  We read through your roles, studies, and projects, indexing every date and craft note automatically.
                </p>
              </article>

              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex flex-col gap-md">
                <span className="font-mono text-mono-sm text-primary">CHAPTER III</span>
                <header>
                  <h3 className="font-title text-title-lg text-on-surface">Your Story, Bound</h3>
                </header>
                <p className="font-body text-body-md text-on-surface-variant">
                  Review the finished pages, inspect desktop &amp; pocket views, and share your live journal in one click.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Features (Margin Notes) */}
        <section id="features" className="py-2xl lg:py-section bg-surface-container-low border-t border-outline-variant">
          <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="max-w-2xl mx-auto text-center flex flex-col gap-sm mb-2xl">
              <span className="font-mono text-mono-sm text-primary">CRAFT &amp; DETAIL</span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Crafted Like a Keepsake
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Designed to turn plain bullet points into warm, memorable reading without manual formatting.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex items-start gap-lg">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <FileSearch className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Thoughtful Page Reading</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Reads dates, hyperlinks, and project notes from your PDF without losing the thread of your story.
                  </p>
                </div>
              </article>

              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex items-start gap-lg">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <BookMarked className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Heirloom Typography</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Bookish serif headings, generous paper margins, and calm spacing that invite recruiters to linger.
                  </p>
                </div>
              </article>

              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex items-start gap-lg">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <Feather className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Careful Life Chronology</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Organizes your work chapters, studies, and tools into clean sections that read effortlessly.
                  </p>
                </div>
              </article>

              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex items-start gap-lg">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <MonitorSmartphone className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Readable on Every Desk</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Every bound portfolio opens cleanly across 1440px monitors, tablets, and pocket screens.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Pricing (Editions) */}
        <section id="pricing" className="py-2xl lg:py-section bg-surface border-t border-outline-variant">
          <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="max-w-2xl mx-auto text-center flex flex-col gap-sm mb-2xl">
              <span className="font-mono text-mono-sm text-primary">EDITIONS</span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Pick Your Edition
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Start your first journal free. Upgrade only when you want a custom domain or full manuscript export.
              </p>
            </div>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
              {/* Pocket Edition */}
              <article className="bg-surface-container-low rounded-md border border-outline-variant p-xl shadow-sm flex flex-col justify-between gap-xl">
                <div className="flex flex-col gap-lg">
                  <header className="flex flex-col gap-xs">
                    <h3 className="font-title text-title-lg text-on-surface">Pocket Edition</h3>
                    <div className="flex items-baseline gap-xs">
                      <span className="font-display text-display-md-mobile md:text-display-md text-on-surface tabular-nums">
                        $0
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant italic">forever</span>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">
                      Everything needed to turn your PDF resume into a living personal journal.
                    </p>
                  </header>
                  <ul className="flex flex-col gap-sm">
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">1 published portfolio journal</span>
                    </li>
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">
                        Free portfolify.app/your-name address
                      </span>
                    </li>
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">Automatic resume transcription</span>
                    </li>
                  </ul>
                </div>
                <footer className="pt-md border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={scrollToUpload}
                    className="w-full inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-surface text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container transition-colors duration-state-change ease-state-change"
                  >
                    <span>Begin Free Journal</span>
                  </button>
                </footer>
              </article>

              {/* Leatherbound Edition */}
              <article className="bg-surface rounded-md border-2 border-primary p-xl shadow-sm flex flex-col justify-between gap-xl">
                <div className="flex flex-col gap-lg">
                  <header className="flex flex-col gap-xs">
                    <div className="flex items-center justify-between gap-sm">
                      <h3 className="font-title text-title-lg text-on-surface">Leatherbound Edition</h3>
                      <span className="px-sm py-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                        Reader&apos;s Choice
                      </span>
                    </div>
                    <div className="flex items-baseline gap-xs">
                      <span className="font-display text-display-md-mobile md:text-display-md text-on-surface tabular-nums">
                        $12
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant italic">/ month</span>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">
                      For storytellers who want a custom domain, bespoke paper themes, and full code export.
                    </p>
                  </header>
                  <ul className="flex flex-col gap-sm">
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">Connect any custom domain with SSL</span>
                    </li>
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">All 12 diary bindings &amp; ink presets</span>
                    </li>
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">
                        Export clean React + Tailwind CSS pages
                      </span>
                    </li>
                  </ul>
                </div>
                <footer className="pt-md border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={scrollToUpload}
                    className="w-full inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
                  >
                    <span>Choose Leatherbound</span>
                  </button>
                </footer>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-surface-container-low border-t border-outline-variant py-xl sm:py-2xl">
        <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-lg">
          <div className="flex flex-col gap-sm max-w-md">
            <div className="flex items-center gap-sm">
              <span className="w-7 h-7 rounded bg-primary text-on-primary flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="font-title text-title-md text-on-surface">Portfolify</span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              AI-powered Resume to Portfolio Journal. Turn your PDF resume into a quiet, personal website in seconds.
            </p>
          </div>
          <p className="font-mono text-mono-sm text-on-surface-variant">© 2026 Portfolify · Bound with care.</p>
        </div>
      </footer>
    </div>
  );
}
