import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Cpu,
  Film,
  Github,
  Globe,
  Linkedin,
  Mail,
  MessageCircle,
  PenTool,
  Search,
  Server,
} from 'lucide-react';
import { portfolioConfig } from '../data/portfolioConfig';

interface AboutSectionProps {
  reducedMotion: boolean;
  onSoundClick: () => void;
}

const ROLE_ICONS = [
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

function DotMatrix({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`grid grid-cols-4 gap-2 pointer-events-none ${className}`}
    >
      {Array.from({ length: 20 }).map((_, i) => (
        <span
          key={i}
          className="w-1 h-1 rounded-full bg-[var(--accent)] opacity-30"
        />
      ))}
    </div>
  );
}

export function AboutSection({ reducedMotion, onSoundClick }: AboutSectionProps) {
  const [selectedRoleId, setSelectedRoleId] = useState(portfolioConfig.expertise[0].id);
  const [expanded, setExpanded] = useState(false);

  const { about, identity, contact, expertise } = portfolioConfig;
  const activeRole =
    expertise.find((item) => item.id === selectedRoleId) || expertise[0];

  const revealProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const },
      };

  const socialLinks = [
    {
      label: 'LinkedIn',
      href: contact.linkedinUrl,
      icon: Linkedin,
      external: true,
    },
    {
      label: 'GitHub',
      href: contact.githubUrl,
      icon: Github,
      external: true,
    },
    {
      label: 'WhatsApp',
      href: contact.whatsappUrl,
      icon: MessageCircle,
      external: true,
    },
    {
      label: 'Email',
      href: `mailto:${contact.email}`,
      icon: Mail,
      external: false,
    },
  ];

  return (
    <section
      id="about"
      className="relative py-14 sm:py-20 md:py-24 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden"
    >
      {/* Subtle Theme-Aligned Architectural Grid & Ambient Accents */}
      <div aria-hidden="true" className="absolute inset-0 bg-architectural-grid opacity-30 pointer-events-none" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-15 blur-3xl"
        style={{ backgroundColor: 'var(--accent)' }}
      />
      <DotMatrix className="hidden lg:grid absolute left-5 top-20" />
      <DotMatrix className="hidden lg:grid absolute right-5 bottom-16" />

      <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Full Portrait Displayed As-Is in Clean Theme Frame */}
          <motion.div
            {...revealProps}
            className="md:col-span-5 lg:col-span-5 relative flex items-center justify-center md:justify-start order-1"
          >
            {/* Subtle Ambient Halo Behind Frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-3xl opacity-45 blur-2xl"
              style={{
                background:
                  'radial-gradient(circle at 45% 45%, var(--accent-soft) 0%, transparent 72%)',
              }}
            />

            {identity.portraits.aboutPortraitUrl && (
              <div className="relative z-10 w-full max-w-[380px] sm:max-w-[440px] md:max-w-full rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-md">
                <img
                  src={identity.portraits.aboutPortraitUrl}
                  alt={`${identity.fullName} — Software Engineer, AI Developer & Entrepreneur`}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block select-none"
                />
              </div>
            )}
          </motion.div>

          {/* Right Column: Introduction -> Interactive Role Buttons -> Light Bio -> See More */}
          <motion.div
            {...revealProps}
            className="md:col-span-7 lg:col-span-7 flex flex-col justify-center order-2"
          >
            {/* Eyebrow with Horizontal Hairline Rule */}
            <div className="flex items-center gap-4">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[var(--text-primary)] whitespace-nowrap">
                <span className="text-[var(--accent)]">01</span> · About Me
              </p>
              <span
                aria-hidden="true"
                className="h-px flex-1 max-w-[180px] bg-gradient-to-r from-[var(--text-primary)]/40 to-transparent"
              />
            </div>

            {/* 1. Introduction Headline & Intro Text */}
            <h2 className="mt-3.5 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight leading-[1.08] text-[var(--text-primary)]">
              <span className="block">{about.headlineLine1}</span>
              <span className="block">
                {about.headlineLine2Prefix}{' '}
                <span className="text-[var(--accent)]">{about.headlineLine2Accent}</span>
              </span>
            </h2>

            <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-[60ch]">
              I&apos;m{' '}
              <strong className="font-semibold text-[var(--text-primary)]">
                {identity.fullName}
              </strong>{' '}
              — {about.introBody}
            </p>

            {/* 2. Interactive "What I Do" Capability Buttons */}
            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)] mb-2.5">
                What I Do — Tap to Explore
              </p>
              <div
                role="tablist"
                aria-label="Core disciplines"
                className="flex flex-wrap gap-2"
              >
                {expertise.map((role, idx) => {
                  const Icon = ROLE_ICONS[idx % ROLE_ICONS.length];
                  const isSelected = role.id === activeRole.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => {
                        onSoundClick();
                        setSelectedRoleId(role.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-150 min-h-[38px] border whitespace-nowrap ${
                        isSelected
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] shadow-xs'
                          : 'bg-[var(--bg-surface)]/85 text-[var(--text-secondary)] border-[var(--border-strong)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{role.title}</span>
                    </button>
                  );
                })}
              </div>

              {/* Concise Interactive Detail for Selected Discipline */}
              <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 backdrop-blur-sm px-4 py-3">
                <p className="text-xs font-semibold text-[var(--accent)]">
                  {activeRole.title} · {activeRole.subtitle}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {activeRole.description}
                </p>
              </div>
            </div>

            {/* 3. Light Subtle Bio Statement */}
            <div className="mt-5 pl-3.5 border-l-2 border-[var(--accent)] max-w-[56ch]">
              <p className="text-xs sm:text-sm font-medium text-[var(--text-muted)] leading-relaxed">
                {about.quoteLine}
              </p>
            </div>

            {/* Expanded Full Bio (Revealed by See More) */}
            {expanded && (
              <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed max-w-[60ch]">
                <p>{about.expandedBio}</p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#projects"
                    onClick={onSoundClick}
                    className="group inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] font-semibold text-xs tracking-tight shadow-xs min-h-[40px] transition-colors"
                  >
                    <span>{about.ctaPhrase}</span>
                    <span className="w-7 h-7 rounded-full bg-[var(--accent-fg)] text-[var(--accent)] flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:translate-x-0.5">
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </div>
              </div>
            )}

            {/* 4. Final Action Row: See More Button at End + Social Links */}
            <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  onSoundClick();
                  setExpanded((prev) => !prev);
                }}
                aria-expanded={expanded}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--accent)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors min-h-[44px] shadow-xs"
              >
                <span>{expanded ? 'See Less' : 'See More'}</span>
                {expanded ? (
                  <ChevronUp className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                )}
              </button>

              <div className="flex items-center gap-2.5">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  const isWhatsApp = social.label === 'WhatsApp';
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target={social.external ? '_blank' : undefined}
                      rel={social.external ? 'noopener noreferrer' : undefined}
                      onClick={onSoundClick}
                      aria-label={social.label}
                      title={social.label}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors shadow-xs"
                    >
                      {isWhatsApp ? (
                        <img
                          src={contact.whatsappIconUrl}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          className="w-5 h-5 object-contain select-none"
                        />
                      ) : (
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      )}
                    </a>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
