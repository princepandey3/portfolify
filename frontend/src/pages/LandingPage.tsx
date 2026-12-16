import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Check,
  CloudUpload,
  Feather,
  FileSearch,
  FileText,
  FolderOpen,
  LayoutTemplate,
  MonitorSmartphone,
  Sparkles,
  UploadCloud,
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
    document.title = 'Portfolify — Turn Your Resume Into a Personal Folio';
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
      setErrorMessage('Please select a PDF file (.pdf).');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setSelectedFile(null);
      setErrorMessage('File exceeds the 10 MB limit. Please upload a smaller PDF.');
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
        {/* Hero */}
        <section id="home" className="py-xl sm:py-2xl lg:py-3xl bg-surface">
          <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl lg:gap-2xl items-center">
              <div className="lg:col-span-6 min-w-0 flex flex-col items-start gap-md sm:gap-lg">
                <span className="inline-flex items-center gap-xs font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                  <Feather className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Personal Folio Press</span>
                </span>

                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                  Your Career Story Deserves <span className="italic text-primary">More Than a PDF</span>.
                </h1>

                <p className="font-body text-body-md sm:text-body-lg text-on-surface-variant text-pretty max-w-xl">
                  Transform your static resume into a warm, timeless personal portfolio written like a curated journal—in
                  seconds, with zero manual entry.
                </p>

                <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-sm sm:gap-md pt-xs">
                  <button
                    type="button"
                    onClick={scrollToUpload}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-xl py-md rounded-sm bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                  >
                    <Feather className="w-4 h-4" aria-hidden="true" />
                    <span>Compose My Folio</span>
                  </button>

                  <a
                    href="#how-it-works"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-md rounded-sm bg-surface-elevated text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                  >
                    <span>See How It Works</span>
                    <ArrowDown className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Resume-to-Diary-Folio Illustration */}
              <div className="lg:col-span-6 min-w-0">
                <div className="bg-surface-container-low border border-outline-variant rounded-md p-md sm:p-lg shadow-folio flex flex-col gap-md">
                  <div className="flex items-center justify-between border-b border-outline-variant pb-xs">
                    <span className="font-mono text-mono-sm uppercase tracking-[0.12em] text-outline">
                      Desk Edition · Transformation
                    </span>
                    <span className="font-mono text-mono-sm text-secondary">No. 01</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-11 gap-md items-center">
                    {/* Source PDF Resume Card */}
                    <div className="sm:col-span-5 bg-surface-elevated border border-outline-variant rounded-sm p-md flex flex-col gap-sm shadow-paper">
                      <div className="flex items-center justify-between gap-xs pb-sm border-b border-outline-variant">
                        <div className="flex items-center gap-xs min-w-0">
                          <FileText className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                          <span className="font-mono text-mono-sm text-on-surface truncate">Resume.pdf</span>
                        </div>
                        <span className="px-sm py-xs rounded-sm bg-secondary-container text-on-secondary-container font-mono text-label-sm shrink-0">
                          PDF
                        </span>
                      </div>
                      <div className="flex flex-col gap-xs pt-xs">
                        <div className="h-2.5 w-3/4 rounded-sm bg-surface-container-high" />
                        <div className="h-2 w-1/2 rounded-sm bg-surface-container" />
                      </div>
                      <div className="flex flex-col gap-xs pt-xs">
                        <div className="h-2 w-full rounded-sm bg-surface-container" />
                        <div className="h-2 w-5/6 rounded-sm bg-surface-container" />
                        <div className="h-2 w-4/6 rounded-sm bg-surface-container" />
                      </div>
                      <div className="flex flex-wrap gap-xs pt-xs">
                        <span className="h-5 w-12 rounded-sm bg-surface-container-low border border-outline-variant" />
                        <span className="h-5 w-14 rounded-sm bg-surface-container-low border border-outline-variant" />
                        <span className="h-5 w-10 rounded-sm bg-surface-container-low border border-outline-variant" />
                      </div>
                    </div>

                    {/* Transformation Arrow */}
                    <div className="sm:col-span-1 flex items-center justify-center py-xs sm:py-0">
                      <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container border border-primary/20 flex items-center justify-center">
                        <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" aria-hidden="true" />
                      </span>
                    </div>

                    {/* Generated Diary Folio Card */}
                    <div className="sm:col-span-5 bg-surface-elevated border border-primary/35 rounded-sm overflow-hidden shadow-paper flex flex-col">
                      <div className="px-sm py-xs bg-surface-container border-b border-outline-variant flex items-center justify-between gap-xs">
                        <div className="flex items-center gap-xs" aria-hidden="true">
                          <span className="w-2 h-2 rounded-full bg-primary/50" />
                          <span className="w-2 h-2 rounded-full bg-secondary/50" />
                        </div>
                        <span className="font-mono text-mono-sm text-on-surface-variant truncate">
                          portfolify.app/maya
                        </span>
                      </div>
                      <div className="p-md diary-ruled diary-margin-rule flex flex-col gap-sm">
                        <div className="flex items-center gap-sm">
                          <img
                            src="/images/avatar_maya.jpg"
                            alt="Maya Lin portfolio avatar"
                            className="w-9 h-9 rounded-full object-cover border border-outline-variant shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-display text-title-md text-on-surface truncate">Maya Lin</p>
                            <p className="font-body italic text-body-sm text-on-surface-variant truncate">
                              Product Engineer
                            </p>
                          </div>
                        </div>
                        <img
                          src="/images/project_telemetry.jpg"
                          alt="Generated portfolio project preview"
                          className="w-full h-24 rounded-sm object-cover border border-outline-variant"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Resume Upload */}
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
                className={`bg-surface-elevated border-2 border-dashed rounded-md p-lg sm:p-xl lg:p-3xl text-center flex flex-col items-center gap-md sm:gap-lg shadow-paper transition-colors duration-state-change ease-state-change ${
                  isDragging ? 'border-primary bg-primary-container/25' : 'border-primary/35'
                }`}
              >
                <span className="w-14 h-14 rounded-full bg-primary-container text-primary border border-primary/20 flex items-center justify-center">
                  <CloudUpload className="w-7 h-7" aria-hidden="true" />
                </span>

                <div className="flex flex-col gap-xs">
                  <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-secondary">
                    Manuscript Desk
                  </span>
                  <h2 className="font-display text-headline-lg text-on-surface">
                    Place your resume manuscript here
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Drag &amp; drop a PDF or browse files from your desk
                  </p>
                </div>

                <div className="flex flex-col items-center gap-md w-full max-w-md">
                  <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-sm">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-xl py-md rounded-sm bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                    >
                      <FolderOpen className="w-4 h-4" aria-hidden="true" />
                      <span>Browse Files</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleTrySample}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-md rounded-sm bg-surface text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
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
                    aria-label="Browse PDF resume file"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) validateAndAcceptFile(file);
                    }}
                  />

                  {selectedFile ? (
                    <div className="w-full bg-surface border border-outline-variant rounded-sm p-md flex flex-col sm:flex-row sm:items-center justify-between gap-md text-left">
                      <div className="flex items-center gap-sm min-w-0">
                        <FileText className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="font-label text-label-md text-on-surface truncate">{selectedFile.name}</p>
                          <p className="font-mono text-mono-sm text-on-surface-variant">
                            {formatFileSize(selectedFile.size)} · Ready to bind
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={handleGenerateFromSelectedFile}
                        className="inline-flex items-center justify-center gap-xs px-lg py-sm rounded-sm bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change ease-state-change shrink-0 disabled:opacity-60"
                      >
                        <span>{isUploading ? 'Uploading...' : 'Bind Portfolio'}</span>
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
                        {errorMessage ?? 'PDF files only · Max file size 10 MB'}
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

        {/* How It Works */}
        <section id="how-it-works" className="py-2xl lg:py-section bg-surface">
          <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="max-w-2xl mx-auto text-center flex flex-col gap-sm mb-2xl">
              <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                Chapter I · The Process
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                How It Works
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Go from a plain PDF manuscript to a bound, shareable personal folio in three quiet steps.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-lg items-stretch">
              <article className="bg-surface-elevated rounded-sm border border-outline-variant p-xl shadow-paper flex flex-col gap-md diary-margin-rule">
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center">
                    <UploadCloud className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-mono-sm text-outline">01</span>
                </div>
                <header>
                  <h3 className="font-title text-title-lg text-on-surface">Submit Resume</h3>
                </header>
                <p className="font-body text-body-md text-on-surface-variant">
                  Drop your existing PDF resume onto the desk. Single-column or multi-column layouts are read cleanly.
                </p>
              </article>

              <article className="bg-surface-elevated rounded-sm border border-outline-variant p-xl shadow-paper flex flex-col gap-md diary-margin-rule">
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center">
                    <Feather className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-mono-sm text-outline">02</span>
                </div>
                <header>
                  <h3 className="font-title text-title-lg text-on-surface">Curate &amp; Extract</h3>
                </header>
                <p className="font-body text-body-md text-on-surface-variant">
                  Our parser catalogs your work history, projects, education, embedded links, and skills into structured
                  chapters.
                </p>
              </article>

              <article className="bg-surface-elevated rounded-sm border border-outline-variant p-xl shadow-paper flex flex-col gap-md diary-margin-rule">
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center">
                    <BookOpen className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-mono-sm text-outline">03</span>
                </div>
                <header>
                  <h3 className="font-title text-title-lg text-on-surface">Open Your Folio</h3>
                </header>
                <p className="font-body text-body-md text-on-surface-variant">
                  Inspect your generated folio across desktop and mobile views, and open the full responsive portfolio in
                  one click.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-2xl lg:py-section bg-surface-container-low border-t border-outline-variant">
          <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="max-w-2xl mx-auto text-center flex flex-col gap-sm mb-2xl">
              <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                Chapter II · Craftsmanship
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Thoughtful details on every page
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Built to turn static resume lines into an editorial web presence without manual formatting.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
              <article className="bg-surface-elevated rounded-sm border border-outline-variant p-xl shadow-paper flex items-start gap-lg">
                <span className="w-11 h-11 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <FileSearch className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Coordinate-Aware Parsing</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Reads PDF lines, wrapped bullets, dates, and embedded hyperlink annotations without losing context.
                  </p>
                </div>
              </article>

              <article className="bg-surface-elevated rounded-sm border border-outline-variant p-xl shadow-paper flex items-start gap-lg">
                <span className="w-11 h-11 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <LayoutTemplate className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Classic Literary Typography</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Warm ivory stationery, balanced sepia rules, and bookish serif hierarchy designed for effortless
                    reading.
                  </p>
                </div>
              </article>

              <article className="bg-surface-elevated rounded-sm border border-outline-variant p-xl shadow-paper flex items-start gap-lg">
                <span className="w-11 h-11 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Truthful Section Handling</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Automatically omits sections that aren&apos;t in your resume—never inventing personal details or empty
                    placeholders.
                  </p>
                </div>
              </article>

              <article className="bg-surface-elevated rounded-sm border border-outline-variant p-xl shadow-paper flex items-start gap-lg">
                <span className="w-11 h-11 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <MonitorSmartphone className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Responsive Across Every Screen</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Every bound folio adapts cleanly from wide desktop monitors down to handheld mobile viewports.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Pricing / Editions */}
        <section id="pricing" className="py-2xl lg:py-section bg-surface border-t border-outline-variant">
          <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="max-w-2xl mx-auto text-center flex flex-col gap-sm mb-2xl">
              <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-primary">
                Chapter III · Editions
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Simple, transparent editions
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Begin for free and compose your folio in seconds. Upgrade only for custom domains or exported source.
              </p>
            </div>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
              {/* Starter */}
              <article className="bg-surface-elevated rounded-sm border border-outline-variant p-xl shadow-paper flex flex-col justify-between gap-xl">
                <div className="flex flex-col gap-lg">
                  <header className="flex flex-col gap-xs">
                    <span className="font-mono text-mono-sm uppercase tracking-[0.12em] text-outline">Edition I</span>
                    <h3 className="font-title text-title-lg text-on-surface">Pocket Folio</h3>
                    <div className="flex items-baseline gap-xs">
                      <span className="font-display text-display-md-mobile md:text-display-md text-on-surface tabular-nums">
                        $0
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">forever</span>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">
                      Everything needed to turn your PDF resume into a classic personal portfolio.
                    </p>
                  </header>
                  <ul className="flex flex-col gap-sm">
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">1 published portfolio website</span>
                    </li>
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">Free portfolify.app/your-name URL</span>
                    </li>
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">
                        Automatic resume &amp; link extraction
                      </span>
                    </li>
                  </ul>
                </div>
                <footer className="pt-md border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={scrollToUpload}
                    className="w-full inline-flex items-center justify-center gap-sm px-lg py-sm rounded-sm bg-surface text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
                  >
                    <span>Start for Free</span>
                  </button>
                </footer>
              </article>

              {/* Pro */}
              <article className="bg-surface-elevated rounded-sm border-2 border-primary p-xl shadow-folio flex flex-col justify-between gap-xl">
                <div className="flex flex-col gap-lg">
                  <header className="flex flex-col gap-xs">
                    <div className="flex items-center justify-between gap-sm">
                      <span className="font-mono text-mono-sm uppercase tracking-[0.12em] text-primary">
                        Edition II
                      </span>
                      <span className="px-sm py-xs rounded-sm bg-primary-container text-on-primary-container font-label text-label-sm">
                        Collector&apos;s Pick
                      </span>
                    </div>
                    <h3 className="font-title text-title-lg text-on-surface">Archival Pro</h3>
                    <div className="flex items-baseline gap-xs">
                      <span className="font-display text-display-md-mobile md:text-display-md text-on-surface tabular-nums">
                        $12
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">/ month</span>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">
                      For engineers and writers who want a custom domain, seasonal stationery themes, and code export.
                    </p>
                  </header>
                  <ul className="flex flex-col gap-sm">
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">
                        Connect any custom domain with SSL
                      </span>
                    </li>
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">
                        All 12 diary &amp; editorial theme presets
                      </span>
                    </li>
                    <li className="flex items-center gap-sm">
                      <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span className="font-body text-body-md text-on-surface">
                        Export clean React + Tailwind CSS code
                      </span>
                    </li>
                  </ul>
                </div>
                <footer className="pt-md border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={scrollToUpload}
                    className="w-full inline-flex items-center justify-center gap-sm px-lg py-sm rounded-sm bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
                  >
                    <span>Begin With Pro</span>
                  </button>
                </footer>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-surface-elevated border-t border-outline-variant py-xl sm:py-2xl">
        <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-lg">
          <div className="flex flex-col gap-sm max-w-md">
            <div className="flex items-center gap-sm">
              <span className="w-7 h-7 rounded-sm bg-primary text-on-primary flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="font-display text-title-md text-on-surface">Portfolify</span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              Personal Folio Press. Turn your PDF resume into a classic personal journal portfolio in seconds.
            </p>
          </div>
          <p className="font-mono text-mono-sm text-on-surface-variant">© 2026 Portfolify. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
