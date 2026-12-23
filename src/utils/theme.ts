export const THEMES = ["light", "dark", "sepia", "nord", "dracula"] as const;
export type Theme = (typeof THEMES)[number];

export const ACCENT_COLORS = ["blue", "purple", "orange", "green", "pink"] as const;
export type AccentColor = (typeof ACCENT_COLORS)[number];

export const DEFAULT_THEME: Theme = "light";
export const DEFAULT_ACCENT_COLOR: AccentColor = "blue";

const DARK_THEMES: ReadonlySet<Theme> = new Set(["dark", "dracula"]);

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

export function isDarkTheme(theme: Theme): boolean {
  return DARK_THEMES.has(theme);
}

export function isAccentColor(value: unknown): value is AccentColor {
  return typeof value === "string" && (ACCENT_COLORS as readonly string[]).includes(value);
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function readStorage(storage: StorageLike | null | undefined, key: string): string | null {
  if (!storage) {
    return null;
  }
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(storage: StorageLike | null | undefined, key: string, value: string): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(storage: StorageLike | null | undefined, key: string): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function getBrowserStorage(): StorageLike | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function resolveInitialTheme(storage: StorageLike | null | undefined, prefersDark: boolean): Theme {
  const saved = readStorage(storage, "theme");
  if (isTheme(saved)) {
    return saved;
  }
  return prefersDark ? "dark" : DEFAULT_THEME;
}

export function resolveInitialAccent(storage: StorageLike | null | undefined): AccentColor {
  const saved = readStorage(storage, "accentColor");
  return isAccentColor(saved) ? saved : DEFAULT_ACCENT_COLOR;
}
