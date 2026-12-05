import { useCallback, useEffect, useState } from 'react';
import { Check, Images, Inbox, Loader2, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/admin';
import QuestionForm, { fromDoc, toPayload } from '../../components/admin/QuestionForm';
import { REPORT_REASONS } from '../../components/ReportQuestionDialog';

const REASON_LABEL = Object.fromEntries(REPORT_REASONS.map((r) => [r.id, r.label]));
const REASON_STYLE = {
  wrong_answer: 'bg-red-50 text-red-700 border-red-200',
  wrong_question: 'bg-amber-50 text-amber-800 border-amber-200',
  typo: 'bg-sky-50 text-sky-800 border-sky-200',
  missing_or_wrong_figure: 'bg-violet/10 text-violet border-violet/30',
  other: 'bg-hairline-cloud/50 text-ink/70 border-hairline-cool',
};
const TABS = [
  { id: 'open', label: 'Open' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'all', label: 'All' },
];
const PAGE = 20;

// Lets AdminLayout refresh its "open reports" badge.
export function notifyReportsChanged() {
  window.dispatchEvent(new Event('learnium:reports-changed'));
}

function formatDate(d) {
  try {
    return new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return '';
  }
}

function ReportCard({ report, onChanged, onRemoved, setNotice, setError }) {
  const q = report.question;
  const ch = report.chapter;
  const [busy, setBusy] = useState('');
  const [confirmDismiss, setConfirmDismiss] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);

  async function setStatus(status) {
    setBusy(status);
    setError('');
    try {
      const { report: updated } = await adminApi.setReportStatus(report._id, status);
      onChanged(updated, status === 'resolved' ? 'Report marked resolved.' : 'Report reopened.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update the report.');
    } finally {
      setBusy('');
    }
  }

  async function dismiss() {
    setBusy('dismiss');
    setError('');
    try {
      await adminApi.dismissReport(report._id);
      onRemoved(report._id);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not dismiss the report.');
      setBusy('');
    }
  }

  async function saveQuestion() {
    setBusy('save');
    setError('');
    try {
      const { question } = await adminApi.updateQuestion(q._id, toPayload(q.chapter, form));
      onChanged({ ...report, question: { ...q, ...question } }, 'Question saved. Mark the report resolved when you are done.');
      setEditing(false);
    } catch (err) {
      const errs = err.response?.data?.errors;
      setError(errs?.length ? errs.join('; ') : err.response?.data?.message || 'Could not save the question.');
    } finally {
      setBusy('');
    }
  }

  const resolved = report.status === 'resolved';
  const path = [ch?.subject?.exam?.name, ch?.subject?.name, ch?.name].filter(Boolean).join(' › ');

  return (
    <li className={`rounded-xl border p-4 sm:p-5 ${resolved ? 'border-hairline-cloud bg-hairline-cloud/20' : 'border-hairline-cool bg-white'}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${REASON_STYLE[report.reason] || REASON_STYLE.other}`}>
          {REASON_LABEL[report.reason] || report.reason}
        </span>
        {resolved && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700">
            <Check size={13} /> Resolved
          </span>
        )}
        <span className="text-caption text-ink/50">
          {report.user ? (
            <>
              {report.user.name} <span className="text-ink/40">({report.user.email})</span>
            </>
          ) : (
            'Guest'
          )}
          {' · '}
          {formatDate(report.createdAt)}
        </span>
      </div>

      {report.message && (
        <blockquote className="mt-3 border-l-2 border-pink pl-3 text-body-md text-ink-deep whitespace-pre-wrap break-words">
          {report.message}
        </blockquote>
      )}

      {q ? (
        <div className="mt-3 rounded-md bg-hairline-cloud/30 p-3">
          {path && <p className="text-[11px] uppercase tracking-wide text-ink/50 mb-1">{path}</p>}
          <p className="text-body-md text-ink-deep break-words">{q.questionText}</p>
          <ul className="mt-2 grid sm:grid-cols-2 gap-1">
            {(q.options || []).map((o) => (
              <li key={o.id} className={`text-caption font-code px-2 py-1 rounded-sm ${o.id === q.correctOption ? 'bg-lime/25 text-ink-deep font-semibold' : 'text-ink/70'}`}>
                {o.id}. {o.text}
                {o.id === q.correctOption && ' ✓'}
              </li>
            ))}
          </ul>
          {q.figures?.length > 0 && (
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <Images size={14} className="text-ink/50" />
              {q.figures.map((f, i) => (
                <a key={i} href={f.url} target="_blank" rel="noreferrer noopener" title={f.caption || `Figure ${i + 1}`} className="block w-14 h-11 rounded-sm border border-hairline-cool overflow-hidden bg-white">
                  <img src={f.url} alt={f.caption || `Figure ${i + 1}`} loading="lazy" className="w-full h-full object-contain" />
                </a>
              ))}
            </div>
          )}
          {q.explanation && <p className="mt-2 text-caption text-ink/60">Explanation: {q.explanation}</p>}
        </div>
      ) : (
        <p className="mt-3 text-caption text-ink/50 italic">This question has been deleted.</p>
      )}

      {editing && form && (
        <div className="mt-3">
          <QuestionForm title="Edit question" form={form} setForm={setForm} onSave={saveQuestion} onCancel={() => setEditing(false)} saving={busy === 'save'} />
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {q && !editing && (
          <button
            type="button"
            onClick={() => {
              setForm(fromDoc(q));
              setEditing(true);
              setNotice('');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-hairline-cool text-xs font-medium text-ink/80 hover:border-violet"
          >
            <Pencil size={13} /> Edit question
          </button>
        )}
        {resolved ? (
          <button type="button" onClick={() => setStatus('open')} disabled={!!busy} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-hairline-cool text-xs font-medium text-ink/80 hover:border-violet disabled:opacity-50">
            {busy === 'open' ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />} Reopen
          </button>
        ) : (
          <button type="button" onClick={() => setStatus('resolved')} disabled={!!busy} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-white text-xs font-bold uppercase disabled:opacity-50">
            {busy === 'resolved' ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} Resolve
          </button>
        )}
        {confirmDismiss ? (
          <span className="inline-flex items-center gap-2 text-caption">
            Delete this report?
            <button type="button" onClick={dismiss} disabled={!!busy} className="px-2.5 py-1 rounded-md bg-red-600 text-white text-xs font-bold disabled:opacity-50">
              {busy === 'dismiss' ? 'Dismissing…' : 'Yes, dismiss'}
            </button>
            <button type="button" onClick={() => setConfirmDismiss(false)} className="px-2 py-1 text-xs text-ink/60 hover:underline">
              No
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirmDismiss(true)} disabled={!!busy} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50">
            <Trash2 size={13} /> Dismiss
          </button>
        )}
      </div>
    </li>
  );
}

export default function AdminReports() {
  const [status, setStatus] = useState('open');
  const [reports, setReports] = useState([]);
  const [counts, setCounts] = useState({ open: 0, resolved: 0 });
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async (st, pg) => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listReports({ status: st, page: pg, limit: PAGE });
      setReports((prev) => (pg === 1 ? res.reports : [...prev, ...res.reports]));
      setCounts(res.counts);
      setTotal(res.total);
      setPage(pg);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(status, 1);
  }, [status, load]);

  function handleChanged(updated, message) {
    setNotice(message);
    const leavesTab = status !== 'all' && updated.status !== status;
    setReports((prev) => (leavesTab ? prev.filter((r) => r._id !== updated._id) : prev.map((r) => (r._id === updated._id ? updated : r))));
    if (leavesTab) setTotal((t) => t - 1);
    const before = reports.find((r) => r._id === updated._id)?.status;
    if (before && before !== updated.status) {
      setCounts((c) => ({ ...c, [before]: c[before] - 1, [updated.status]: c[updated.status] + 1 }));
      notifyReportsChanged();
    }
  }

  function handleRemoved(id) {
    const removed = reports.find((r) => r._id === id);
    setReports((prev) => prev.filter((r) => r._id !== id));
    setTotal((t) => t - 1);
    if (removed) setCounts((c) => ({ ...c, [removed.status]: c[removed.status] - 1 }));
    setNotice('Report dismissed.');
    notifyReportsChanged();
  }

  const tabCount = { open: counts.open, resolved: counts.resolved, all: counts.open + counts.resolved };

  return (
    <div>
      <h1 className="font-display font-bold text-heading-xl text-ink-deep mb-1">Reports</h1>
      <p className="text-body-md text-ink/60 mb-5">Problems students and guests have flagged on questions.</p>

      <div className="flex gap-2 mb-4" role="tablist" aria-label="Report status">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={status === t.id}
            onClick={() => {
              setNotice('');
              setStatus(t.id);
            }}
            className={`px-3 py-1.5 rounded-md text-caption font-medium transition ${
              status === t.id ? 'bg-violet/10 text-ink-deep border border-violet' : 'text-ink/60 hover:text-ink border border-transparent'
            }`}
          >
            {t.label} <span className="text-ink/40">({tabCount[t.id]})</span>
          </button>
        ))}
      </div>

      {notice && <p className="mb-3 text-caption text-green-700 bg-lime/10 rounded-md px-3 py-2">{notice}</p>}
      {error && <p className="mb-3 text-caption text-red-600 bg-red-50 rounded-md px-3 py-2">{error}</p>}

      {loading && page === 1 && !reports.length ? (
        <p className="text-ink/60 inline-flex items-center gap-2">
          <Loader2 size={16} className="animate-spin" /> Loading reports…
        </p>
      ) : reports.length === 0 && !error ? (
        <div className="text-center py-14 rounded-xl border border-dashed border-hairline-cool">
          <Inbox size={32} className="mx-auto text-ink/30" />
          <p className="mt-2 text-body-md text-ink/60">
            {status === 'open' ? 'No open reports. Nice!' : status === 'resolved' ? 'No resolved reports yet.' : 'No reports yet.'}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {reports.map((r) => (
            <ReportCard key={r._id} report={r} onChanged={handleChanged} onRemoved={handleRemoved} setNotice={setNotice} setError={setError} />
          ))}
        </ul>
      )}

      {reports.length < total && (
        <div className="mt-4 text-center">
          <button onClick={() => load(status, page + 1)} disabled={loading} className="px-4 py-2 rounded-md border border-hairline-cool text-sm disabled:opacity-50">
            {loading ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
}
