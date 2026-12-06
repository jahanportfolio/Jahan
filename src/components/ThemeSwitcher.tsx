import { THEME_OPTIONS, type ThemeShade } from '../types/theme';

interface ThemeSwitcherProps {
  theme: ThemeShade;
  onChangeTheme: (next: ThemeShade) => void;
  compact?: boolean;
  size?: 'xs' | 'sm';
}

export function ThemeSwitcher({
  theme,
  onChangeTheme,
  compact = false,
  size = 'sm',
}: ThemeSwitcherProps) {
  const isXs = size === 'xs';

  return (
    <div
      role="radiogroup"
      aria-label="Color theme shade"
      className={`inline-flex items-center border border-[var(--border-strong)] bg-[var(--bg-surface)]/80 backdrop-blur-sm ${
        isXs ? 'gap-0.5 p-[2px] rounded' : 'flex-wrap gap-1 p-1 rounded-lg'
      }`}
    >
      {THEME_OPTIONS.map((option) => {
        const isActive = theme === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChangeTheme(option.id)}
            className={`inline-flex items-center transition-colors duration-150 whitespace-nowrap shrink-0 ${
              isXs
                ? 'gap-1 px-1.5 py-[3px] text-[10px] leading-none font-medium rounded-[3px]'
                : 'gap-2 px-3 py-1.5 text-xs font-semibold rounded min-h-[34px]'
            } ${
              isActive
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`${
                isXs ? 'w-1.5 h-1.5' : 'w-3 h-3'
              } rounded-full border border-black/25 shrink-0 flex items-center justify-center overflow-hidden`}
              style={{ backgroundColor: option.canvasSwatch }}
            >
              <span
                className={`${isXs ? 'w-[3px] h-[3px]' : 'w-1.5 h-1.5'} rounded-full`}
                style={{ backgroundColor: option.accentSwatch }}
              />
            </span>
            <span>{compact || isXs ? option.shortLabel : option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
