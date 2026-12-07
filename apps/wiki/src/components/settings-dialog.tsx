import { useEffect, useState, type CSSProperties } from 'react';
import { Monitor, Moon, Settings2, Sun, X, type LucideIcon } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDismiss,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Scroll,
} from '@cloudvoyant/helical-react';
import { THEMES } from '@cloudvoyant/helical-ui';
import {
  applyColorMode,
  applyTheme,
  getInitialColorMode,
  getInitialTheme,
  resolveColorMode,
  type ColorMode,
} from '@/lib/theme';
import { cn } from '@/lib/utils';

// api -------------------------------------------------------------------------

export function SettingsDialog() {
  const [isDark, setIsDark] = useState(() => resolveColorMode(getInitialColorMode()) === 'dark');

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="text" color="secondary" size="icon" className="h-9 w-9" aria-label="Open settings">
          <Settings2 className="h-[18px] w-[18px]" aria-hidden />
        </Button>
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="max-w-md" aria-describedby={undefined}>
        <DialogHeader className="flex-row items-center justify-between">
          <DialogTitle className="flex items-center gap-2">
            <Settings2 className="size-4" aria-hidden />
            Settings
          </DialogTitle>
          <DialogDismiss aria-label="Close settings">
            <X className="size-4" aria-hidden />
          </DialogDismiss>
        </DialogHeader>

        <ColorModeToggle onResolvedDarkChange={setIsDark} />
        <ThemeGrid isDark={isDark} />
      </DialogContent>
    </Dialog>
  );
}

// helpers ---------------------------------------------------------------------

const MODES: { value: ColorMode; label: string; Icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

function ColorModeToggle({ onResolvedDarkChange }: { onResolvedDarkChange: (isDark: boolean) => void }) {
  const [mode, setMode] = useState<ColorMode>(() => getInitialColorMode());

  function selectMode(m: ColorMode) {
    applyColorMode(m);
    setMode(m);
  }

  useEffect(() => {
    onResolvedDarkChange(resolveColorMode(mode) === 'dark');
    if (mode !== 'system' || typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => onResolvedDarkChange(resolveColorMode('system') === 'dark');
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [mode, onResolvedDarkChange]);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-xs font-medium text-muted-foreground">Color mode</div>
      <div role="group" className="flex w-full items-stretch">
        {MODES.map((m, i) => {
          const active = mode === m.value;
          return (
            <button
              key={m.value}
              type="button"
              onClick={() => selectMode(m.value)}
              aria-pressed={active}
              className={cn(
                'relative flex flex-1 items-center justify-center gap-1.5 border bg-card px-3 py-2 text-xs transition-colors',
                i === 0 && 'rounded-l-md',
                i === MODES.length - 1 && 'rounded-r-md',
                i > 0 && '-ml-px',
                active
                  ? 'z-10 border-foreground text-foreground'
                  : 'border-border text-muted-foreground hover:border-muted-foreground',
              )}
            >
              {active && <span className="absolute right-1 top-1 size-1.5 rounded-full bg-green-500" />}
              <m.Icon className="size-3.5" aria-hidden />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ThemeSwatch({
  theme,
  active,
  isDark,
  onSelect,
}: {
  theme: (typeof THEMES)[number];
  active: boolean;
  isDark: boolean;
  onSelect: (name: string) => void;
}) {
  return (
    <button
      type="button"
      title={theme.label}
      onClick={() => onSelect(theme.name)}
      aria-pressed={active}
      className={cn(
        `theme-${theme.name}`,
        isDark && 'dark',
        'relative flex flex-col gap-1.5 overflow-hidden rounded-md border bg-background p-1.5 text-left text-foreground transition-colors',
        active ? 'border-foreground' : 'border-border hover:border-muted-foreground',
      )}
    >
      {active && <span className="absolute right-1 top-1 size-1.5 rounded-full bg-green-500" />}
      <div className="flex h-9 flex-col justify-center gap-1 rounded-sm bg-foreground/10 p-1.5">
        <div className="h-1.5 w-4/5 rounded-full bg-primary" />
        <div className="h-1.5 w-3/5 rounded-full bg-foreground/40" />
      </div>
      <span className="truncate text-[11px] font-medium" style={{ fontFamily: 'var(--font-sans)' }}>
        {theme.label}
      </span>
    </button>
  );
}

function ThemeGrid({ isDark }: { isDark: boolean }) {
  const [theme, setTheme] = useState<string>(() => getInitialTheme());

  function selectTheme(name: string) {
    applyTheme(name);
    setTheme(name);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-xs font-medium text-muted-foreground">Theme</div>
      <Scroll className="max-h-64 rounded-md border p-2">
        <div
          className="grid grid-cols-2 gap-2"
          style={
            {
              ['--font-sans']: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
            } as CSSProperties
          }
        >
          {THEMES.map((t) => (
            <ThemeSwatch key={t.name} theme={t} active={theme === t.name} isDark={isDark} onSelect={selectTheme} />
          ))}
        </div>
      </Scroll>
    </div>
  );
}
