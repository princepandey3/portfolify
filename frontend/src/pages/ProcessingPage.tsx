import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Feather,
  FileText,
  Loader2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PortfolifyHeader } from '../components/PortfolifyHeader';
import { usePortfolio } from '../context/usePortfolio';

const STAGES = [
  'I. Manuscript received',
  'II. Reading & extracting details',
  'III. Cataloging skills & chronicle',
  'IV. Composing portfolio chapters',
  'V. Binding your personal folio',
];

export function ProcessingPage() {
  const navigate = useNavigate();
  const { portfolio, pendingFileMeta, uploadStatus, uploadError, resetUploadState } = usePortfolio();

  const [progress, setProgress] = useState(20);

  useEffect(() => {
    document.title = 'Binding Your Personal Folio — Portfolify';
  }, []);

  useEffect(() => {
    if (uploadStatus === 'error') {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setProgress((prev) => {
        const cap = uploadStatus === 'uploading' ? 88 : 100;
        if (prev >= cap) {
          if (cap === 100) window.clearInterval(interval);
          return cap;
        }
        return Math.min(cap, prev + 5);
      });
    }, 95);

    return () => window.clearInterval(interval);
  }, [uploadStatus]);

  useEffect(() => {
    if (progress === 100 && uploadStatus !== 'error') {
      const timeout = window.setTimeout(() => {
        navigate('/preview');
      }, 450);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [progress, uploadStatus, navigate]);

  const completedCount =
    progress >= 100 ? 5 : progress >= 82 ? 4 : progress >= 62 ? 3 : progress >= 42 ? 2 : progress >= 20 ? 1 : 0;

  const fileName = pendingFileMeta?.name ?? portfolio.sourceFile?.name ?? 'Alex_Sharma_Resume.pdf';
  const fileSize = pendingFileMeta?.sizeLabel ?? portfolio.sourceFile?.sizeLabel ?? '1.8 MB';

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-low text-on-surface overflow-x-hidden">
      <PortfolifyHeader variant="minimal" />

      <main className="flex-1 flex items-center justify-center px-md py-lg sm:py-xl lg:py-2xl">
        <div className="w-full max-w-2xl">
          <article className="bg-surface-elevated rounded-md border border-outline-variant p-md sm:p-2xl shadow-folio flex flex-col gap-lg sm:gap-xl surface-enter-anim diary-margin-rule">
            {/* Top Feather Seal & Heading */}
            <header className="flex flex-col items-center text-center gap-md">
              <div className="relative flex items-center justify-center">
                <span
                  className={`w-14 h-14 rounded-full border flex items-center justify-center ${
                    uploadStatus === 'error'
                      ? 'bg-error-container border-error/25 text-error'
                      : 'bg-primary-container border-primary/25 text-primary ai-sparkle-anim'
                  }`}
                >
                  {uploadStatus === 'error' ? (
                    <AlertCircle className="w-7 h-7" aria-hidden="true" />
                  ) : (
                    <Feather className="w-7 h-7" aria-hidden="true" />
                  )}
                </span>
              </div>

              <div className="flex flex-col gap-xs max-w-lg">
                <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-secondary">
                  {uploadStatus === 'error' ? 'Press Notice' : 'Typesetting In Progress'}
                </span>
                <h1 className="font-display text-headline-lg text-on-surface text-balance">
                  {uploadStatus === 'error' ? 'Manuscript Could Not Be Read' : 'Binding Your Personal Folio'}
                </h1>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {uploadStatus === 'error'
                    ? 'We could not extract readable sections from the uploaded PDF.'
                    : 'Our desk is carefully extracting your history, projects, and links into a classic personal folio.'}
                </p>
              </div>
            </header>

            {/* Uploaded File Card */}
            <section
              aria-label="Uploaded resume file"
              className="rounded-sm bg-surface border border-outline-variant p-md sm:p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md"
            >
              <div className="flex items-center gap-md min-w-0">
                <span className="w-11 h-11 rounded-sm bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex flex-col gap-xs">
                  <p className="font-title text-title-md text-on-surface truncate">{fileName}</p>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">{fileSize}</span>
                </div>
              </div>

              {uploadStatus === 'error' ? (
                <span
                  role="status"
                  className="inline-flex items-center gap-xs px-md py-xs rounded-sm bg-error-container text-on-error-container font-label text-label-sm self-start sm:self-center shrink-0"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Processing Failed</span>
                </span>
              ) : (
                <span
                  role="status"
                  className="inline-flex items-center gap-xs px-md py-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm self-start sm:self-center shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Manuscript Received</span>
                </span>
              )}
            </section>

            {uploadStatus === 'error' ? (
              <section
                aria-label="Error details"
                className="rounded-sm bg-error-container/50 border border-error/30 p-lg flex flex-col gap-md"
              >
                <p className="font-body text-body-md text-on-error-container">
                  {uploadError ?? 'Unexpected error while extracting resume data.'}
                </p>
                <div className="flex items-center gap-sm">
                  <button
                    type="button"
                    onClick={() => {
                      resetUploadState();
                      navigate('/#resume-upload');
                    }}
                    className="inline-flex items-center gap-xs px-lg py-sm rounded-sm bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Upload Another PDF</span>
                  </button>
                </div>
              </section>
            ) : (
              <>
                {/* Overall Progress Bar */}
                <section aria-label="Generation progress" className="flex flex-col gap-sm">
                  <div className="flex items-center justify-between gap-md">
                    <span className="font-label text-label-md text-on-surface">Binding progress</span>
                    <span className="font-mono text-mono-sm text-primary tabular-nums">{progress}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Portfolio generation progress"
                    className="w-full h-2 rounded-sm bg-surface-container overflow-hidden border border-outline-variant"
                  >
                    <div
                      className="h-full bg-primary transition-all duration-150 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </section>

                {/* 5-Stage Progress Stepper */}
                <section aria-label="Processing stages" className="flex flex-col gap-sm">
                  {STAGES.map((label, idx) => {
                    const isDone = idx < completedCount;
                    const isActive = idx === completedCount && progress < 100;

                    if (isDone) {
                      return (
                        <div
                          key={label}
                          className="p-sm sm:p-md rounded-sm bg-surface border border-outline-variant flex items-center justify-between gap-sm sm:gap-md"
                        >
                          <div className="flex items-center gap-sm sm:gap-md min-w-0">
                            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-success text-on-success flex items-center justify-center shrink-0 step-check-anim">
                              <Check className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <span className="font-title text-body-md sm:text-title-md text-on-surface truncate">
                              {label}
                            </span>
                          </div>
                          <span className="font-mono text-label-sm text-success shrink-0">Done</span>
                        </div>
                      );
                    }

                    if (isActive) {
                      return (
                        <div
                          key={label}
                          className="p-sm sm:p-md rounded-sm bg-secondary-container border border-primary/40 flex items-center justify-between gap-sm sm:gap-md"
                        >
                          <div className="flex items-center gap-sm sm:gap-md min-w-0">
                            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                              <Loader2 className="w-4 h-4 step-spinner-anim" aria-hidden="true" />
                            </span>
                            <span className="font-title text-body-md sm:text-title-md text-on-surface truncate">
                              {label}
                            </span>
                          </div>
                          <span className="font-mono text-label-sm text-primary shrink-0">Writing…</span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={label}
                        className="p-sm sm:p-md rounded-sm bg-surface-elevated border border-outline-variant flex items-center justify-between gap-sm sm:gap-md"
                      >
                        <div className="flex items-center gap-sm sm:gap-md min-w-0">
                          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-surface-container text-outline flex items-center justify-center shrink-0">
                            <span className="font-mono text-mono-sm tabular-nums">{idx + 1}</span>
                          </span>
                          <span className="font-title text-body-md sm:text-title-md text-on-surface-variant truncate">
                            {label}
                          </span>
                        </div>
                        <span className="font-mono text-label-sm text-outline shrink-0">Queued</span>
                      </div>
                    );
                  })}
                </section>
              </>
            )}

            {/* Footer Notice */}
            <footer className="pt-md border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-sm text-center">
              <div className="flex items-center gap-sm">
                <Clock className="w-4 h-4 text-outline shrink-0" aria-hidden="true" />
                <p className="font-body text-body-sm text-on-surface-variant">
                  Please keep this page open while your folio is being bound.
                </p>
              </div>
              {progress === 100 && uploadStatus !== 'error' && (
                <button
                  type="button"
                  onClick={() => navigate('/preview')}
                  className="inline-flex items-center gap-xs font-label text-label-md text-primary hover:underline shrink-0"
                >
                  <span>Open Preview</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </footer>
          </article>
        </div>
      </main>
    </div>
  );
}
