import { useState } from 'react';
import { ArrowDown, ArrowUp, ImageOff, Plus, Trash2 } from 'lucide-react';

export const MAX_FIGURES = 6;

export const EMPTY_Q = {
  questionText: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctOption: 'A',
  explanation: '',
  difficulty: 'medium',
  year: '',
  tags: '',
  figures: [],
};

// Same rule as the backend: absolute http(s) URL or a site path like /figures/x.png.
export function isValidFigureUrl(url) {
  const u = (url || '').trim();
  if (!u) return false;
  if (u.startsWith('/') && !u.startsWith('//')) return true;
  try {
    const p = new URL(u);
    return p.protocol === 'http:' || p.protocol === 'https:';
  } catch {
    return false;
  }
}

export function toPayload(chapterId, f) {
  const options = [
    { id: 'A', text: f.optionA },
    { id: 'B', text: f.optionB },
    { id: 'C', text: f.optionC },
    ...(f.optionD ? [{ id: 'D', text: f.optionD }] : []),
  ].filter((o) => o.text.trim());
  return {
    chapterId,
    questionText: f.questionText.trim(),
    options,
    correctOption: f.correctOption,
    explanation: f.explanation,
    difficulty: f.difficulty,
    year: f.year ? Number(f.year) : undefined,
    tags: f.tags ? f.tags.split(';').map((t) => t.trim()).filter(Boolean) : [],
    figures: (f.figures || [])
      .filter((fig) => fig.url.trim())
      .map((fig) => ({ url: fig.url.trim(), caption: fig.caption.trim(), alt: (fig.alt || '').trim() || fig.caption.trim() })),
  };
}

export function fromDoc(q) {
  const byId = Object.fromEntries((q.options || []).map((o) => [o.id, o.text]));
  return {
    questionText: q.questionText || '',
    optionA: byId.A || '',
    optionB: byId.B || '',
    optionC: byId.C || '',
    optionD: byId.D || '',
    correctOption: q.correctOption || 'A',
    explanation: q.explanation || '',
    difficulty: q.difficulty || 'medium',
    year: q.year || '',
    tags: (q.tags || []).join(';'),
    figures: (q.figures || []).map((f) => ({ url: f.url || '', caption: f.caption || '', alt: f.alt || '' })),
  };
}

function FigurePreview({ url }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const valid = isValidFigureUrl(url);
  if (!url.trim()) {
    return <div className="w-full h-full grid place-items-center text-[11px] text-ink/40 text-center px-1">Paste a URL</div>;
  }
  if (!valid || failedUrl === url) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-[11px] text-red-500 text-center px-1">
        <ImageOff size={16} />
        {valid ? "Can't load" : 'Invalid URL'}
      </div>
    );
  }
  return <img src={url} alt="" onError={() => setFailedUrl(url)} className="w-full h-full object-contain bg-white" />;
}

