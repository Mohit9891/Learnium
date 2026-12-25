import { useEffect, useState } from 'react';

export default function LoadingIndicator({ label = 'Loading Learnium…', fullPage = false, compact = false, delayedHint = false }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!delayedHint) return;
    const timer = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, [delayedHint]);

  if (compact) return (
    <span role="status" className="inline-flex items-center justify-center gap-2 text-sm">
      <span aria-hidden="true" className="lm-loading-spinner h-4 w-4 rounded-full border-2 border-current border-r-transparent" />
      {label}
    </span>
  );
  return (
    <div className={`flex flex-col items-center justify-center bg-white px-5 py-12 text-center ${fullPage ? 'min-h-[70vh]' : 'min-h-48'}`} role="status" aria-live="polite">
      <div className="relative mb-5 grid h-16 w-16 place-items-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-full border-4 border-violet/10" />
        <span className="lm-loading-spinner absolute inset-0 rounded-full border-4 border-transparent border-t-violet border-r-lime" />
        <span className="font-display text-2xl font-bold text-violet-deep">L<span className="text-violet">.</span></span>
      </div>
      <p className="font-display text-base font-medium text-ink">{label}</p>
      {slow && <p className="mt-2 max-w-xs text-sm text-ink/60">This is taking a little longer. The server may be waking up.</p>}
    </div>
  );
}
