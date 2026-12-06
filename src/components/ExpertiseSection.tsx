import { motion } from 'motion/react';
import {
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

interface ExpertiseSectionProps {
  reducedMotion: boolean;
}

const DOMAIN_ICONS = [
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

export function ExpertiseSection({ reducedMotion }: ExpertiseSectionProps) {
  const revealProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <section
      id="expertise"
      className="relative py-20 md:py-32 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--accent)]">
              04 · Technical Expertise
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[var(--text-primary)] text-balance">
              Multidisciplinary craft across code, AI, and venture strategy.
            </h2>
          </div>
          <p className="text-sm text-[var(--text-muted)] max-w-[44ch]">
            Verified engineering and entrepreneurial capabilities—no arbitrary skill percentages.
          </p>
        </div>

        <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolioConfig.expertise.map((domain, idx) => {
            const Icon = DOMAIN_ICONS[idx % DOMAIN_ICONS.length];
            return (
              <motion.div
                key={domain.id}
                {...revealProps}
                className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-7 flex flex-col justify-between hover:border-[var(--border-hover)] transition-colors duration-200"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="w-10 h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--accent)]">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono-tabular text-xs text-[var(--text-dim)]">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-xl font-bold text-[var(--text-primary)]">
                    {domain.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[var(--accent)]">
                    {domain.subtitle}
                  </p>
                  <p className="mt-3 text-sm text-[var(--text-muted)] leading-relaxed">
                    {domain.description}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-[var(--border-subtle)]">
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {domain.capabilities.join(' · ')}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
