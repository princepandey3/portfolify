import { useState } from 'react';
import { BookOpen, CheckCircle2, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface PortfolifyHeaderProps {
  variant: 'landing' | 'minimal' | 'preview';
  onGetStarted?: () => void;
}

export function PortfolifyHeader({ variant, onGetStarted }: PortfolifyHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (variant === 'minimal') {
    return (
      <header className="bg-surface-elevated border-b border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl h-16 flex items-center justify-center sm:justify-start">
          <Link
            to="/"
            className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <span className="w-8 h-8 rounded-sm bg-primary text-on-primary flex items-center justify-center shadow-sm">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-display text-title-lg text-on-surface tracking-tight">Portfolify</span>
          </Link>
        </div>
      </header>
    );
  }

  if (variant === 'preview') {
    return (
      <header className="sticky top-0 z-30 bg-surface-elevated border-b border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl min-h-16 py-sm sm:py-0 flex flex-wrap items-center justify-between gap-sm sm:gap-md">
          <div className="flex items-center gap-sm sm:gap-md min-w-0">
            <Link
              to="/"
              className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded shrink-0"
            >
              <span className="w-8 h-8 rounded-sm bg-primary text-on-primary flex items-center justify-center shadow-sm">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-display text-title-lg text-on-surface tracking-tight">Portfolify</span>
            </Link>

            <span className="hidden sm:inline text-outline" aria-hidden="true">
              /
            </span>

            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-xs min-w-0">
              <Link
                to="/"
                className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change ease-state-change"
              >
                Desk
              </Link>
              <span className="font-label text-label-md text-outline">/</span>
              <span className="font-label text-label-md text-on-surface truncate" aria-current="page">
                Bound Folio
              </span>
            </nav>
          </div>

          <span
            role="status"
            className="inline-flex items-center gap-xs px-sm sm:px-md py-xs rounded-sm border border-success/25 bg-success-container text-on-success-container font-label text-label-sm shrink-0 max-w-full"
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Folio Ready</span>
          </span>
        </div>
      </header>
    );
  }

  const handleMobileNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-surface-elevated border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-md sm:px-lg lg:px-xl h-16 flex items-center justify-between gap-sm sm:gap-md">
        <a
          href="#home"
          className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded shrink-0"
        >
          <span className="w-8 h-8 rounded-sm bg-primary text-on-primary flex items-center justify-center shadow-sm">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-display text-title-lg text-on-surface tracking-tight">Portfolify</span>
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
            className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change ease-state-change"
          >
            How It Works
          </a>
          <a
            href="#features"
            className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change ease-state-change"
          >
            Craft &amp; Features
          </a>
          <a
            href="#pricing"
            className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change ease-state-change"
          >
            Editions
          </a>
        </nav>

        <div className="flex items-center gap-xs sm:gap-sm shrink-0">
          <Link
            to="/portfolio"
            className="hidden sm:inline-flex items-center justify-center gap-xs px-md py-sm rounded-sm bg-surface text-on-surface border border-outline-variant font-label text-label-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change whitespace-nowrap"
          >
            <span>Sample Folio</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onGetStarted?.();
            }}
            className="inline-flex items-center justify-center gap-sm px-md sm:px-lg py-sm rounded-sm bg-primary text-on-primary font-label text-label-md sm:text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change shrink-0 whitespace-nowrap"
          >
            <span>Get Started</span>
          </button>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm bg-surface text-on-surface border border-outline-variant hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-outline-variant bg-surface-elevated px-md py-md flex flex-col gap-xs"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleMobileNavClick('home');
            }}
            className="font-label text-label-md text-on-surface hover:text-primary py-xs"
          >
            Home
          </a>
          <a
            href="#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              handleMobileNavClick('how-it-works');
            }}
            className="font-label text-label-md text-on-surface-variant hover:text-primary py-xs"
          >
            How It Works
          </a>
          <a
            href="#features"
            onClick={(e) => {
              e.preventDefault();
              handleMobileNavClick('features');
            }}
            className="font-label text-label-md text-on-surface-variant hover:text-primary py-xs"
          >
            Craft &amp; Features
          </a>
          <a
            href="#pricing"
            onClick={(e) => {
              e.preventDefault();
              handleMobileNavClick('pricing');
            }}
            className="font-label text-label-md text-on-surface-variant hover:text-primary py-xs"
          >
            Editions
          </a>
          <Link
            to="/portfolio"
            onClick={() => setMobileMenuOpen(false)}
            className="sm:hidden font-label text-label-md text-primary py-xs border-t border-outline-variant mt-xs pt-sm"
          >
            Open Sample Folio →
          </Link>
        </nav>
      )}
    </header>
  );
}
