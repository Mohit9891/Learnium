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
const MAX_FIGURES = 6;

// Figure URLs must be absolute http(s) links (or site-relative paths like
// /figures/x.png). Anything else (javascript:, data:, etc.) is rejected.
function isValidFigureUrl(url) {
  if (typeof url !== 'string') return false;
  const u = url.trim();
  if (!u || u.length > 2000) return false;
  if (u.startsWith('/') && !u.startsWith('//')) return true;
  try {
    const parsed = new URL(u);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validateFigures(figures) {
  if (figures === undefined || figures === null) return [];
  if (!Array.isArray(figures)) return ['figures must be an array'];
  if (figures.length > MAX_FIGURES) return [`at most ${MAX_FIGURES} figures per question`];
  const errors = [];
  figures.forEach((f, i) => {
    if (!f || typeof f !== 'object') errors.push(`figure ${i + 1} must be an object with a url`);
    else if (!isValidFigureUrl(f.url)) errors.push(`figure ${i + 1} needs a valid http(s) image url`);
    else if ((f.caption && String(f.caption).length > 300) || (f.alt && String(f.alt).length > 300)) {
      errors.push(`figure ${i + 1} caption/alt must be under 300 characters`);
    }
  });
  return errors;
}

function normalizeFigures(figures) {
  if (!Array.isArray(figures)) return [];
  return figures.map((f) => ({
    url: String(f.url).trim(),
    caption: f.caption ? String(f.caption).trim() : '',
    alt: f.alt ? String(f.alt).trim() : '',
  }));
}

function validateQuestionInput(q) {
  const errors = [];
  if (!q || typeof q !== 'object') return ['Question must be an object'];
  if (!q.questionText || typeof q.questionText !== 'string' || !q.questionText.trim()) {
    errors.push('questionText is required');
  }
  if (!Array.isArray(q.options) || q.options.length < 2) {
    errors.push('options must be an array with at least 2 items');
  } else {
    const ids = new Set();
    for (const opt of q.options) {
      if (!opt || typeof opt.id !== 'string' || typeof opt.text !== 'string' || !opt.id.trim() || !opt.text.trim()) {
        errors.push('each option needs {id, text}');
        break;
      }
      ids.add(opt.id.trim());
    }
    if (q.correctOption && !ids.has(String(q.correctOption).trim())) {
      errors.push('correctOption must match one of the option ids');
    }
  }
  if (!q.correctOption || typeof q.correctOption !== 'string') {
    errors.push('correctOption is required');
  }
  if (q.difficulty !== undefined && !DIFFICULTIES.includes(q.difficulty)) {
    errors.push('difficulty must be easy|medium|hard');
  }
  if (q.year !== undefined && q.year !== null && (typeof q.year !== 'number' || q.year < 1900 || q.year > 2100)) {
    errors.push('year must be a valid year');
  }
  if (q.tags !== undefined && !Array.isArray(q.tags)) {
    errors.push('tags must be an array of strings');
  }
  errors.push(...validateFigures(q.figures));
  return errors;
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
    figures: normalizeFigures(q.figures),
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
  MAX_FIGURES,
  validateFigures,
};
