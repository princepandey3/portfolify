import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Briefcase,
  Check,
  CloudUpload,
  Cpu,
  FileSearch,
  FileText,
  FolderOpen,
  Globe,
  LayoutTemplate,
  MonitorSmartphone,
  Sparkles,
  UploadCloud,
  Wand2,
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
    document.title = 'Portfolify — AI Resume to Portfolio Generator';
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
                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                  Your Resume Deserves <span className="text-primary">More Than a PDF</span>.
                </h1>

                <p className="font-body text-body-md sm:text-body-lg text-on-surface-variant text-pretty max-w-xl">
                  Transform your resume into a stunning professional portfolio website in seconds. Just upload your
                  resume and let AI do the rest.
                </p>

                <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-sm sm:gap-md pt-xs">
                  <button
                    type="button"
                    onClick={scrollToUpload}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-xl py-md rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Generate My Portfolio</span>
                  </button>

                  <a
                    href="#how-it-works"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-surface text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                  >
                    <span>See How It Works</span>
                    <ArrowDown className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Resume-to-Portfolio Illustration */}
              <div className="lg:col-span-6 min-w-0">
                <div className="bg-surface-container-low border border-outline-variant rounded-lg p-md sm:p-lg shadow-sm flex flex-col gap-md">
                  <div className="grid grid-cols-1 sm:grid-cols-11 gap-md items-center">
                    {/* Source PDF Resume Card */}
                    <div className="sm:col-span-5 bg-surface border border-outline-variant rounded-md p-md flex flex-col gap-sm">
                      <div className="flex items-center justify-between gap-xs pb-sm border-b border-outline-variant">
                        <div className="flex items-center gap-xs min-w-0">
                          <FileText className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                          <span className="font-mono text-mono-sm text-on-surface truncate">Resume.pdf</span>
                        </div>
                        <span className="px-sm py-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm shrink-0">
                          PDF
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
                      <div className="flex flex-wrap gap-xs pt-xs">
                        <span className="h-5 w-12 rounded bg-surface-container-low border border-outline-variant" />
                        <span className="h-5 w-14 rounded bg-surface-container-low border border-outline-variant" />
                        <span className="h-5 w-10 rounded bg-surface-container-low border border-outline-variant" />
                      </div>
                    </div>

                    {/* Transformation Arrow */}
                    <div className="sm:col-span-1 flex items-center justify-center py-xs sm:py-0">
                      <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                        <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" aria-hidden="true" />
                      </span>
                    </div>

                    {/* Generated Live Portfolio Card */}
                    <div className="sm:col-span-5 bg-surface border border-primary/30 rounded-md overflow-hidden shadow-sm flex flex-col">
                      <div className="px-sm py-xs bg-surface-container border-b border-outline-variant flex items-center justify-between gap-xs">
                        <div className="flex items-center gap-xs" aria-hidden="true">
                          <span className="w-2 h-2 rounded-full bg-outline-variant" />
                          <span className="w-2 h-2 rounded-full bg-outline-variant" />
                        </div>
                        <span className="font-mono text-mono-sm text-on-surface-variant truncate">
                          portfolify.app/maya
                        </span>
                      </div>
                      <div className="p-md flex flex-col gap-sm">
                        <div className="flex items-center gap-sm">
                          <img
                            src="/images/avatar_maya.jpg"
                            alt="Maya Lin portfolio avatar"
                            className="w-9 h-9 rounded-full object-cover border border-outline-variant shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-label text-label-md text-on-surface truncate">Maya Lin</p>
                            <p className="font-body text-body-sm text-on-surface-variant truncate">Product Engineer</p>
                          </div>
                        </div>
                        <img
                          src="/images/project_telemetry.jpg"
                          alt="Generated portfolio project preview"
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
                className={`bg-secondary-container border-2 border-dashed rounded-lg p-lg sm:p-xl lg:p-3xl text-center flex flex-col items-center gap-md sm:gap-lg transition-colors duration-state-change ease-state-change ${
                  isDragging ? 'border-primary bg-primary-container/40' : 'border-primary/40'
                }`}
              >
                <span className="w-14 h-14 rounded-full bg-surface text-primary border border-outline-variant shadow-sm flex items-center justify-center">
                  <CloudUpload className="w-7 h-7" aria-hidden="true" />
                </span>

                <div className="flex flex-col gap-xs">
                  <h2 className="font-headline text-headline-md text-on-surface">Drag and drop your resume here</h2>
                  <p className="font-body text-body-md text-on-surface-variant">or browse files from your computer</p>
                </div>

                <div className="flex flex-col items-center gap-md w-full max-w-md">
                  <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-sm">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-xl py-md rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                    >
                      <FolderOpen className="w-4 h-4" aria-hidden="true" />
                      <span>Browse Files</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleTrySample}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-sm px-lg py-md rounded bg-surface text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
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
                    <div className="w-full bg-surface border border-outline-variant rounded-md p-md flex flex-col sm:flex-row sm:items-center justify-between gap-md text-left">
                      <div className="flex items-center gap-sm min-w-0">
                        <FileText className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="font-label text-label-md text-on-surface truncate">{selectedFile.name}</p>
                          <p className="font-mono text-mono-sm text-on-surface-variant">
                            {formatFileSize(selectedFile.size)} · Ready
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={handleGenerateFromSelectedFile}
                        className="inline-flex items-center justify-center gap-xs px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change ease-state-change shrink-0 disabled:opacity-60"
                      >
                        <span>{isUploading ? 'Uploading...' : 'Generate Portfolio'}</span>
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
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                How It Works
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Go from a static PDF document to a live, shareable portfolio website in three effortless steps.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-lg items-stretch">
              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex flex-col gap-md">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                  <UploadCloud className="w-5 h-5" aria-hidden="true" />
                </span>
                <header>
                  <h3 className="font-title text-title-lg text-on-surface">Upload Resume</h3>
                </header>
                <p className="font-body text-body-md text-on-surface-variant">
                  Drop your existing PDF resume into Portfolify. Single-column or multi-column layouts work cleanly.
                </p>
              </article>

              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex flex-col gap-md">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                  <Cpu className="w-5 h-5" aria-hidden="true" />
                </span>
                <header>
                  <h3 className="font-title text-title-lg text-on-surface">AI Extracts Information</h3>
                </header>
                <p className="font-body text-body-md text-on-surface-variant">
                  Our AI parses your work history, projects, education, and skills into structured sections
                  automatically.
                </p>
              </article>

              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex flex-col gap-md">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                  <Globe className="w-5 h-5" aria-hidden="true" />
                </span>
                <header>
                  <h3 className="font-title text-title-lg text-on-surface">Get Your Portfolio</h3>
                </header>
                <p className="font-body text-body-md text-on-surface-variant">
                  Review your generated portfolio, customize any details, and publish a responsive website in one click.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-2xl lg:py-section bg-surface-container-low border-t border-outline-variant">
          <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="max-w-2xl mx-auto text-center flex flex-col gap-sm mb-2xl">
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Everything you need to stand out
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Built to turn plain resume text into a polished web presence without manual formatting.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex items-start gap-lg">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <FileSearch className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Smart Resume Parsing</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Accurately reads complex PDF formatting, dates, hyperlinks, and bullet points without losing context.
                  </p>
                </div>
              </article>

              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex items-start gap-lg">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <LayoutTemplate className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Professional Portfolio Design</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Clean typography, balanced whitespace, and recruiter-friendly layouts tailored to showcase your best
                    work.
                  </p>
                </div>
              </article>

              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex items-start gap-lg">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <Wand2 className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Automatic Information Extraction</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Groups your experience, case studies, skills, and contact links into ready-to-publish website
                    sections.
                  </p>
                </div>
              </article>

              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex items-start gap-lg">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <MonitorSmartphone className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-lg text-on-surface">Responsive Portfolio Website</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Every generated portfolio looks sharp across 1440px desktop monitors, tablets, and mobile phones.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-2xl lg:py-section bg-surface border-t border-outline-variant">
          <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl">
            <div className="max-w-2xl mx-auto text-center flex flex-col gap-sm mb-2xl">
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Simple, transparent pricing
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Start for free and publish your portfolio in seconds. Upgrade only when you want a custom domain or code
                export.
              </p>
            </div>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
              {/* Starter */}
              <article className="bg-surface rounded-md border border-outline-variant p-xl shadow-sm flex flex-col justify-between gap-xl">
                <div className="flex flex-col gap-lg">
                  <header className="flex flex-col gap-xs">
                    <h3 className="font-title text-title-lg text-on-surface">Starter</h3>
                    <div className="flex items-baseline gap-xs">
                      <span className="font-display text-display-md-mobile md:text-display-md text-on-surface tabular-nums">
                        $0
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">forever</span>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">
                      Everything you need to turn your PDF resume into a live portfolio.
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
                        Automatic AI resume parsing &amp; sync
                      </span>
                    </li>
                  </ul>
                </div>
                <footer className="pt-md border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={scrollToUpload}
                    className="w-full inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-surface text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
                  >
                    <span>Start for Free</span>
                  </button>
                </footer>
              </article>

              {/* Pro */}
              <article className="bg-surface rounded-md border-2 border-primary p-xl shadow-sm flex flex-col justify-between gap-xl">
                <div className="flex flex-col gap-lg">
                  <header className="flex flex-col gap-xs">
                    <div className="flex items-center justify-between gap-sm">
                      <h3 className="font-title text-title-lg text-on-surface">Pro</h3>
                      <span className="px-sm py-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                        Most Popular
                      </span>
                    </div>
                    <div className="flex items-baseline gap-xs">
                      <span className="font-display text-display-md-mobile md:text-display-md text-on-surface tabular-nums">
                        $12
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">/ month</span>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">
                      For job seekers who want a custom domain, premium themes, and full code export.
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
                        All 12 portfolio themes &amp; color presets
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
                    className="w-full inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
                  >
                    <span>Get Started with Pro</span>
                  </button>
                </footer>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-surface border-t border-outline-variant py-xl sm:py-2xl">
        <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-lg">
          <div className="flex flex-col gap-sm max-w-md">
            <div className="flex items-center gap-sm">
              <span className="w-7 h-7 rounded bg-primary text-on-primary flex items-center justify-center">
                <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="font-title text-title-md text-on-surface">Portfolify</span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              AI-powered Resume to Portfolio Generator. Turn your PDF resume into a modern personal website in seconds.
            </p>
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">© 2026 Portfolify. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
