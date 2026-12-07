import { useEffect, useState } from 'react';
import { Settings2, X } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDismiss,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  LightSwitch,
  ThemeSelector,
  useTheme,
} from '@cloudvoyant/helical-react';
import type { ThemeMode } from '@cloudvoyant/helical-ui';

// api -------------------------------------------------------------------------

const COLOR_MODE_KEY = 'diffwiki:color-mode';
const THEME_KEY = 'diffwiki:theme';

export function SettingsDialog() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { theme, themeMode, setTheme, setThemeMode } = useTheme({
    defaultTheme: readSavedTheme(),
    defaultMode: readSavedMode(),
    onThemeChange: (next) => {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* storage unavailable */
      }
    },
    onModeChange: (next) => {
      try {
        localStorage.setItem(COLOR_MODE_KEY, next);
      } catch {
        /* storage unavailable */
      }
    },
  });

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

        {mounted && (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">Color mode</span>
              <LightSwitch mode={themeMode} onModeChange={setThemeMode} />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">Theme</span>
              <ThemeSelector value={theme} onValueChange={setTheme} />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

// helpers ---------------------------------------------------------------------

function readSavedMode(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const saved = localStorage.getItem(COLOR_MODE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch {
    /* storage unavailable */
  }
  return 'system';
}

function readSavedTheme(): string {
  if (typeof window === 'undefined') return 'helical-ui';
  try {
    return localStorage.getItem(THEME_KEY) || 'helical-ui';
  } catch {
    /* storage unavailable */
  }
  return 'helical-ui';
}
