import { THEME_NAMES } from '@cloudvoyant/helical-ui';

// types -----------------------------------------------------------------------

export type ColorMode = 'light' | 'dark' | 'system';
export type ThemeName = string;

// api -------------------------------------------------------------------------

export const COLOR_MODE_KEY = 'diffwiki:color-mode' as const;
export const THEME_KEY = 'diffwiki:theme' as const;
export const DEFAULT_THEME = 'helical-ui' as const;

const THEME_PREFIX = 'theme-';

export function getInitialColorMode(): ColorMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const saved = localStorage.getItem(COLOR_MODE_KEY);
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
  } catch {
    /* storage unavailable */
  }
  return 'system';
}

export function resolveColorMode(mode: ColorMode): 'light' | 'dark' {
  return mode === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : mode;
}

export function applyColorMode(mode: ColorMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', resolveColorMode(mode) === 'dark');
  try {
    localStorage.setItem(COLOR_MODE_KEY, mode);
  } catch {
    /* storage unavailable */
  }
}

export function getInitialTheme(): ThemeName {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved && THEME_NAMES.includes(saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_THEME;
}

export function applyTheme(name: ThemeName): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const toRemove: string[] = [];
  root.classList.forEach((cls) => {
    if (cls.startsWith(THEME_PREFIX)) toRemove.push(cls);
  });
  for (const cls of toRemove) root.classList.remove(cls);
  root.classList.add(`${THEME_PREFIX}${name}`);
  try {
    localStorage.setItem(THEME_KEY, name);
  } catch {
    /* storage unavailable */
  }
}

// helpers ---------------------------------------------------------------------

function systemPrefersDark(): boolean {
  return (
    typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}
