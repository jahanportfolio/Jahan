import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Building2, ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { portfolioConfig } from '../data/portfolioConfig';

interface VenturesSectionProps {
  reducedMotion: boolean;
  onSoundClick: () => void;
}

export function VenturesSection({ reducedMotion, onSoundClick }: VenturesSectionProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [showExpansionGuide, setShowExpansionGuide] = useState(false);

  const toggleVenture = (id: string) => {
    onSoundClick();
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
      id="ventures"
      className="relative py-20 md:py-32 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas-alt)]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--accent)]">
              05 · Founder &amp; Ventures
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[var(--text-primary)] text-balance">
              Building businesses, digital products, and enduring ventures.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              onSoundClick();
              setShowExpansionGuide((prev) => !prev);
            }}
            aria-expanded={showExpansionGuide}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors self-start md:self-auto whitespace-nowrap shrink-0 min-h-[42px]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showExpansionGuide ? 'Hide venture structure' : 'Expandable venture structure'}</span>
          </button>
        </div>

        {showExpansionGuide && (
          <div className="mt-6 p-5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm text-[var(--text-secondary)]">
            Add new companies, products, or founder initiatives directly in{' '}
            <code className="font-mono-tabular text-xs text-[var(--accent)]">
              src/data/portfolioConfig.ts
            </code>{' '}
            under the <code className="font-mono-tabular text-xs text-[var(--text-primary)]">ventures</code>{' '}
            array—each entry automatically renders with logo/monogram framing, role, website link,
            and expandable brief.
          </div>
        )}

        <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {portfolioConfig.ventures.map((venture, idx) => {
            const isExpanded = Boolean(expandedIds[venture.id]);
            return (
              <motion.article
                key={venture.id}
                {...revealProps}
                className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-9 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {venture.logoUrl ? (
                        <div className="w-12 h-12 rounded-lg border border-[var(--border-strong)] bg-white p-1.5 flex items-center justify-center shrink-0 shadow-sm">
                          <img
                            src={venture.logoUrl}
                            alt={`${venture.name} logo`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--accent)] shrink-0">
                          <Building2 className="w-5 h-5" aria-hidden="true" />
                        </div>
                      )}
                      <div>
                        <p className="text-xs text-[var(--accent)] font-medium">
                          {venture.role}
                        </p>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                          {venture.name}
                        </h3>
                      </div>
                    </div>

                    <span className="font-mono-tabular text-xs text-[var(--text-dim)] shrink-0">
                      0{idx + 1}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[var(--text-dim)]">
                    {venture.status} · {venture.focusAreas.join(' · ')}
                  </p>

                  <p className="mt-5 text-base text-[var(--text-secondary)] leading-relaxed">
                    {venture.shortDescription}
                  </p>

                  {isExpanded && (
                    <div className="mt-5 pt-5 border-t border-[var(--border-subtle)] text-sm text-[var(--text-muted)] leading-relaxed">
                      {venture.extendedDetail}
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => toggleVenture(venture.id)}
                    aria-expanded={isExpanded}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors py-2 min-h-[44px]"
                  >
                    <span>{isExpanded ? 'Collapse detail' : 'Explore venture'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>

                  {venture.website && (
                    <a
                      href={venture.website}
                      target={venture.website.startsWith('http') ? '_blank' : undefined}
                      rel={venture.website.startsWith('http') ? 'noopener noreferrer' : undefined}
                      onClick={onSoundClick}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors py-2 min-h-[44px]"
                    >
                      <span>{venture.website.startsWith('#') ? 'Inquire' : 'Visit Venture'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
