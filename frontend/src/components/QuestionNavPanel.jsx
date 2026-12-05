import { useEffect, useRef } from 'react';
import { LayoutGrid, X } from 'lucide-react';

// Question navigator for quizzes. Laptops (lg+) get the sticky right-hand
// panel; phones and tablets get a button that opens the same grid as a
// bottom sheet. Each status maps to one colour; the legend only lists
// statuses in `legend`.
export const NAV_STYLES = {
  correct: { cls: 'bg-green-500 border-green-500 text-white', label: 'Correct' },
  wrong: { cls: 'bg-red-500 border-red-500 text-white', label: 'Wrong' },
  answered: { cls: 'bg-violet border-violet text-white', label: 'Answered' },
  marked: { cls: 'bg-pink/15 border-pink text-pink', label: 'Marked for review' },
  skipped: { cls: 'bg-gray-300 dark:bg-white/25 border-gray-300 dark:border-white/25 text-ink/70 dark:text-white/70', label: 'Skipped' },
  unanswered: { cls: 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-hairline-violet text-ink/50 dark:text-white/50', label: 'Not answered' },
};

const DEFAULT_LEGEND = ['correct', 'wrong', 'skipped', 'unanswered'];

function NavBody({ statuses, current, onJump, legend, gridClass = '' }) {
  const counts = statuses.reduce((acc, s) => ({ ...acc, [s]: (acc[s] || 0) + 1 }), {});
  return (
    <>
      <div className={`grid grid-cols-5 gap-2 overflow-y-auto p-1 -m-1 ${gridClass}`}>
        {statuses.map((status, i) => {
          const style = NAV_STYLES[status] || NAV_STYLES.unanswered;
          const isCurrent = i === current;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onJump(i)}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`Question ${i + 1}: ${style.label}`}
              title={`Question ${i + 1}: ${style.label}`}
              className={`h-10 rounded-md border font-code text-sm font-bold transition hover:brightness-95 ${style.cls} ${
                isCurrent ? 'ring-2 ring-offset-2 ring-ink-deep dark:ring-white dark:ring-offset-night' : ''
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <ul className="mt-5 space-y-2">
        {legend.map((key) => (
          <li key={key} className="flex items-center gap-2 text-caption text-ink/70 dark:text-white/70">
            <span className={`w-4 h-4 rounded-xs border ${NAV_STYLES[key].cls}`} />
            <span className="flex-1">{NAV_STYLES[key].label}</span>
            <span className="font-code text-ink/50 dark:text-white/50">{counts[key] || 0}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function QuestionNavPanel({
  statuses,
  current,
  onJump,
  legend = DEFAULT_LEGEND,
  title = 'Questions',
  footer,
  className = '',
}) {
  return (
    <aside
      className={`hidden lg:block w-72 shrink-0 self-start sticky top-6 bg-white dark:bg-night rounded-xxl border border-hairline-cloud dark:border-hairline-violet p-5 ${className}`}
      aria-label="Question navigation"
    >
      <p className="text-micro-cap font-semibold uppercase tracking-[0.25px] text-ink/60 dark:text-white/60 mb-3">{title}</p>
      <NavBody statuses={statuses} current={current} onJump={onJump} legend={legend} gridClass="max-h-[50vh]" />
      {footer && <div className="mt-5">{footer}</div>}
    </aside>
  );
}

// Header button that opens the sheet; only shown below lg.
export function QuestionNavButton({ current, total, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open question list"
      aria-haspopup="dialog"
      className="lg:hidden inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-hairline-cool dark:border-hairline-violet text-caption font-medium text-ink/70 dark:text-white/80 hover:border-violet dark:hover:border-lime transition tabular-nums cursor-pointer"
    >
      <LayoutGrid size={15} />
      {current + 1}/{total}
    </button>
  );
}

// Bottom-sheet version of the panel for phones and tablets.
export function QuestionNavSheet({
  open,
  onClose,
  statuses,
  current,
  onJump,
  legend = DEFAULT_LEGEND,
  title = 'Questions',
  footer,
}) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    // Esc closes the sheet. Capture phase + stopImmediatePropagation keeps the
    // quiz's own P/Esc pause shortcut from firing while the sheet is open.
    function onKey(e) {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onClose();
      } else if (e.key === 'p' || e.key === 'P') {
        e.stopImmediatePropagation();
      }
    }
    window.addEventListener('keydown', onKey, true);
    // If the screen grows to laptop size the side panel takes over: close.
    const mq = window.matchMedia('(min-width: 1024px)');
    const onMq = () => mq.matches && onClose();
    mq.addEventListener('change', onMq);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey, true);
      mq.removeEventListener('change', onMq);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <button
        type="button"
        aria-label="Close question list"
        tabIndex={-1}
        onClick={onClose}
        className="lm-fade absolute inset-0 w-full h-full bg-night/60 backdrop-blur-[2px] cursor-default"
      />
      <div className="lm-sheet absolute inset-x-0 bottom-0 max-h-[85vh] flex flex-col bg-white dark:bg-night border-t border-hairline-cloud dark:border-hairline-violet rounded-t-xxl shadow-2xl">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-hairline-cool dark:bg-white/20" aria-hidden="true" />
        <div className="flex items-center justify-between px-5 pt-3 pb-2">
          <p className="font-display font-semibold text-heading-sm text-ink-deep dark:text-white">{title}</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-ink/60 dark:text-white/70 hover:bg-hairline-cloud/60 dark:hover:bg-white/10 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-6 pt-1">
          <NavBody
            statuses={statuses}
            current={current}
            onJump={(i) => {
              onJump(i);
              onClose();
            }}
            legend={legend}
            gridClass="sm:grid-cols-8"
          />
          {footer && <div className="mt-5">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
