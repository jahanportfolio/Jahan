import { ArrowUp } from 'lucide-react';
import { portfolioConfig } from '../data/portfolioConfig';

interface FooterProps {
  onSoundClick: () => void;
  onOpenOwnerConsole: () => void;
}

export function Footer({ onSoundClick, onOpenOwnerConsole }: FooterProps) {
  const { identity, contact, footer } = portfolioConfig;
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    onSoundClick();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[var(--bg-canvas)] py-12 sm:py-16 pb-24 md:pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-10 border-b border-[var(--border-subtle)]">
          <div>
            <img
              src={identity.logoUrl}
              alt={`${identity.wordmark} — ${identity.fullName}`}
              className="h-8 w-auto object-contain mb-3 select-none dark:invert dark:brightness-110"
            />
            <p className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {identity.fullName}
            </p>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              {identity.rolesLine}
            </p>
            <p className="mt-3 text-xs text-[var(--text-dim)] italic font-editorial">
              {footer.phrase}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:gap-6 text-sm text-[var(--text-secondary)]">
            <a
              href={`mailto:${contact.email}`}
              onClick={onSoundClick}
              className="hover:text-[var(--accent)] transition-colors py-1"
            >
              Email
            </a>
            <a
              href={contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onSoundClick}
              className="hover:text-[var(--accent)] transition-colors py-1"
            >
              LinkedIn
            </a>
            <a
              href={contact.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onSoundClick}
              className="hover:text-[var(--accent)] transition-colors py-1"
            >
              GitHub
            </a>
            <a
              href={contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onSoundClick}
              className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors py-1"
            >
              <img
                src={contact.whatsappIconUrl}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="w-4 h-4 object-contain select-none"
              />
              <span>WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-dim)]">
          <p>
            &copy; {currentYear} {identity.fullName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <p>{identity.brandMessage}</p>
            <button
              type="button"
              onClick={() => {
                onSoundClick();
                onOpenOwnerConsole();
              }}
              className="text-[11px] text-[var(--text-dim)]/75 hover:text-[var(--accent)] transition-colors"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
