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
import { NightSkyStars } from '../components/NightSkyStars';
import { usePortfolio } from '../context/usePortfolio';

const STAGES = [
  '1. Pages opened',
  '2. Reading your story',
  '3. Noting skills & craft',
  '4. Arranging the chapters',
  '5. Binding your portfolio',
];

export function ProcessingPage() {
  const navigate = useNavigate();
  const { portfolio, pendingFileMeta, uploadStatus, uploadError, resetUploadState } = usePortfolio();

  const [progress, setProgress] = useState(20);

  useEffect(() => {
    document.title = 'Penning Your Career Story — Portfolify';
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
    <div className="min-h-screen flex flex-col bg-surface text-on-surface overflow-x-hidden">
      <PortfolifyHeader variant="minimal" />

      {/* Centered Diary Writing Workspace with Scenic Backdrop */}
      <main className="relative overflow-hidden flex-1 flex items-center justify-center px-md py-lg sm:py-xl lg:py-2xl bg-on-surface">
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <img src="/images/scenic_hero_bg.jpg" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-on-surface/50" />
          <NightSkyStars variant="banner" />
        </div>

        <div className="relative z-10 w-full max-w-2xl">
          <article className="bg-surface diary-ruled rounded-md border border-outline-variant p-md sm:p-2xl shadow-md flex flex-col gap-lg sm:gap-xl surface-enter-anim">
            {/* Top Quill & Heading */}
            <header className="flex flex-col items-center text-center gap-md">
              <div className="relative flex items-center justify-center">
                <span
                  className={`w-14 h-14 rounded-full flex items-center justify-center ${
                    uploadStatus === 'error'
                      ? 'bg-error-container text-error'
                      : 'bg-primary-container text-primary ai-sparkle-anim'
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
                <span className="font-mono text-mono-sm text-primary">
                  {uploadStatus === 'error' ? 'PRESS NOTICE' : 'WRITING IN PROGRESS'}
                </span>
                <h1 className="font-headline text-headline-lg text-on-surface text-balance">
                  {uploadStatus === 'error'
                    ? uploadError?.toLowerCase().includes('not appear to be a resume') ||
                      uploadError?.toLowerCase().includes('not a resume')
                      ? 'This File Does Not Look Like a Resume'
                      : 'Manuscript Could Not Be Read'
                    : 'Penning Your Career Story'}
                </h1>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {uploadStatus === 'error'
                    ? uploadError?.toLowerCase().includes('not appear to be a resume') ||
                      uploadError?.toLowerCase().includes('not a resume')
                      ? 'Portfolify builds portfolios only from resumes or CVs containing sections like Experience, Education, Skills, or Projects.'
                      : 'We could not extract readable sections from the uploaded PDF.'
                    : "We're reading through your pages, noting every milestone, and binding them into a personal portfolio."}
                </p>
              </div>
            </header>

            {/* Uploaded Manuscript Card */}
            <section
              aria-label="Uploaded resume file"
              className="rounded-md bg-surface-container-low border border-outline-variant p-md sm:p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md"
            >
              <div className="flex items-center gap-md min-w-0">
                <span className="w-11 h-11 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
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
                  className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-error-container text-on-error-container font-label text-label-sm self-start sm:self-center shrink-0"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Processing Failed</span>
                </span>
              ) : (
                <span
                  role="status"
                  className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm self-start sm:self-center shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Received on Desk</span>
                </span>
              )}
            </section>

            {uploadStatus === 'error' ? (
              <section
                aria-label="Error details"
                className="rounded-md bg-error-container/60 border border-error/30 p-lg flex flex-col gap-md"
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
                    className="inline-flex items-center gap-xs px-lg py-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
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
                    <span className="font-label text-label-md text-on-surface">Pages transcribed</span>
                    <span className="font-mono text-mono-sm text-primary tabular-nums">{progress}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Portfolio generation progress"
                    className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-150 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </section>

                {/* 5-Stage Diary Stepper */}
                <section aria-label="Processing stages" className="flex flex-col gap-sm">
                  {STAGES.map((label, idx) => {
                    const isDone = idx < completedCount;
                    const isActive = idx === completedCount && progress < 100;

                    if (isDone) {
                      return (
                        <div
                          key={label}
                          className="p-sm sm:p-md rounded bg-surface-container-low border border-outline-variant flex items-center justify-between gap-sm sm:gap-md"
                        >
                          <div className="flex items-center gap-sm sm:gap-md min-w-0">
                            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-success text-on-success flex items-center justify-center shrink-0 step-check-anim">
                              <Check className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <span className="font-label text-label-md sm:text-label-lg text-on-surface truncate">
                              {label}
                            </span>
                          </div>
                          <span className="font-mono text-mono-sm text-success shrink-0">Done</span>
                        </div>
                      );
                    }

                    if (isActive) {
                      return (
                        <div
                          key={label}
                          className="p-sm sm:p-md rounded bg-primary-container/60 border border-primary/40 flex items-center justify-between gap-sm sm:gap-md"
                        >
                          <div className="flex items-center gap-sm sm:gap-md min-w-0">
                            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                              <Loader2 className="w-4 h-4 step-spinner-anim" aria-hidden="true" />
                            </span>
                            <span className="font-label text-label-md sm:text-label-lg text-on-surface truncate">
                              {label}
                            </span>
                          </div>
                          <span className="font-mono text-mono-sm text-primary shrink-0">Writing now</span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={label}
                        className="p-sm sm:p-md rounded bg-surface border border-outline-variant flex items-center justify-between gap-sm sm:gap-md"
                      >
                        <div className="flex items-center gap-sm sm:gap-md min-w-0">
                          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center shrink-0">
                            <span className="font-mono text-mono-sm tabular-nums">{idx + 1}</span>
                          </span>
                          <span className="font-label text-label-md sm:text-label-lg text-on-surface-variant truncate">
                            {label}
                          </span>
                        </div>
                        <span className="font-mono text-mono-sm text-outline shrink-0">Waiting</span>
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
                <p className="font-body text-body-sm text-on-surface-variant italic">
                  Please keep this page open while the ink dries on your portfolio.
                </p>
              </div>
              {progress === 100 && uploadStatus !== 'error' && (
                <button
                  type="button"
                  onClick={() => navigate('/preview')}
                  className="inline-flex items-center gap-xs font-label text-label-md text-primary hover:underline shrink-0"
                >
                  <span>Open Journal</span>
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
