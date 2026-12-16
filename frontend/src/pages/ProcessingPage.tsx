import { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Clock, FileText, Loader2, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PortfolifyHeader } from '../components/PortfolifyHeader';
import { usePortfolio } from '../context/usePortfolio';

const STAGES = [
  '1. Resume uploaded',
  '2. Extracting resume information',
  '3. Identifying skills and experience',
  '4. Organizing portfolio sections',
  '5. Generating your portfolio',
];

export function ProcessingPage() {
  const navigate = useNavigate();
  const { portfolio } = usePortfolio();

  // Start around 38% (Stage 2 in progress, matching the Stitch processing snapshot) and animate smoothly to 100%
  const [progress, setProgress] = useState(20);

  useEffect(() => {
    document.title = 'Creating Your Professional Portfolio — Portfolify';
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          return 100;
        }
        return Math.min(100, prev + 4);
      });
    }, 110);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress === 100) {
      const timeout = window.setTimeout(() => {
        navigate('/preview');
      }, 550);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [progress, navigate]);

  // Map progress percentage to active stage index (0..4; 5 means all completed)
  const completedCount =
    progress >= 100 ? 5 : progress >= 82 ? 4 : progress >= 62 ? 3 : progress >= 42 ? 2 : progress >= 20 ? 1 : 0;

  const fileName = portfolio.sourceFile?.name ?? 'Alex_Sharma_Resume.pdf';
  const fileSize = portfolio.sourceFile?.sizeLabel ?? '1.8 MB';

  return (
    <div className="min-h-screen flex flex-col bg-surface-container-low text-on-surface">
      <PortfolifyHeader variant="minimal" />

      <main className="flex-1 flex items-center justify-center px-md py-xl lg:py-2xl">
        <div className="w-full max-w-2xl">
          <article className="bg-surface rounded-lg border border-outline-variant p-lg sm:p-2xl shadow-sm flex flex-col gap-xl surface-enter-anim">
            {/* Top Sparkle & Heading */}
            <header className="flex flex-col items-center text-center gap-md">
              <div className="relative flex items-center justify-center">
                <span className="w-14 h-14 rounded-full bg-primary-container text-primary flex items-center justify-center ai-sparkle-anim">
                  <Sparkles className="w-7 h-7" aria-hidden="true" />
                </span>
              </div>

              <div className="flex flex-col gap-xs max-w-lg">
                <h1 className="font-headline text-headline-lg text-on-surface text-balance">
                  Creating Your Professional Portfolio
                </h1>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Our AI is analyzing your resume and transforming your professional experience into a beautiful
                  portfolio.
                </p>
              </div>
            </header>

            {/* Uploaded File Card */}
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

              <span
                role="status"
                className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm self-start sm:self-center shrink-0"
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Uploaded Successfully</span>
              </span>
            </section>

            {/* Overall Progress Bar */}
            <section aria-label="Generation progress" className="flex flex-col gap-sm">
              <div className="flex items-center justify-between gap-md">
                <span className="font-label text-label-md text-on-surface">Overall progress</span>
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

            {/* 5-Stage Progress Stepper */}
            <section aria-label="Processing stages" className="flex flex-col gap-sm">
              {STAGES.map((label, idx) => {
                const isDone = idx < completedCount;
                const isActive = idx === completedCount && progress < 100;

                if (isDone) {
                  return (
                    <div
                      key={label}
                      className="p-md rounded bg-surface-container-low border border-outline-variant flex items-center justify-between gap-md"
                    >
                      <div className="flex items-center gap-md min-w-0">
                        <span className="w-8 h-8 rounded-full bg-success text-on-success flex items-center justify-center shrink-0 step-check-anim">
                          <Check className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="font-label text-label-lg text-on-surface">{label}</span>
                      </div>
                      <span className="font-label text-label-sm text-success shrink-0">Completed</span>
                    </div>
                  );
                }

                if (isActive) {
                  return (
                    <div
                      key={label}
                      className="p-md rounded bg-secondary-container border border-primary/40 flex items-center justify-between gap-md"
                    >
                      <div className="flex items-center gap-md min-w-0">
                        <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                          <Loader2 className="w-4 h-4 step-spinner-anim" aria-hidden="true" />
                        </span>
                        <span className="font-label text-label-lg text-on-surface">{label}</span>
                      </div>
                      <span className="font-label text-label-sm text-primary shrink-0">In progress</span>
                    </div>
                  );
                }

                return (
                  <div
                    key={label}
                    className="p-md rounded bg-surface border border-outline-variant flex items-center justify-between gap-md"
                  >
                    <div className="flex items-center gap-md min-w-0">
                      <span className="w-8 h-8 rounded-full bg-surface-container text-outline flex items-center justify-center shrink-0">
                        <span className="font-mono text-mono-sm tabular-nums">{idx + 1}</span>
                      </span>
                      <span className="font-label text-label-lg text-on-surface-variant">{label}</span>
                    </div>
                    <span className="font-label text-label-sm text-outline shrink-0">Pending</span>
                  </div>
                );
              })}
            </section>

            {/* Footer Notice */}
            <footer className="pt-md border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-sm text-center">
              <div className="flex items-center gap-sm">
                <Clock className="w-4 h-4 text-outline shrink-0" aria-hidden="true" />
                <p className="font-body text-body-sm text-on-surface-variant">
                  Please don&apos;t close this page while your portfolio is being generated.
                </p>
              </div>
              {progress === 100 && (
                <button
                  type="button"
                  onClick={() => navigate('/preview')}
                  className="inline-flex items-center gap-xs font-label text-label-md text-primary hover:underline shrink-0"
                >
                  <span>Continue to Preview</span>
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
