const { Exam, Subject, Chapter, Question } = require('../models');

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function upsertExam(name, slug) {
  const finalSlug = slug || slugify(name);
  return Exam.findOneAndUpdate(
    { slug: finalSlug },
    { name, slug: finalSlug },
    { upsert: true, returnDocument: 'after' }
  );
}

async function upsertSubject(examId, name, slug) {
  const finalSlug = slug || slugify(name);
  return Subject.findOneAndUpdate(
    { exam: examId, slug: finalSlug },
    { exam: examId, name, slug: finalSlug },
    { upsert: true, returnDocument: 'after' }
  );
}

async function upsertChapter(subjectId, name, slug, orderIndex = 0) {
  const finalSlug = slug || slugify(name);
  return Chapter.findOneAndUpdate(
    { subject: subjectId, slug: finalSlug },
    { subject: subjectId, name, slug: finalSlug, orderIndex: orderIndex ?? 0 },
    { upsert: true, returnDocument: 'after' }
  );
}

const DIFFICULTIES = ['easy', 'medium', 'hard'];

function validateQuestionInput(q) {
  // Shared strict schema covers API, bulk JSON, CSV and seed callers.
  const result = require('../middleware/requestSchemas').question.safeParse(q);
  return result.success ? [] : result.error.issues.map((issue) => `${issue.path.join('.') || 'question'}: ${issue.message}`);
}

function normalizeQuestionInput(q, chapterId) {
  return {
    chapter: chapterId,
    questionText: String(q.questionText).trim(),
    questionType: 'mcq',
    options: q.options.map((o) => ({ id: String(o.id).trim(), text: String(o.text).trim() })),
    correctOption: String(q.correctOption).trim(),
    explanation: q.explanation ? String(q.explanation) : '',
    difficulty: q.difficulty || 'medium',
    year: q.year ?? undefined,
    tags: Array.isArray(q.tags) ? q.tags.map((t) => String(t).trim()).filter(Boolean) : [],
  };
}

module.exports = {
  slugify,
  upsertExam,
  upsertSubject,
  upsertChapter,
  validateQuestionInput,
  normalizeQuestionInput,
  DIFFICULTIES,
};
