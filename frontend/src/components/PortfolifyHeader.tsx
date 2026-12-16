import { Briefcase, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface PortfolifyHeaderProps {
  variant: 'landing' | 'minimal' | 'preview';
  onGetStarted?: () => void;
}

export function PortfolifyHeader({ variant, onGetStarted }: PortfolifyHeaderProps) {
  if (variant === 'minimal') {
    return (
      <header className="bg-surface border-b border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-lg lg:px-xl h-16 flex items-center justify-center sm:justify-start">
          <Link
            to="/"
            className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <span className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center">
              <Briefcase className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-title text-title-lg text-on-surface tracking-tight">Portfolify</span>
          </Link>
        </div>
      </header>
    );
  }

  if (variant === 'preview') {
    return (
      <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-lg lg:px-xl min-h-16 py-sm sm:py-0 flex flex-wrap items-center justify-between gap-sm sm:gap-md">
          <div className="flex items-center gap-md min-w-0">
            <Link
              to="/"
              className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded shrink-0"
            >
              <span className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center">
                <Briefcase className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-title text-title-lg text-on-surface tracking-tight">Portfolify</span>
            </Link>

            <span className="hidden sm:inline text-outline-variant" aria-hidden="true">
              /
            </span>

            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-xs min-w-0">
              <Link
                to="/"
                className="font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change ease-state-change"
              >
                Home
              </Link>
              <span className="font-label text-label-md text-outline">/</span>
              <span className="font-label text-label-md text-on-surface truncate" aria-current="page">
                Generated Portfolio
              </span>
            </nav>
          </div>

          <span
            role="status"
            className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0"
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Portfolio Generated Successfully</span>
          </span>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-lg lg:px-xl h-16 flex items-center justify-between gap-md">
        <a
          href="#home"
          className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded shrink-0"
        >
          <span className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center">
            <Briefcase className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-title text-title-lg text-on-surface tracking-tight">Portfolify</span>
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-xl">
          <a
            href="#home"
            className="font-label text-label-md text-on-surface hover:text-primary transition-colors duration-state-change ease-state-change"
          >
            Home
          </a>
          <a
            href="#how-it-works"
            className="font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change ease-state-change"
          >
            How It Works
          </a>
          <a
            href="#features"
            className="font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change ease-state-change"
          >
            Features
          </a>
          <a
            href="#pricing"
            className="font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change ease-state-change"
          >
            Pricing
          </a>
        </nav>

        <div className="flex items-center gap-sm shrink-0">
          <Link
            to="/portfolio"
            className="hidden sm:inline-flex items-center justify-center gap-xs px-md py-sm rounded bg-surface text-on-surface border border-outline-variant font-label text-label-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
          >
            <span>Demo Portfolio</span>
          </Link>
          <button
            type="button"
            onClick={onGetStarted}
            className="inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change shrink-0"
          >
            <span>Get Started</span>
          </button>
        </div>
      </div>
    </header>
  );
}
