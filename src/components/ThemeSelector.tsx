import React, { useEffect, useRef, useState } from 'react';
import { useTheme, type AccentColor, type Theme } from './ThemeProvider';

const THEME_OPTIONS: { id: Theme; name: string; icon: string }[] = [
  { id: 'light', name: 'Light', icon: '☀️' },
  { id: 'dark', name: 'Dark', icon: '🌙' },
  { id: 'sepia', name: 'Sepia', icon: '📜' },
  { id: 'nord', name: 'Nord', icon: '❄️' },
  { id: 'dracula', name: 'Dracula', icon: '🧛' },
];

const ACCENT_OPTIONS: { id: AccentColor; name: string; class: string }[] = [
  { id: 'blue', name: 'Blue', class: 'bg-primary-500' },
  { id: 'purple', name: 'Purple', class: 'bg-secondary-500' },
  { id: 'orange', name: 'Orange', class: 'bg-accent-500' },
  { id: 'green', name: 'Green', class: 'bg-success-500' },
  { id: 'pink', name: 'Pink', class: 'bg-pink-500' },
];

export function ThemeSelector() {
  const { theme, accentColor, setTheme, setAccentColor } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center justify-center w-10 h-10 rounded-full bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors duration-200 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
        aria-label="Theme settings"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls="theme-selector-panel"
      >
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
      </button>

      {isOpen && (
        <div
          id="theme-selector-panel"
          role="dialog"
          aria-label="Theme settings"
          className="absolute right-0 mt-2 w-64 p-4 rounded-lg shadow-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 z-50 animate-fade-in"
        >
          <div className="space-y-4">
            <div role="group" aria-labelledby="theme-options-label">
              <h3 id="theme-options-label" className="text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Theme</h3>
              <div className="grid grid-cols-5 gap-2">
                {THEME_OPTIONS.map((option) => (
                  <button
                    type="button"
                    key={option.id}
                    onClick={() => setTheme(option.id)}
                    aria-pressed={theme === option.id}
                    className={`flex flex-col items-center justify-center p-2 rounded hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                      theme === option.id ? 'bg-surface-200 dark:bg-surface-700 ring-2 ring-primary-500' : ''
                    }`}
                    title={option.name}
                  >
                    <span className="text-lg" aria-hidden="true">{option.icon}</span>
                    <span className="text-xs mt-1">{option.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div role="group" aria-labelledby="accent-options-label">
              <h3 id="accent-options-label" className="text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Accent Color</h3>
              <div className="flex space-x-2">
                {ACCENT_OPTIONS.map((color) => (
                  <button
                    type="button"
                    key={color.id}
                    onClick={() => setAccentColor(color.id)}
                    aria-label={`${color.name} accent`}
                    aria-pressed={accentColor === color.id}
                    className={`w-8 h-8 rounded-full ${color.class} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-surface-900 dark:focus-visible:ring-surface-50 ${
                      accentColor === color.id ? 'ring-2 ring-offset-2 ring-surface-900 dark:ring-surface-50' : ''
                    }`}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-2 border-t border-surface-200 dark:border-surface-700">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-full text-center text-sm text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200 focus-visible:outline-none focus-visible:underline"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
