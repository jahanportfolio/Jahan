import { motion } from 'motion/react';
import {
  ArrowUpRight,
  ArrowDown,
  Code2,
  Compass,
  Server,
  Globe,
  Cpu,
  Briefcase,
  Search,
  PenTool,
  Film,
} from 'lucide-react';
import { portfolioConfig } from '../data/portfolioConfig';
import { NetworkGlobeCanvas } from './NetworkGlobeCanvas';
import { MagneticButton } from './MagneticButton';
import { ThemeSwitcher } from './ThemeSwitcher';
import { PWAInstallButton } from './PWAInstallButton';
import type { ThemeShade } from '../types/theme';

interface HeroSectionProps {
  reducedMotion: boolean;
  theme: ThemeShade;
  onChangeTheme: (next: ThemeShade) => void;
  onSoundClick: () => void;
}

const CAPABILITY_ICONS = [
  Code2,
  Compass,
  Server,
  Globe,
  Cpu,
  Briefcase,
  Search,
  PenTool,
  Film,
];

export function HeroSection({
  reducedMotion,
  theme,
  onChangeTheme,
  onSoundClick,
}: HeroSectionProps) {
  const { identity, hero } = portfolioConfig;

  const fadeUp = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
      };

  const renderCapabilityItems = (keyPrefix: string) =>
    hero.capabilitiesStrip.map((item, idx) => {
      const Icon = CAPABILITY_ICONS[idx % CAPABILITY_ICONS.length];
      return (
        <div
          key={`${keyPrefix}-${item.id}`}
          className="flex items-center gap-3 px-5 py-1 border-r border-[var(--border-subtle)] shrink-0"
        >
          <div className="w-8 h-8 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] flex items-center justify-center shrink-0 text-[var(--accent)]">
            <Icon className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="whitespace-nowrap">
            <h2 className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] leading-snug">
              {item.title}
            </h2>
            <p className="text-[11px] text-[var(--text-muted)] leading-snug">
              {item.subtitle}
            </p>
          </div>
        </div>
      );
    });

  return (
    <section
      id="hero"
      className="relative min-h-screen pt-14 md:pt-16 flex flex-col justify-between overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      {/* Full-Stage Network Globe & Constellation Backdrop */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-architectural-grid opacity-35" />
        <NetworkGlobeCanvas reducedMotion={reducedMotion} theme={theme} />
      </div>

      {/* Main Hero Stage */}
      <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-8 flex-1 flex flex-col justify-between pt-2 md:pt-2">
        {/* Compact Top-Right Utility Row: Ultra-Compact 3-Shade Theme Switcher High Above Portrait */}
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <PWAInstallButton onSoundClick={onSoundClick} compact />
          <ThemeSwitcher theme={theme} onChangeTheme={onChangeTheme} size="xs" />
        </div>

        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center my-auto">
          {/* Left Column: Balanced Editorial Identity & Typography */}
          <div className="lg:col-span-6 flex flex-col justify-center py-4 lg:py-6 relative z-20">
            {identity.availability.enabled && (
              <motion.div
                {...fadeUp}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-4 px-3 py-1.5 rounded-lg border border-[var(--border-strong)]/70 bg-[var(--bg-surface)]/75 backdrop-blur-sm shadow-xs w-fit tracking-wide"
              >
                <span className="text-[var(--accent)]" aria-hidden="true">
                  ●
                </span>
                <span>{identity.founderCompany.role} at</span>
                <a
                  href={identity.founderCompany.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onSoundClick}
                  className="inline-flex items-center gap-1.5 text-[var(--text-primary)] font-semibold hover:text-[var(--accent)] transition-colors"
                >
                  <img
                    src={identity.founderCompany.logoUrl}
                    alt={identity.founderCompany.name}
                    className="w-4 h-4 rounded-sm bg-white p-[1px] object-contain"
                  />
                  <span>{identity.founderCompany.name}</span>
                  <ArrowUpRight className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
                </a>
              </motion.div>
            )}

            <motion.h1
              {...fadeUp}
              transition={{ duration: 0.5, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="font-signature font-bold tracking-[-0.02em] leading-[1.06] text-[clamp(1.42rem,5.6vw,2.05rem)] sm:text-[clamp(2.05rem,3.6vw,2.75rem)] lg:text-[clamp(2.45rem,3.25vw,3.35rem)] text-[var(--text-primary)] whitespace-nowrap relative z-20"
            >
              {identity.fullName}
              <span className="text-[var(--accent)]">.</span>
            </motion.h1>

            <motion.p
              {...fadeUp}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 font-display text-[clamp(1.25rem,2.2vw,1.9rem)] font-bold leading-[1.15] tracking-tight text-[var(--text-primary)] text-balance max-w-xl"
            >
              {hero.headline.line1Prefix}{' '}
              <span className="text-[var(--accent)]">{hero.headline.line1Accent}</span>{' '}
              {hero.headline.line2Prefix}{' '}
              <span className="text-[var(--accent)]">{hero.headline.line2Accent}</span>{' '}
              {hero.headline.line2Suffix}
            </motion.p>

            <motion.p
              {...fadeUp}
              transition={{ duration: 0.55, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 text-xs sm:text-sm font-semibold text-[var(--text-secondary)] leading-relaxed max-w-[54ch]"
            >
              {identity.rolesLine}
            </motion.p>

            <motion.p
              {...fadeUp}
              transition={{ duration: 0.55, delay: 0.23, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2.5 text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed max-w-[50ch]"
            >
              {hero.description}
            </motion.p>

            <motion.div
              {...fadeUp}
              transition={{ duration: 0.55, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3"
            >
              <MagneticButton
                href="#projects"
                onClick={onSoundClick}
                reducedMotion={reducedMotion}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--accent)] text-[var(--accent-fg)] font-semibold text-xs sm:text-sm tracking-wide uppercase hover:bg-[var(--accent-hover)] transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>{hero.primaryCta}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </MagneticButton>

              <MagneticButton
                href="#contact"
                onClick={onSoundClick}
                reducedMotion={reducedMotion}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--bg-surface)]/80 backdrop-blur-sm text-[var(--text-primary)] border border-[var(--border-strong)] hover:border-[var(--accent)] font-semibold text-xs sm:text-sm tracking-wide uppercase transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>{hero.secondaryCta}</span>
              </MagneticButton>
            </motion.div>
          </div>

          {/* Right Column: Feathered Crossed-Arms Cutout Portrait Over Network Globe */}
          <motion.div
            {...(reducedMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 14 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] },
                })}
            className="lg:col-span-6 lg:self-end relative flex items-end justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[460px] sm:max-w-[540px] lg:max-w-[600px] xl:max-w-[640px] flex items-end justify-center">
              {identity.portraits.heroPortraitUrl && (
                <img
                  src={identity.portraits.heroPortraitUrl}
                  alt={`${identity.fullName} — Software Engineer, AI Developer & Entrepreneur`}
                  referrerPolicy="no-referrer"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(ellipse 68% 68% at 53% 40%, rgba(0,0,0,1) 56%, rgba(0,0,0,0.82) 70%, rgba(0,0,0,0.24) 86%, rgba(0,0,0,0) 99%)',
                    maskImage:
                      'radial-gradient(ellipse 68% 68% at 53% 40%, rgba(0,0,0,1) 56%, rgba(0,0,0,0.82) 70%, rgba(0,0,0,0.24) 86%, rgba(0,0,0,0) 99%)',
                  }}
                  className="w-full h-auto max-h-[390px] sm:max-h-[450px] lg:max-h-[500px] xl:max-h-[540px] object-contain object-bottom select-none"
                />
              )}

              {/* Subtle Editorial Pillars Positioned Inside Container Bounds */}
              <div
                aria-hidden="true"
                className="hidden xl:flex flex-col gap-0.5 text-[9px] font-mono-tabular uppercase tracking-[0.18em] text-[var(--text-muted)] absolute right-0 bottom-8 text-right pointer-events-none"
              >
                <span>Build</span>
                <span>Innovate</span>
                <span>Automate</span>
                <span className="text-[var(--accent)]">Grow</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Compact Scroll Cue Directly Above Capability Marquee */}
        <div className="hidden md:flex justify-center pb-2">
          <a
            href="#about"
            onClick={onSoundClick}
            className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] uppercase text-[var(--text-dim)] hover:text-[var(--accent)] transition-colors py-1 px-3"
          >
            <ArrowDown className="w-3 h-3" aria-hidden="true" />
            <span>Scroll Down</span>
          </a>
        </div>
      </div>

      {/* Bottom Infinite Flowing Capability Marquee Strip */}
      <div className="relative z-10 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto flex items-center">
          {/* Flowing Continuous Marquee (All 9 Roles & Matching Work) */}
          <div
            className="flex-1 overflow-hidden py-3.5"
            style={
              reducedMotion
                ? undefined
                : {
                    WebkitMaskImage:
                      'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)',
                    maskImage:
                      'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)',
                  }
            }
          >
            {reducedMotion ? (
              <div className="flex flex-wrap items-center gap-y-3 px-4">
                {renderCapabilityItems('static')}
              </div>
            ) : (
              <div className="flex w-max animate-ja-marquee">
                <div className="flex items-center">{renderCapabilityItems('track-a')}</div>
                <div className="flex items-center" aria-hidden="true">
                  {renderCapabilityItems('track-b')}
                </div>
              </div>
            )}
          </div>

          {/* Anchored Brand Statement on Desktop Right */}
          <div className="hidden lg:flex flex-col justify-center px-6 py-3 border-l border-[var(--border-subtle)] shrink-0 bg-[var(--bg-surface)]">
            <p className="font-display text-xs xl:text-sm font-bold tracking-wide uppercase text-[var(--text-primary)] whitespace-nowrap">
              Think Big<span className="text-[var(--accent)]">.</span>
            </p>
            <p className="font-display text-xs xl:text-sm font-bold tracking-wide uppercase text-[var(--text-primary)] whitespace-nowrap">
              Build Smart<span className="text-[var(--accent)]">.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
