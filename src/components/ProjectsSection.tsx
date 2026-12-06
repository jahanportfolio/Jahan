import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, ExternalLink, Layers, ShoppingBag, Cpu, X } from 'lucide-react';
import { portfolioConfig, type PortfolioProject } from '../data/portfolioConfig';

interface ProjectsSectionProps {
  reducedMotion: boolean;
  onSoundClick: () => void;
}

const CATEGORIES = ['All', 'E-Commerce', 'AI Systems', 'Web Platforms'] as const;

function ProjectVisualCanvas({ project }: { project: PortfolioProject }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (project.coverImage && !imgFailed) {
    return (
      <img
        src={project.coverImage}
        alt={`${project.name} showcase preview`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    );
  }

  const Icon =
    project.category === 'E-Commerce'
      ? ShoppingBag
      : project.category === 'AI Systems'
        ? Cpu
        : Layers;

  return (
    <div className="relative w-full h-full bg-[var(--bg-elevated)] p-5 sm:p-8 flex flex-col justify-between overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 bg-architectural-grid opacity-60" />
      <div
        aria-hidden="true"
        className="absolute -bottom-16 -right-16 w-72 h-72 rounded-full blur-3xl transition-opacity duration-300 group-hover:opacity-25 opacity-15"
        style={{ backgroundColor: 'var(--accent)' }}
      />

      <div className="relative z-10 flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span className="font-mono-tabular">
          {String(project.displayOrder).padStart(2, '0')} · {project.category}
        </span>
        <Icon className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
      </div>

      <div className="relative z-10 my-auto py-4">
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
            <div className="flex items-center gap-3.5 min-w-0">
              {project.logoUrl && (
                <div
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl border border-[var(--border-strong)] p-1.5 flex items-center justify-center shrink-0 shadow-xs overflow-hidden"
                  style={{ backgroundColor: project.logoBg || '#FFFFFF' }}
                >
                  <img
                    src={project.logoUrl}
                    alt={`${project.name} logo`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}
              <div className="min-w-0">
                <span className="block font-display text-sm sm:text-base font-semibold text-[var(--text-primary)] truncate">
                  {project.name}
                </span>
                <span className="block text-[11px] font-mono-tabular text-[var(--accent)] mt-0.5">
                  {project.liveUrl ? 'Live Production Platform' : 'Featured Project'}
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {project.architectureHighlights.slice(0, 3).map((highlight, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
                <span className="font-mono-tabular text-[var(--accent)] shrink-0">
                  0{idx + 1}
                </span>
                <span className="leading-relaxed">{highlight}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-dim)]">
        <span className="truncate">{project.technologies.join(' · ')}</span>
      </div>
    </div>
  );
}

export function ProjectsSection({ reducedMotion, onSoundClick }: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const sortedProjects = [...portfolioConfig.projects]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .filter((p) => (activeCategory === 'All' ? true : p.category === activeCategory));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    if (selectedProject) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject]);

  const revealProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <section
      id="projects"
      className="relative py-20 md:py-32 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--accent)]">
              02 · Featured Projects
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[var(--text-primary)] text-balance">
              Digital products &amp; systems built with intent.
            </h2>
            <p className="mt-3 text-base text-[var(--text-muted)] max-w-[60ch]">
              Production web platforms, enterprise software solutions, and digital commerce ventures
              engineered from product strategy through launch.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-strong)] self-start lg:self-auto"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onSoundClick();
                    setActiveCategory(category);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[38px] ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 sm:mt-12 space-y-8 sm:space-y-10">
          {sortedProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              {...revealProps}
              className="group grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden hover:border-[var(--border-hover)] transition-colors duration-200"
            >
              <div
                className={`lg:col-span-6 min-h-[260px] sm:min-h-[360px] border-b lg:border-b-0 ${
                  idx % 2 === 1 ? 'lg:order-2 lg:border-l' : 'lg:border-r'
                } border-[var(--border-subtle)]`}
              >
                <ProjectVisualCanvas project={project} />
              </div>

              <div
                className={`lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between ${
                  idx % 2 === 1 ? 'lg:order-1' : ''
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="font-mono-tabular text-[var(--accent)]">
                      {String(project.displayOrder).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{project.typeLine}</span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                    {project.name}
                  </h3>

                  <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed max-w-[58ch]">
                    {project.description}
                  </p>

                  <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] space-y-2 text-sm">
                    <p className="text-[var(--text-muted)]">
                      <span className="text-[var(--text-primary)] font-medium">Role:</span> {project.role}
                    </p>
                    <p className="text-[var(--text-muted)]">
                      <span className="text-[var(--text-primary)] font-medium">Tags:</span>{' '}
                      {project.tags.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onSoundClick();
                      setSelectedProject(project);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-semibold tracking-wide uppercase hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <span>View Project</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onSoundClick}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors py-2 whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      <span>Live Site</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Full Project Detail Lightbox Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[var(--overlay-bg)] backdrop-blur-md"
          onClick={() => setSelectedProject(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-10"
          >
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-4">
                {selectedProject.logoUrl && (
                  <div
                    className="w-14 h-14 rounded-xl border border-[var(--border-strong)] p-1.5 flex items-center justify-center shrink-0 overflow-hidden"
                    style={{ backgroundColor: selectedProject.logoBg || '#FFFFFF' }}
                  >
                    <img
                      src={selectedProject.logoUrl}
                      alt={`${selectedProject.name} logo`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <div>
                  <p className="text-xs text-[var(--accent)] font-medium tracking-wide">
                    {selectedProject.typeLine}
                  </p>
                  <h3
                    id="project-modal-title"
                    className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]"
                  >
                    {selectedProject.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSoundClick();
                  setSelectedProject(null);
                }}
                aria-label="Close project details"
                className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-6 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">
                  Project Purpose
                </h4>
                <p>{selectedProject.purpose}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">
                  Role &amp; Contribution
                </h4>
                <p className="text-[var(--text-primary)] font-medium">{selectedProject.role}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-3">
                  Architecture &amp; Execution Highlights
                </h4>
                <ul className="space-y-2.5">
                  {selectedProject.architectureHighlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="font-mono-tabular text-xs text-[var(--accent)] mt-1">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)]">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">
                  Technologies Used
                </h4>
                <p className="text-sm text-[var(--text-primary)]">
                  {selectedProject.technologies.join(' · ')}
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4 pb-safe">
              {selectedProject.liveUrl ? (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-semibold uppercase tracking-wide min-h-[44px]"
                >
                  <span>Visit Live Project</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <span className="text-xs text-[var(--text-dim)]">
                  Client design, development &amp; SEO showcase — details available via Contact
                </span>
              )}

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="px-5 py-2.5 rounded-md border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors min-h-[44px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
