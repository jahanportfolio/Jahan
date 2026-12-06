import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Workflow } from 'lucide-react';
import { portfolioConfig } from '../data/portfolioConfig';

interface AutomationSectionProps {
  reducedMotion: boolean;
  onSoundClick: () => void;
}

export function AutomationSection({ reducedMotion, onSoundClick }: AutomationSectionProps) {
  const workflows = portfolioConfig.aiAutomation;
  const [selectedId, setSelectedId] = useState(workflows[0].id);
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);

  const activeWorkflow = workflows.find((w) => w.id === selectedId) || workflows[0];

  const handleSelectWorkflow = (id: string) => {
    onSoundClick();
    setSelectedId(id);
    setActiveNodeIdx(0);
  };

  return (
    <section
      id="automation"
      className="relative py-20 md:py-32 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas-alt)]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--accent)]">
            03 · AI &amp; Automation
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[var(--text-primary)] text-balance">
            Practical intelligent systems engineered for real operations.
          </h2>
          <p className="mt-4 text-base text-[var(--text-muted)] leading-relaxed">
            Beyond standard web interfaces—I design AI applications, agentic workflows, automated
            data processing, and API integrations that eliminate friction.
          </p>
        </div>

        <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-3" role="tablist" aria-label="AI automation architectures">
            {workflows.map((workflow, index) => {
              const isSelected = workflow.id === activeWorkflow.id;
              return (
                <button
                  key={workflow.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectWorkflow(workflow.id)}
                  className={`text-left p-5 rounded-2xl border transition-colors duration-150 min-h-[48px] ${
                    isSelected
                      ? 'bg-[var(--bg-surface)] border-[var(--accent)]'
                      : 'bg-[var(--bg-surface)]/75 border-[var(--border-subtle)] hover:border-[var(--border-hover)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-tabular text-xs text-[var(--accent)]">
                      0{index + 1} · {workflow.category}
                    </span>
                    <Workflow
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-[var(--accent)]' : 'text-[var(--text-dim)]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                    {workflow.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--text-muted)] leading-relaxed">
                    {workflow.summary}
                  </p>
                </button>
              );
            })}
          </div>

          <motion.div
            key={activeWorkflow.id}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[var(--border-subtle)]">
                <div>
                  <p className="text-xs text-[var(--accent)] font-medium">
                    Interactive System Topology
                  </p>
                  <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                    {activeWorkflow.title}
                  </h3>
                </div>
                <span className="text-xs text-[var(--text-dim)]">
                  Tap a node to inspect stage
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 relative">
                {activeWorkflow.nodes.map((node, idx) => {
                  const isNodeActive = activeNodeIdx === idx;
                  return (
                    <div key={node.id} className="relative flex items-stretch">
                      <button
                        type="button"
                        onClick={() => {
                          onSoundClick();
                          setActiveNodeIdx(idx);
                        }}
                        className={`w-full text-left p-4 rounded-xl border transition-colors duration-150 min-h-[48px] ${
                          isNodeActive
                            ? 'bg-[var(--bg-elevated)] border-[var(--accent)]'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--border-hover)]'
                        }`}
                      >
                        <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[var(--accent)]">
                          {node.stage}
                        </span>
                        <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                          {node.label}
                        </p>
                        <p className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">
                          {node.detail}
                        </p>
                      </button>

                      {idx < activeWorkflow.nodes.length - 1 && (
                        <div
                          aria-hidden="true"
                          className="hidden md:flex items-center justify-center -mr-2.5 pl-1 z-10 text-[var(--accent)]"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 p-4 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-[var(--accent)] font-semibold">
                    Stage {activeNodeIdx + 1} · {activeWorkflow.nodes[activeNodeIdx]?.stage}:
                  </span>{' '}
                  <span className="text-[var(--text-primary)] font-medium">
                    {activeWorkflow.nodes[activeNodeIdx]?.label}
                  </span>
                </div>
                <span className="text-[var(--text-muted)]">
                  {activeWorkflow.nodes[activeNodeIdx]?.detail}
                </span>
              </div>

              <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-[var(--border-subtle)]">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    Problem
                  </h4>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {activeWorkflow.problem}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    System Solution
                  </h4>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {activeWorkflow.solution}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    My Contribution
                  </h4>
                  <p className="mt-2 text-sm text-[var(--text-primary)] leading-relaxed">
                    {activeWorkflow.contribution}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
              <span className="font-medium text-[var(--text-primary)]">Core Stack:</span>
              <span>{activeWorkflow.stack.join(' · ')}</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
