import { useEffect } from 'react';
import { Play, LogOut } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

// Full-screen game-style pause overlay. The question is hidden behind a blur
// while paused so the clock can't be gamed. Esc resumes.
export default function PauseMenu({ open, onResume, onQuit, stats, quitLabel = 'Quit', children }) {
  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') onResume();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onResume]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-night/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="lm-pop w-full max-w-xs bg-canvas-dark text-white rounded-xxl border border-hairline-violet p-8 text-center lm-glow">
        <p className="uppercase text-eyebrow font-medium text-pink tracking-[0.2em] mb-1">Game paused</p>
        <h2 id="pause-title" className="font-display font-bold text-heading-xl mb-2">
          Paused
        </h2>
        {stats && <p className="text-caption text-on-dark-muted mb-6">{stats}</p>}
        {children}
        <div className="flex flex-col gap-3 mt-2">
          <button
            type="button"
            autoFocus
            onClick={onResume}
            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-md bg-lime text-ink-deep font-ui text-sm font-bold uppercase tracking-[0.2px] hover:brightness-95 transition"
          >
            <Play size={16} /> Resume
          </button>
          <ThemeToggle onDark withLabel />
          <button
            type="button"
            onClick={onQuit}
            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-md border border-hairline-violet text-white font-ui text-sm font-bold uppercase tracking-[0.2px] hover:bg-white/10 transition"
          >
            <LogOut size={16} /> {quitLabel}
          </button>
        </div>
        <p className="text-micro-cap uppercase tracking-[0.2em] text-on-dark-muted mt-5">Esc to resume</p>
      </div>
    </div>
  );
}
