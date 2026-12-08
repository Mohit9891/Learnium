import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Pencil } from 'lucide-react';
import { adminApi } from '../../api/admin';
import QuestionForm, { EMPTY_Q, fromDoc, toPayload } from '../../components/admin/QuestionForm';

export default function AdminContent() {
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [examId, setExamId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [questions, setQuestions] = useState([]);
  const [qTotal, setQTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null); // question _id or 'new'
  const [form, setForm] = useState(EMPTY_Q);
  const [newName, setNewName] = useState({ exam: '', subject: '', chapter: '' });
  const [renaming, setRenaming] = useState(null); // 'exam' | 'subject' | null
  const [renameValue, setRenameValue] = useState('');
  const [renamingBusy, setRenamingBusy] = useState(false);

  useEffect(() => {
    api.get('/exams').then((r) => {
      setExams(r.data.exams || []);
      if (r.data.exams?.length) setExamId(r.data.exams[0]._id);
    }).catch(() => setError('Could not load exams.'));
  }, []);

  useEffect(() => {
    if (!examId) {
      setSubjects([]);
      setSubjectId('');
      return;
    }
    api.get(`/exams/${examId}/subjects`).then((r) => {
      setSubjects(r.data.subjects || []);
      setSubjectId(r.data.subjects?.[0]?._id || '');
    }).catch(() => {});
  }, [examId, exams.length]);

  useEffect(() => {
    if (!subjectId) {
      setChapters([]);
      setChapterId('');
      return;
    }
    api.get(`/subjects/${subjectId}/chapters`).then((r) => {
      setChapters(r.data.chapters || []);
      setChapterId(r.data.chapters?.[0]?._id || '');
    }).catch(() => {});
  }, [subjectId]);

  async function loadQuestions() {
    if (!chapterId) return;
    try {
      const res = await adminApi.listQuestions({ chapterId, limit: 50, search: search || undefined });
      setQuestions(res.questions);
      setQTotal(res.total);
    } catch {
      setError('Could not load questions.');
    }
  }

  useEffect(() => {
    if (!chapterId) {
      setQuestions([]);
      setQTotal(0);
      return;
    }
    loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId]);

  function startNew() {
    setEditing('new');
    setForm(EMPTY_Q);
  }

  function startEdit(q) {
    setEditing(q._id);
    setForm(fromDoc(q));
  }

  async function saveQuestion() {
    setError('');
    setNotice('');
    try {
      const payload = toPayload(chapterId, form);
      if (editing === 'new') await adminApi.createQuestion(payload);
      else await adminApi.updateQuestion(editing, payload);
      setEditing(null);
      setNotice('Question saved.');
      loadQuestions();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save question.');
    }
  }

  async function removeQuestion(id) {
    if (!window.confirm('Delete this question?')) return;
    await adminApi.deleteQuestion(id);
    setQuestions((prev) => prev.filter((q) => q._id !== id));
  }

  async function createLevel(kind) {
    setError('');
    try {
      if (kind === 'exam' && newName.exam.trim()) {
        const { exam } = await adminApi.createExam({ name: newName.exam.trim() });
        setExams((p) => [...p, exam]);
        setExamId(exam._id);
      }
      if (kind === 'subject' && newName.subject.trim() && examId) {
        const { subject } = await adminApi.createSubject({ examId, name: newName.subject.trim() });
        setSubjects((p) => [...p, subject]);
        setSubjectId(subject._id);
      }
      if (kind === 'chapter' && newName.chapter.trim() && subjectId) {
        const { chapter } = await adminApi.createChapter({ subjectId, name: newName.chapter.trim() });
        setChapters((p) => [...p, chapter]);
        setChapterId(chapter._id);
      }
      setNewName({ exam: '', subject: '', chapter: '' });
      setNotice('Created.');
    } catch (err) {
      setError(err.response?.data?.message || 'Create failed.');
    }
  }

  function startRename(kind) {
    const current =
      kind === 'exam'
        ? exams.find((e) => e._id === examId)?.name || ''
        : subjects.find((s) => s._id === subjectId)?.name || '';
    setRenameValue(current);
    setRenaming(kind);
    setError('');
    setNotice('');
  }

  async function saveRename() {
    if (!renameValue.trim() || renamingBusy) return;
    setRenamingBusy(true);
    setError('');
    try {
      if (renaming === 'exam') {
        const { exam } = await adminApi.updateExam(examId, { name: renameValue.trim() });
        setExams((prev) => prev.map((e) => (e._id === exam._id ? exam : e)));
      } else if (renaming === 'subject') {
        const { subject } = await adminApi.updateSubject(subjectId, { name: renameValue.trim() });
        setSubjects((prev) => prev.map((s) => (s._id === subject._id ? subject : s)));
      }
      setRenaming(null);
      setNotice('Renamed.');
    } catch (err) {
      setError(err.response?.data?.message || 'Rename failed.');
    } finally {
      setRenamingBusy(false);
    }
  }

  return (
    <div>
      <h1 className="font-display font-bold text-heading-xl text-ink-deep mb-6">Content</h1>
      {notice && <p className="mb-3 text-caption text-green-700 bg-lime/10 rounded-md px-3 py-2">{notice}</p>}
      {error && <p className="mb-3 text-caption text-red-600 bg-red-50 rounded-md px-3 py-2">{error}</p>}

      <div className="grid md:grid-cols-3 gap-3 mb-6">
        <label className="block">
          <span className="flex items-center gap-1.5 text-caption font-medium text-ink/60">
            Exam
            {exams.length > 0 && renaming !== 'exam' && (
              <button
                onClick={startRename.bind(null, 'exam')}
                title="Rename exam"
                className="text-ink/40 hover:text-violet transition"
              >
                <Pencil size={13} />
              </button>
            )}
          </span>
          {renaming === 'exam' ? (
            <div className="flex gap-2 mt-2">
              <input
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveRename();
                  if (e.key === 'Escape') setRenaming(null);
                }}
                autoFocus
                className="flex-1 px-3 py-1.5 rounded-sm border border-violet text-sm focus:outline-none focus:ring-2 focus:ring-ring-focus"
              />
              <button
                onClick={saveRename}
                disabled={renamingBusy}
                className="px-3 py-1.5 rounded-md bg-primary text-white text-xs font-bold uppercase disabled:opacity-50"
              >
                Save
              </button>
              <button
                onClick={() => setRenaming(null)}
                className="px-3 py-1.5 rounded-md border border-hairline-cool text-xs text-ink/60"
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <select value={examId} onChange={(e) => setExamId(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-sm border border-hairline-cool">
                {exams.map((e) => <option key={e._id} value={e._id}>{e.name}</option>)}
              </select>
              <div className="flex gap-2 mt-2">
                <input value={newName.exam} onChange={(e) => setNewName({ ...newName, exam: e.target.value })} placeholder="New exam" className="flex-1 px-3 py-1.5 rounded-sm border border-hairline-cool text-sm" />
                <button onClick={() => createLevel('exam')} className="px-3 py-1.5 rounded-md bg-primary text-white text-xs font-bold uppercase">Add</button>
              </div>
            </>
          )}
        </label>
        <label className="block">
          <span className="flex items-center gap-1.5 text-caption font-medium text-ink/60">
            Subject
            {subjects.length > 0 && renaming !== 'subject' && (
              <button
                onClick={startRename.bind(null, 'subject')}
                title="Rename subject"
                className="text-ink/40 hover:text-violet transition"
              >
                <Pencil size={13} />
              </button>
            )}
          </span>
          {renaming === 'subject' ? (
            <div className="flex gap-2 mt-2">
              <input
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveRename();
                  if (e.key === 'Escape') setRenaming(null);
                }}
                autoFocus
                className="flex-1 px-3 py-1.5 rounded-sm border border-violet text-sm focus:outline-none focus:ring-2 focus:ring-ring-focus"
              />
              <button
                onClick={saveRename}
                disabled={renamingBusy}
                className="px-3 py-1.5 rounded-md bg-primary text-white text-xs font-bold uppercase disabled:opacity-50"
              >
                Save
              </button>
              <button
                onClick={() => setRenaming(null)}
                className="px-3 py-1.5 rounded-md border border-hairline-cool text-xs text-ink/60"
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-sm border border-hairline-cool">
                {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
              <div className="flex gap-2 mt-2">
                <input value={newName.subject} onChange={(e) => setNewName({ ...newName, subject: e.target.value })} placeholder="New subject" className="flex-1 px-3 py-1.5 rounded-sm border border-hairline-cool text-sm" />
                <button onClick={() => createLevel('subject')} className="px-3 py-1.5 rounded-md bg-primary text-white text-xs font-bold uppercase">Add</button>
              </div>
            </>
          )}
        </label>
        <label className="block">
          <span className="text-caption font-medium text-ink/60">Chapter</span>
          <select value={chapterId} onChange={(e) => setChapterId(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-sm border border-hairline-cool">
            {chapters.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <div className="flex gap-2 mt-2">
            <input value={newName.chapter} onChange={(e) => setNewName({ ...newName, chapter: e.target.value })} placeholder="New chapter" className="flex-1 px-3 py-1.5 rounded-sm border border-hairline-cool text-sm" />
            <button onClick={() => createLevel('chapter')} className="px-3 py-1.5 rounded-md bg-primary text-white text-xs font-bold uppercase">Add</button>
          </div>
        </label>
      </div>

      <div className="flex flex-wrap gap-3 mb-4 items-center">
        <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadQuestions()} placeholder="Search questions" className="px-4 py-2 rounded-sm border border-hairline-cool" />
        <button onClick={loadQuestions} className="px-4 py-2 rounded-md border border-hairline-cool text-sm">Search</button>
        <span className="text-caption text-ink/60">{qTotal} questions</span>
        <button onClick={startNew} className="ml-auto px-4 py-2 rounded-md bg-primary text-white text-sm font-bold uppercase">+ New question</button>
      </div>

      {editing && (
        <QuestionForm
          title={editing === 'new' ? 'New question' : 'Edit question'}
          form={form}
          setForm={setForm}
          onSave={saveQuestion}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="space-y-2">
        {questions.map((q) => (
          <div key={q._id} className="rounded-md border border-hairline-cloud p-4">
            <p className="text-body-md text-ink-deep mb-1">{q.questionText}</p>
            <p className="text-caption text-ink/50 mb-2">Correct: {q.correctOption} · {q.difficulty}{q.figures?.length ? ` · ${q.figures.length} figure${q.figures.length === 1 ? '' : 's'}` : ''} · {(q.tags || []).join(', ')}</p>
            <div className="flex gap-3">
              <button onClick={() => startEdit(q)} className="text-caption font-medium text-violet hover:underline">Edit</button>
              <button onClick={() => removeQuestion(q._id)} className="text-caption font-medium text-pink hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
