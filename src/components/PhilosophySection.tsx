import { motion } from 'motion/react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { portfolioConfig } from '../data/portfolioConfig';

interface PhilosophySectionProps {
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function PhilosophySection({
  reducedMotion,
  onToggleReducedMotion,
  soundEnabled,
  onToggleSound,
}: PhilosophySectionProps) {
  const { manifestoLines, closingStatements, journey } = portfolioConfig.philosophy;

  return (
    <section
      id="philosophy"
      className="relative py-20 md:py-36 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[var(--border-subtle)]">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--accent)]">
            06 · Journey &amp; Philosophy
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onToggleReducedMotion}
              aria-pressed={reducedMotion}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{reducedMotion ? 'Motion: Reduced' : 'Motion: Standard'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[var(--text-dim)]" aria-hidden="true" />
              )}
              <span>{soundEnabled ? 'UI Sound: On' : 'UI Sound: Off'}</span>
            </button>
          </div>
        </div>

        <div className="py-14 md:py-24 space-y-4 sm:space-y-6">
          {manifestoLines.map((line, index) => (
            <motion.div
              key={line.text}
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.5,
                delay: reducedMotion ? 0 : index * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <p
                className={`font-display font-extrabold tracking-tight leading-[0.98] text-[clamp(2rem,6vw,5.25rem)] ${
                  line.accent ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
                }`}
              >
                {line.text}
              </p>
            </motion.div>
          ))}

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.55, delay: reducedMotion ? 0 : 0.25 }}
            className="pt-8 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8 text-lg sm:text-2xl font-editorial italic text-[var(--text-secondary)]"
          >
            {closingStatements.map((statement) => (
              <span key={statement}>{statement}</span>
            ))}
          </motion.div>
        </div>

        <div className="pt-12 border-t border-[var(--border-subtle)]">
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-8">
            Evolution &amp; Focus
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {journey.map((step) => (
              <div
                key={step.phase}
                className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-7"
              >
                <span className="font-mono-tabular text-xs text-[var(--accent)]">
                  {step.phase}
                </span>
                <h4 className="mt-3 font-display text-lg font-bold text-[var(--text-primary)]">
                  {step.title}
                </h4>
                <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                  {step.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
