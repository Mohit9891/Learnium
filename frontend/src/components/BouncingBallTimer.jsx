// Game-style timer: a ball that bounces exactly once per second next to the
// clock readout. `runKey` restarts the animation (e.g. on resume) so the
// bounce stays in step with the 1s tick that drives `seconds`.
export function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export default function BouncingBallTimer({ seconds, paused = false, warn = false, runKey = 0, label = 'Time' }) {
  const ballColor = warn ? 'bg-pink' : 'bg-violet';
  return (
    <div
      className={`inline-flex items-center gap-2.5 ${paused ? 'lm-ball-paused' : ''}`}
      role="timer"
      aria-label={`${label} ${formatClock(seconds)}${paused ? ' (paused)' : ''}`}
    >
      <div key={runKey} className="relative w-7 h-9 hidden sm:block" aria-hidden="true">
        <span
          className={`lm-ball absolute left-1/2 top-0 -ml-2 w-4 h-4 rounded-full ${ballColor}`}
          style={{ '--lm-drop': '18px', boxShadow: 'inset -3px -3px 0 rgba(0,0,0,0.18)' }}
        />
        <span className="lm-ball-shadow absolute left-1/2 bottom-0 -ml-2.5 w-5 h-1 rounded-full bg-ink dark:bg-white/40" />
      </div>
      <span className={`font-code font-bold text-lg tabular-nums ${warn ? 'text-pink' : 'text-ink-deep dark:text-white'}`}>
        {formatClock(seconds)}
      </span>
    </div>
  );
}
