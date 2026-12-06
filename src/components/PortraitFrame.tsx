import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Upload, RotateCcw, SlidersHorizontal, Check } from 'lucide-react';

interface PortraitFrameProps {
  src: string | null;
  alt: string;
  slotLabel: string;
  aspectClass?: string;
  allowLocalPreview?: boolean;
}

type PhotoTone = 'natural' | 'editorial' | 'monochrome';

interface StoredPortraitState {
  dataUrl: string | null;
  posX: number;
  posY: number;
  zoom: number;
  tone: PhotoTone;
}

const DEFAULT_STATE: StoredPortraitState = {
  dataUrl: null,
  posX: 50,
  posY: 18,
  zoom: 1,
  tone: 'natural',
};

export function PortraitFrame({
  src,
  alt,
  slotLabel,
  aspectClass = 'aspect-[4/5]',
  allowLocalPreview = true,
}: PortraitFrameProps) {
  const storageKey = `ja_portrait_v3_${slotLabel.toLowerCase().replace(/\s+/g, '_')}`;
  const [state, setState] = useState<StoredPortraitState>(() => {
    if (typeof window === 'undefined') return DEFAULT_STATE;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<StoredPortraitState>) };
      }
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_STATE;
  });

  const [loadError, setLoadError] = useState(false);
  const [showAdjuster, setShowAdjuster] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore quota errors on large images
    }
  }, [storageKey, state]);

  const activeSrc = state.dataUrl || src;
  const showImage = Boolean(activeSrc) && !loadError;

  const processFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLoadError(false);
        setState((prev) => ({
          ...prev,
          dataUrl: reader.result as string,
          posX: 50,
          posY: 18,
          zoom: 1,
          tone: 'natural',
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    processFile(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const filterClass =
    state.tone === 'monochrome'
      ? 'grayscale contrast-105'
      : state.tone === 'editorial'
        ? 'contrast-[1.06] saturate-[0.92]'
        : '';

  const uploadInputId = `portrait-upload-${slotLabel.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div
      onDragOver={(e) => {
        if (!allowLocalPreview) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={allowLocalPreview ? handleDrop : undefined}
      className={`relative w-full ${aspectClass} rounded-2xl overflow-hidden border transition-colors bg-[var(--bg-surface)] group ${
        dragging ? 'border-[var(--accent)]' : 'border-[var(--border-strong)]'
      }`}
    >
      {allowLocalPreview && (
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="sr-only"
          id={uploadInputId}
        />
      )}

      {showImage ? (
        <>
          <div className="w-full h-full overflow-hidden bg-[var(--bg-elevated)]">
            <img
              src={activeSrc!}
              alt={alt}
              referrerPolicy="no-referrer"
              onError={() => setLoadError(true)}
              style={{
                objectPosition: `${state.posX}% ${state.posY}%`,
                transform: `scale(${state.zoom})`,
                transformOrigin: `${state.posX}% ${state.posY}%`,
              }}
              className={`w-full h-full object-cover transition-transform duration-300 ${filterClass}`}
            />
          </div>

          {/* Subtle clean bottom vignette only — never muddies the portrait */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 via-black/10 to-transparent"
          />

          {/* Compact Top Action Bar */}
          {allowLocalPreview && (
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAdjuster((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--bg-surface)]/90 backdrop-blur-md border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors min-h-[36px]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>{showAdjuster ? 'Done' : 'Adjust'}</span>
              </button>

              <label
                htmlFor={uploadInputId}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--bg-surface)]/90 backdrop-blur-md border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer transition-colors min-h-[36px]"
              >
                <Upload className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Replace</span>
              </label>

              {state.dataUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setState(DEFAULT_STATE);
                    setShowAdjuster(false);
                    if (inputRef.current) inputRef.current.value = '';
                  }}
                  aria-label="Reset uploaded photo"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-[var(--bg-surface)]/90 backdrop-blur-md border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Studio Photo Framing & Tone Adjuster Drawer */}
          {showAdjuster && (
            <div className="absolute inset-x-3 bottom-3 z-20 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-md p-4 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Studio Framing &amp; Tone
                </span>
                <button
                  type="button"
                  onClick={() => setShowAdjuster(false)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Done</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="flex justify-between text-[var(--text-muted)]">
                    <span>Vertical Focus</span>
                    <span className="font-mono-tabular">{state.posY}%</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={state.posY}
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, posY: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between text-[var(--text-muted)]">
                    <span>Zoom</span>
                    <span className="font-mono-tabular">{state.zoom.toFixed(2)}x</span>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={1.5}
                    step={0.05}
                    value={state.zoom}
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, zoom: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs text-[var(--text-muted)]">Color Look:</span>
                <div className="flex items-center gap-1">
                  {(['natural', 'editorial', 'monochrome'] as const).map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => setState((prev) => ({ ...prev, tone }))}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium capitalize transition-colors ${
                        state.tone === tone
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="relative w-full h-full flex flex-col justify-between p-6 bg-[var(--bg-surface)]">
          <div aria-hidden="true" className="absolute inset-0 bg-architectural-grid opacity-55" />
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-30"
            style={{ backgroundColor: 'var(--accent)' }}
          />

          <div className="relative z-10 flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>{slotLabel}</span>
            <span className="font-mono-tabular">4:5 Studio Slot</span>
          </div>

          <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center py-6">
            <div className="w-20 h-20 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] flex items-center justify-center font-display text-2xl font-bold text-[var(--text-primary)]">
              JA<span className="text-[var(--accent)]">.</span>
            </div>
            <p className="mt-4 font-display text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              Muhammad Jahangir Alam
            </p>
            <p className="mt-1.5 text-xs text-[var(--text-muted)] max-w-[26ch] leading-relaxed">
              Drop a high-resolution portrait here or send your photo in chat for permanent
              embedding.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
            <span className="text-[11px] text-[var(--text-dim)]">Natural color · Adjustable crop</span>
            {allowLocalPreview && (
              <label
                htmlFor={uploadInputId}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload Photo</span>
              </label>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
