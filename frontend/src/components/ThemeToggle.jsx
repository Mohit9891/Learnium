import { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import useTheme from '../hooks/useTheme';

// Sun/moon switch for quiz mode (Solve, MockRunner, pause menu). `onDark` styles it for an always-dark
// surface (the pause menu) instead of following the page theme.
export default function ThemeToggle({ onDark = false, withLabel = false, className = '' }) {
  const { dark, toggle } = useTheme();
  // The early dark page paint is only for a refreshed quiz; drop it when the quiz unmounts.
  useEffect(() => () => document.documentElement.classList.remove('theme-dark-paint'), []);
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  const look = onDark
    ? 'border-hairline-violet text-white hover:bg-white/10'
    : 'border-hairline-cool text-ink/70 hover:border-violet hover:text-ink dark:border-hairline-violet dark:text-white/80 dark:hover:border-lime dark:hover:text-white';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center gap-2 rounded-md border transition cursor-pointer ${
        withLabel ? 'w-full py-3 font-ui text-sm font-bold uppercase tracking-[0.2px]' : 'w-9 h-9 shrink-0'
      } ${look} ${className}`}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
      {withLabel && (dark ? 'Light mode' : 'Dark mode')}
    </button>
  );
}
