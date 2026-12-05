import { useCallback, useEffect, useRef, useState } from 'react';
import { CircleCheck, Loader2, MessageSquareWarning, X } from 'lucide-react';
import api from '../api/axios';
import useOverlayKeys from '../hooks/useOverlayKeys';

export const REPORT_REASONS = [
  { id: 'wrong_answer', label: 'The answer is wrong' },
  { id: 'wrong_question', label: 'The question is wrong or unclear' },
  { id: 'typo', label: 'Typo or formatting problem' },
  { id: 'missing_or_wrong_figure', label: 'Figure is missing or wrong' },
  { id: 'other', label: 'Something else' },
];

const STORAGE_KEY = 'learnium_reported_questions';
const MAX_NOTE = 500;

// Questions reported in this browser tab, so the button can show "Reported".
export function wasReported(id) {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]').includes(id);
  } catch {
    return false;
  }
}

function rememberReported(id) {
  try {
    const list = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]');
    if (!list.includes(id)) sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...list, id].slice(-200)));
  } catch {
    /* storage unavailable: ignore */
  }
}

// Small "Report" button for the question card header.
export function ReportButton({ questionId, onClick, reported }) {
  if (reported) {
    return (
      <span className="inline-flex items-center gap-1 text-caption text-ink/50 dark:text-white/50" aria-live="polite">
        <CircleCheck size={14} className="text-green-600 dark:text-lime" /> Reported
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-label="Report a problem with this question"
      data-question-id={questionId}
      className="inline-flex items-center gap-1 -my-1 px-2 py-1 rounded-md text-caption text-ink/50 dark:text-white/50 hover:text-pink hover:bg-pink/10 transition cursor-pointer"
    >
      <MessageSquareWarning size={14} /> Report
    </button>
  );
}

export default function ReportQuestionDialog({ questionId, onClose, onReported }) {
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const firstRef = useRef(null);
  const doneRef = useRef(null);

  const close = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);
  useOverlayKeys(true, close);

  useEffect(() => {
    (done ? doneRef : firstRef).current?.focus();
  }, [done]);

  async function submit(e) {
    e.preventDefault();
    if (!reason || busy) return;
    setBusy(true);
    setError('');
    try {
      await api.post(`/questions/${questionId}/report`, { reason, message: note.trim() || undefined });
      rememberReported(questionId);
      setDone(true);
      onReported?.(questionId);
    } catch (err) {
      setError(
        err.response?.status === 429
          ? 'You have sent a lot of reports. Please try again later.'
          : err.response?.data?.message || 'Could not send the report. Check your connection and try again.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="report-q-title">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={close}
        className="lm-fade absolute inset-0 w-full h-full bg-night/60 backdrop-blur-[2px] cursor-default"
      />
      <div className="lm-sheet sm:animate-none relative w-full sm:max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-night sm:border border-t border-hairline-cloud dark:border-hairline-violet rounded-t-xxl sm:rounded-xxl shadow-2xl p-5 sm:p-6 text-ink-deep dark:text-white">
        <div className="flex items-start justify-between gap-3">
          <h2 id="report-q-title" className="font-display font-semibold text-heading-sm">
            {done ? 'Report sent' : 'Report this question'}
          </h2>
          <button
            type="button"
            onClick={close}
            disabled={busy}
            aria-label="Close"
            className="shrink-0 w-9 h-9 -mr-2 -mt-1.5 inline-flex items-center justify-center rounded-md text-ink/50 dark:text-white/60 hover:bg-hairline-cloud/60 dark:hover:bg-white/10 transition cursor-pointer disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        {done ? (
          <div className="text-center py-4">
            <CircleCheck size={40} className="mx-auto text-green-600 dark:text-lime" />
            <p className="mt-3 font-display font-semibold text-body-lg">Thanks, we'll take a look.</p>
            <p className="mt-1 text-caption text-ink/60 dark:text-white/60">Your report helps fix mistakes for everyone.</p>
            <button
              ref={doneRef}
              type="button"
              onClick={onClose}
              className="mt-5 w-full sm:w-auto px-6 py-2.5 rounded-md bg-primary dark:bg-lime text-white dark:text-ink-deep text-sm font-bold uppercase cursor-pointer"
            >
              Back to question
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <p className="mt-1 text-caption text-ink/60 dark:text-white/60">What's wrong with it?</p>
            <fieldset className="mt-3 space-y-2" disabled={busy}>
              <legend className="sr-only">Reason</legend>
              {REPORT_REASONS.map((r, i) => (
                <label
                  key={r.id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md border text-sm cursor-pointer transition ${
                    reason === r.id
                      ? 'border-violet bg-violet/10 dark:border-lime dark:bg-lime/10'
                      : 'border-hairline-cool dark:border-hairline-violet hover:border-violet/60 dark:hover:border-white/30'
                  }`}
                >
                  <input
                    ref={i === 0 ? firstRef : undefined}
                    type="radio"
                    name="report-reason"
                    value={r.id}
                    checked={reason === r.id}
                    onChange={() => setReason(r.id)}
                    className="accent-violet dark:accent-lime w-4 h-4 shrink-0"
                  />
                  {r.label}
                </label>
              ))}
            </fieldset>

            <label className="block mt-4">
              <span className="text-caption text-ink/70 dark:text-white/70">
                Details <span className="text-ink/40 dark:text-white/40">(optional)</span>
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value.slice(0, MAX_NOTE))}
                rows={3}
                disabled={busy}
                placeholder="e.g. The correct answer should be B because…"
                className="mt-1.5 w-full px-3 py-2 rounded-sm border border-hairline-cool dark:border-hairline-violet bg-white dark:bg-canvas-dark text-sm text-ink-deep dark:text-white placeholder:text-ink/40 dark:placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-violet/40 dark:focus:ring-lime/40"
              />
              <span className="block text-right text-[11px] text-ink/40 dark:text-white/40">
                {note.length}/{MAX_NOTE}
              </span>
            </label>

            {error && (
              <p className="mt-2 text-caption text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-500/10 rounded-md px-3 py-2" role="alert">
                {error}
              </p>
            )}

            <div className="mt-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                onClick={close}
                disabled={busy}
                className="px-4 py-2.5 rounded-md border border-hairline-cool dark:border-hairline-violet text-sm text-ink/70 dark:text-white/80 hover:bg-hairline-cloud/40 dark:hover:bg-white/5 transition cursor-pointer disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!reason || busy}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-primary dark:bg-lime text-white dark:text-ink-deep text-sm font-bold uppercase transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {busy && <Loader2 size={15} className="animate-spin" />}
                {busy ? 'Sending…' : 'Send report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
