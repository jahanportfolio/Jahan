import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { portfolioConfig, type GalleryPhoto } from '../data/portfolioConfig';

interface GallerySectionProps {
  reducedMotion: boolean;
  onSoundClick: () => void;
}

const GALLERY_FILTERS = ['All', 'Portraits', 'Workspace', 'Outdoors & Heritage'] as const;

export function GallerySection({ reducedMotion, onSoundClick }: GallerySectionProps) {
  const [filter, setFilter] = useState<(typeof GALLERY_FILTERS)[number]>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const photos = portfolioConfig.gallery.filter((p) =>
    filter === 'All' ? true : p.category === filter
  );

  const activePhoto: GalleryPhoto | null =
    lightboxIndex !== null && photos[lightboxIndex] ? photos[lightboxIndex] : null;

  useEffect(() => {
    if (lightboxIndex === null) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [lightboxIndex, photos.length]);

  const revealProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.1 },
        transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <section
      id="gallery"
      className="relative py-20 md:py-32 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--accent)]">
              07 · Visual Story &amp; Gallery
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[var(--text-primary)] text-balance">
              Behind the build — portraits, workspace &amp; moments.
            </h2>
            <p className="mt-3 text-base text-[var(--text-muted)] max-w-[60ch]">
              A curated collection of {portfolioConfig.gallery.length} personal photographs—click any
              frame to view full resolution.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter gallery photos"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-strong)] self-start lg:self-auto"
          >
            {GALLERY_FILTERS.map((item) => {
              const active = filter === item;
              const count =
                item === 'All'
                  ? portfolioConfig.gallery.length
                  : portfolioConfig.gallery.filter((g) => g.category === item).length;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onSoundClick();
                    setFilter(item);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[38px] ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Media-First Bento & Editorial Grid */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 auto-rows-[270px] sm:auto-rows-[280px]">
          {photos.map((photo, index) => {
            const isLarge = filter === 'All' && photo.featuredSpan && index < 2;
            return (
              <motion.button
                key={photo.id}
                type="button"
                {...revealProps}
                onClick={() => {
                  onSoundClick();
                  setLightboxIndex(index);
                }}
                aria-label={`View ${photo.title} in full screen`}
                className={`group relative rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-surface)] text-left focus-visible:outline-none ${
                  isLarge ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2' : ''
                }`}
              >
                <img
                  src={photo.src}
                  alt={`${photo.title} — ${portfolioConfig.identity.fullName}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: photo.objectPosition || '50% 20%' }}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />

                {/* Subtle contrast scrim at bottom only for caption legibility */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                />

                <div className="absolute top-3 right-3 w-9 h-9 rounded-md bg-black/55 backdrop-blur-sm border border-white/15 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-4 h-4" aria-hidden="true" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#F28A24]">
                      {String(index + 1).padStart(2, '0')} · {photo.category}
                    </p>
                    <h3 className="mt-0.5 font-display text-base sm:text-lg font-semibold text-white leading-snug">
                      {photo.title}
                    </h3>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox Viewer */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/92 backdrop-blur-md"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl flex flex-col items-center gap-4"
          >
            {/* Top Bar */}
            <div className="w-full flex items-center justify-between text-white">
              <div>
                <p className="font-mono-tabular text-xs text-[#F28A24]">
                  {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                  {String(photos.length).padStart(2, '0')} · {activePhoto.category}
                </p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                  {activePhoto.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo viewer"
                className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-white/20 bg-white/10 text-white hover:border-[#F28A24] transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* High-Resolution Image */}
            <div className="relative w-full max-h-[74vh] flex items-center justify-center rounded-2xl overflow-hidden border border-white/15 bg-[#08090B]">
              <img
                src={activePhoto.src}
                alt={`${activePhoto.title} — ${portfolioConfig.identity.fullName}`}
                referrerPolicy="no-referrer"
                className="max-h-[74vh] w-auto max-w-full object-contain"
              />
            </div>

            {/* Bottom Controls */}
            <div className="w-full flex items-center justify-between gap-4 text-sm text-white/80">
              <p className="text-xs sm:text-sm truncate">{activePhoto.caption}</p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length)
                  }
                  aria-label="Previous photo"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-white/20 bg-white/10 text-white hover:border-[#F28A24] transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % photos.length)}
                  aria-label="Next photo"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-white/20 bg-white/10 text-white hover:border-[#F28A24] transition-colors"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
