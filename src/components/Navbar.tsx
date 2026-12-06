import { useEffect, useState, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { portfolioConfig } from '../data/portfolioConfig';
import { ThemeSwitcher } from './ThemeSwitcher';
import { PWAInstallButton } from './PWAInstallButton';
import type { ThemeShade } from '../types/theme';

interface NavbarProps {
  activeSection: string;
  theme: ThemeShade;
  onChangeTheme: (next: ThemeShade) => void;
  onSoundClick: () => void;
}

const DESKTOP_LINKS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'automation', label: 'Automation' },
  { id: 'ventures', label: 'Ventures' },
  { id: 'contact', label: 'Contact' },
];

const MOBILE_LINKS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About Me' },
  { id: 'projects', label: 'Featured Projects' },
  { id: 'automation', label: 'AI & Automation' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'ventures', label: 'Founder & Ventures' },
  { id: 'philosophy', label: 'Journey & Philosophy' },
  { id: 'gallery', label: 'Visual Gallery' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ activeSection, theme, onChangeTheme, onSoundClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLinkClick = () => {
    onSoundClick();
    setMobileOpen(false);
  };

  const handleLetsTalkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onSoundClick();
    setMobileOpen(false);
    const formEl = document.getElementById('contact-form') || document.getElementById('contact');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        document.getElementById('contact-name')?.focus({ preventScroll: true });
      }, 450);
    }
  };

  const highlightedNav =
    hoveredNav ??
    (DESKTOP_LINKS.some((link) => link.id === activeSection) ? activeSection : 'hero');

  return (
    <>
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[var(--header-bg)] backdrop-blur-md border-b border-[var(--border-subtle)] shadow-sm'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 h-14 md:h-16 flex items-center justify-between gap-4 sm:gap-6">
          {/* Zone 1: Brand MJA Logo */}
          <motion.a
            href="#hero"
            onClick={onSoundClick}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center whitespace-nowrap shrink-0 py-1"
            aria-label={portfolioConfig.identity.fullName}
          >
            <img
              src={portfolioConfig.identity.logoUrl}
              alt={`${portfolioConfig.identity.wordmark} — ${portfolioConfig.identity.fullName}`}
              className="h-8 md:h-9 w-auto object-contain select-none transition-all duration-200 dark:invert dark:brightness-110"
            />
          </motion.a>

          {/* Zone 2: Animated Rounded-Rectangle Navigation Dock */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredNav(null)}
            className="hidden md:flex items-center gap-1 px-1.5 py-1 rounded-xl border border-[var(--border-strong)]/70 bg-[var(--bg-surface)]/80 backdrop-blur-md shadow-sm"
          >
            {DESKTOP_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              const isHighlighted = highlightedNav === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={onSoundClick}
                  onMouseEnter={() => setHoveredNav(link.id)}
                  className={`relative px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    isHighlighted || isActive
                      ? 'text-[var(--text-primary)] font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId="nav-rounded-rect"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)]/40"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-rounded-indicator"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute left-1/2 -translate-x-1/2 -bottom-[3px] w-5 h-[3px] rounded-md bg-[var(--accent)] z-10"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Let's Talk visible across mobile, tablet & desktop + mobile menu trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <motion.a
              href="#contact-form"
              onClick={handleLetsTalkClick}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="group inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-[11px] sm:text-xs font-semibold tracking-wide uppercase bg-[var(--bg-surface)]/95 text-[var(--text-primary)] border border-[var(--border-strong)] hover:border-[var(--accent)] hover:text-[var(--accent)] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 shadow-sm min-h-[38px] sm:min-h-[40px]"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </motion.a>

            <button
              type="button"
              onClick={() => {
                onSoundClick();
                setMobileOpen(true);
              }}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Accessible Full-Screen Mobile Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 bg-[var(--bg-canvas)] flex flex-col justify-between p-5 overflow-y-auto md:hidden"
        >
          <div className="flex items-center justify-between h-12 border-b border-[var(--border-subtle)] pb-3">
            <img
              src={portfolioConfig.identity.logoUrl}
              alt={`${portfolioConfig.identity.wordmark} — ${portfolioConfig.identity.fullName}`}
              className="h-8 w-auto object-contain select-none dark:invert dark:brightness-110"
            />
            <button
              type="button"
              onClick={() => {
                onSoundClick();
                setMobileOpen(false);
              }}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Drawer Theme Selector */}
          <div className="py-4 border-b border-[var(--border-subtle)] flex flex-col gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Appearance Theme
            </span>
            <ThemeSwitcher theme={theme} onChangeTheme={onChangeTheme} compact />
          </div>

          <nav aria-label="Mobile sections" className="flex flex-col gap-1 my-auto py-4">
            {MOBILE_LINKS.map((item, idx) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={handleLinkClick}
                className="flex items-center justify-between py-2.5 px-2 border-b border-[var(--border-subtle)] text-lg font-display font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors min-h-[46px]"
              >
                <span>{item.label}</span>
                <span className="font-mono-tabular text-xs text-[var(--text-dim)]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </a>
            ))}
          </nav>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col gap-3 pb-safe">
            <div className="flex items-center gap-3">
              <a
                href="#contact"
                onClick={handleLinkClick}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-md bg-[var(--accent)] text-[var(--accent-fg)] font-semibold text-sm tracking-wide uppercase min-h-[46px]"
              >
                <span>Let&apos;s Talk</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <PWAInstallButton onSoundClick={onSoundClick} compact />
            </div>
            <p className="text-xs text-[var(--text-muted)] text-center">
              {portfolioConfig.identity.rolesLine}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
