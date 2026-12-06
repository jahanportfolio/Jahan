export type ThemeShade = 'dark' | 'offwhite-blue' | 'bright';

export interface ThemeOption {
  id: ThemeShade;
  label: string;
  shortLabel: string;
  canvasSwatch: string;
  accentSwatch: string;
  metaThemeColor: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'offwhite-blue',
    label: 'Off-White Blue',
    shortLabel: 'Ice Blue',
    canvasSwatch: '#F1F5FA',
    accentSwatch: '#1D4ED8',
    metaThemeColor: '#F1F5FA',
  },
  {
    id: 'dark',
    label: 'Dark',
    shortLabel: 'Dark',
    canvasSwatch: '#08090B',
    accentSwatch: '#F28A24',
    metaThemeColor: '#08090B',
  },
  {
    id: 'bright',
    label: 'Bright',
    shortLabel: 'Bright',
    canvasSwatch: '#FAF9F6',
    accentSwatch: '#E06D10',
    metaThemeColor: '#FAF9F6',
  },
];
