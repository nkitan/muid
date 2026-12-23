import { describe, expect, it } from "vitest";
import {
  ACCENT_COLORS,
  DEFAULT_ACCENT_COLOR,
  THEMES,
  isAccentColor,
  isDarkTheme,
  isTheme,
  readStorage,
  removeStorage,
  resolveInitialAccent,
  resolveInitialTheme,
  writeStorage,
  type StorageLike,
} from "./theme";

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

const throwingStorage: StorageLike = {
  getItem: () => {
    throw new Error("denied");
  },
  setItem: () => {
    throw new Error("quota");
  },
  removeItem: () => {
    throw new Error("denied");
  },
};

describe("theme validation", () => {
  it("accepts every supported theme and accent", () => {
    for (const theme of THEMES) {
      expect(isTheme(theme)).toBe(true);
    }
    for (const color of ACCENT_COLORS) {
      expect(isAccentColor(color)).toBe(true);
    }
  });

  it("rejects invalid values", () => {
    expect(isTheme("neon")).toBe(false);
    expect(isTheme(null)).toBe(false);
    expect(isAccentColor("red")).toBe(false);
    expect(isAccentColor(42)).toBe(false);
  });

  it("identifies dark palettes", () => {
    expect(isDarkTheme("dark")).toBe(true);
    expect(isDarkTheme("dracula")).toBe(true);
    expect(isDarkTheme("light")).toBe(false);
    expect(isDarkTheme("sepia")).toBe(false);
    expect(isDarkTheme("nord")).toBe(false);
  });
});

describe("storage helpers", () => {
  it("reads and writes values", () => {
    const storage = memoryStorage();
    expect(writeStorage(storage, "theme", "nord")).toBe(true);
    expect(readStorage(storage, "theme")).toBe("nord");
    expect(removeStorage(storage, "theme")).toBe(true);
    expect(readStorage(storage, "theme")).toBeNull();
  });

  it("never throws when storage is unavailable", () => {
    expect(readStorage(null, "theme")).toBeNull();
    expect(readStorage(throwingStorage, "theme")).toBeNull();
    expect(writeStorage(throwingStorage, "theme", "dark")).toBe(false);
    expect(removeStorage(throwingStorage, "theme")).toBe(false);
  });
});

describe("initial theme resolution", () => {
  it("uses a stored valid theme", () => {
    expect(resolveInitialTheme(memoryStorage({ theme: "dracula" }), false)).toBe("dracula");
    expect(resolveInitialAccent(memoryStorage({ accentColor: "pink" }))).toBe("pink");
  });

  it("falls back to system preference for missing or invalid themes", () => {
    expect(resolveInitialTheme(memoryStorage(), false)).toBe("light");
    expect(resolveInitialTheme(memoryStorage(), true)).toBe("dark");
    expect(resolveInitialTheme(memoryStorage({ theme: "bogus" }), true)).toBe("dark");
    expect(resolveInitialTheme(null, true)).toBe("dark");
  });

  it("falls back to the default accent for invalid values", () => {
    expect(resolveInitialAccent(memoryStorage({ accentColor: "bogus" }))).toBe(DEFAULT_ACCENT_COLOR);
    expect(resolveInitialAccent(null)).toBe(DEFAULT_ACCENT_COLOR);
  });
});
