import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ACCENT_COLORS,
  THEMES,
  getBrowserStorage,
  isAccentColor,
  isDarkTheme,
  isTheme,
  resolveInitialAccent,
  resolveInitialTheme,
  writeStorage,
  type AccentColor,
  type Theme,
} from '../utils/theme';

export type { AccentColor, Theme };

interface ThemeContextType {
  theme: Theme;
  accentColor: AccentColor;
  setTheme: (theme: Theme) => void;
  setAccentColor: (color: AccentColor) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const prefersDark =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    return resolveInitialTheme(getBrowserStorage(), prefersDark);
  });

  const [accentColor, setAccentColorState] = useState<AccentColor>(() =>
    resolveInitialAccent(getBrowserStorage()),
  );

  const setTheme = useCallback((newTheme: Theme) => {
    if (!isTheme(newTheme)) {
      return;
    }
    setThemeState(newTheme);
    writeStorage(getBrowserStorage(), 'theme', newTheme);
  }, []);

  const setAccentColor = useCallback((color: AccentColor) => {
    if (!isAccentColor(color)) {
      return;
    }
    setAccentColorState(color);
    writeStorage(getBrowserStorage(), 'accentColor', color);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark';
      writeStorage(getBrowserStorage(), 'theme', next);
      return next;
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove(...THEMES);
    root.classList.add(theme);
    // Tailwind's `dark:` variants key off the `dark` class. Dark palettes
    // such as Dracula need it too; the theme's own CSS variables still win
    // because they are defined later in the stylesheet.
    if (isDarkTheme(theme) && theme !== 'dark') {
      root.classList.add('dark');
    }
    root.style.colorScheme = isDarkTheme(theme) ? 'dark' : 'light';
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove(...ACCENT_COLORS.map((color) => `accent-${color}`));
    root.classList.add(`accent-${accentColor}`);
  }, [accentColor]);

  const value = useMemo(
    () => ({ theme, accentColor, setTheme, setAccentColor, toggleTheme }),
    [theme, accentColor, setTheme, setAccentColor, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
