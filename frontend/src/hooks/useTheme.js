import { useCallback, useSyncExternalStore } from 'react';

const KEY = 'learnium_theme';
const CLASS = 'theme-dark';
const listeners = new Set();

function isDark() {
  return document.documentElement.classList.contains(CLASS);
}

function subscribe(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function setTheme(theme) {
  document.documentElement.classList.toggle(CLASS, theme === 'dark');
  if (theme !== 'dark') document.documentElement.classList.remove('theme-dark-paint');
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Storage blocked (private mode etc.) — theme still applies for this visit.
  }
  listeners.forEach((cb) => cb());
}

// Light by default; the inline script in index.html applies a saved choice
// before React mounts, so this just mirrors the html class. Only the quiz
// screens (data-theme-scope) actually render dark.
export default function useTheme() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const toggle = useCallback(() => setTheme(isDark() ? 'light' : 'dark'), []);
  return { dark, toggle };
}