function FiguresEditor({ figures, onChange }) {
  const update = (i, patch) => onChange(figures.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const remove = (i) => onChange(figures.filter((_, j) => j !== i));
  const move = (i, d) => {
    const next = [...figures];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  return (
    <div className="mb-3 rounded-md border border-hairline-cloud p-3">
      <div className="flex items-center justify-between gap-2 mb-2">
        <p className="text-caption font-medium text-ink/70">
          Figures <span className="text-ink/40">(optional, up to {MAX_FIGURES}; shown between the question and the options)</span>
        </p>
        <button
          type="button"
          onClick={() => onChange([...figures, { url: '', caption: '' }])}
          disabled={figures.length >= MAX_FIGURES}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-hairline-cool text-xs font-medium text-ink/70 hover:border-violet disabled:opacity-40"
        >
          <Plus size={13} /> Add figure
        </button>
      </div>
      {figures.length === 0 && <p className="text-caption text-ink/40">No figures. Paste an image link (https://…) to add one.</p>}
      <div className="space-y-2">
        {figures.map((fig, i) => (
          <div key={i} className="flex gap-3 items-start">
            <div className="shrink-0 w-20 h-16 rounded-sm border border-hairline-cool overflow-hidden bg-hairline-cloud/30">
              <FigurePreview url={fig.url} />
            </div>
            <div className="flex-1 min-w-0 grid gap-1.5">
              <input
                value={fig.url}
                onChange={(e) => update(i, { url: e.target.value })}
                placeholder={`Figure ${i + 1} image URL (https://…)`}
                aria-label={`Figure ${i + 1} image URL`}
                className={`px-3 py-1.5 rounded-sm border text-sm font-code ${
                  fig.url.trim() && !isValidFigureUrl(fig.url) ? 'border-red-400' : 'border-hairline-cool'
                }`}
              />
              <input
                value={fig.caption}
                onChange={(e) => update(i, { caption: e.target.value, alt: fig.alt === fig.caption ? e.target.value : fig.alt })}
                placeholder="Caption (optional), e.g. Ray diagram for a convex lens"
                aria-label={`Figure ${i + 1} caption`}
                maxLength={300}
                className="px-3 py-1.5 rounded-sm border border-hairline-cool text-sm"
              />
            </div>
            <div className="shrink-0 flex flex-col gap-0.5">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="Move up" aria-label={`Move figure ${i + 1} up`} className="p-1 text-ink/50 hover:text-violet disabled:opacity-25">
                <ArrowUp size={14} />
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === figures.length - 1} title="Move down" aria-label={`Move figure ${i + 1} down`} className="p-1 text-ink/50 hover:text-violet disabled:opacity-25">
                <ArrowDown size={14} />
              </button>
              <button type="button" onClick={() => remove(i)} title="Remove figure" aria-label={`Remove figure ${i + 1}`} className="p-1 text-red-500/70 hover:text-red-600">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Question editor used on Admin → Content and Admin → Reports.
export default function QuestionForm({ title, form, setForm, onSave, onCancel, saving = false }) {
  const badFigure = (form.figures || []).some((f) => f.url.trim() && !isValidFigureUrl(f.url));
  return (
    <div className="rounded-xxl border border-violet p-5 mb-4 bg-white">
      <h3 className="font-medium text-ink-deep mb-3">{title}</h3>
      <textarea value={form.questionText} onChange={(e) => setForm({ ...form, questionText: e.target.value })} placeholder="Question text" rows={2} className="w-full px-3 py-2 rounded-sm border border-hairline-cool mb-2" />
      <FiguresEditor figures={form.figures || []} onChange={(figures) => setForm({ ...form, figures })} />
      <div className="grid md:grid-cols-2 gap-2 mb-2">
        {['optionA', 'optionB', 'optionC', 'optionD'].map((k) => (
          <input key={k} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} placeholder={k} className="px-3 py-2 rounded-sm border border-hairline-cool font-code text-sm" />
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mb-3">
        <select value={form.correctOption} onChange={(e) => setForm({ ...form, correctOption: e.target.value })} className="px-3 py-2 rounded-sm border border-hairline-cool text-sm">
          {['A', 'B', 'C', 'D'].map((o) => <option key={o} value={o}>Correct: {o}</option>)}
        </select>
        <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="px-3 py-2 rounded-sm border border-hairline-cool text-sm">
          <option value="easy">easy</option>
          <option value="medium">medium</option>
          <option value="hard">hard</option>
        </select>
        <input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="Year" className="px-3 py-2 rounded-sm border border-hairline-cool text-sm w-24" />
        <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="tags; separated" className="flex-1 px-3 py-2 rounded-sm border border-hairline-cool text-sm" />
      </div>
      <textarea value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} placeholder="Explanation" rows={2} className="w-full px-3 py-2 rounded-sm border border-hairline-cool mb-3" />
      {badFigure && <p className="mb-2 text-caption text-red-600">Fix the figure URLs marked in red before saving.</p>}
      <div className="flex gap-2">
        <button onClick={onSave} disabled={saving || badFigure} className="px-4 py-2 rounded-md bg-primary text-white text-sm font-bold uppercase disabled:opacity-50">
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button onClick={onCancel} className="px-4 py-2 rounded-md border border-hairline-cool text-sm">Cancel</button>
      </div>
    </div>
  );
}
