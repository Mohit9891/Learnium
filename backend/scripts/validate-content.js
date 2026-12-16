/**
 * Validates Learnium's file-based question banks without connecting to MongoDB.
 *
 * Usage: npm run validate:content
 *
 * The runtime loader accepts missing or blank slugs and derives them from names,
 * so this validator checks those effective slugs. It also protects the loader's
 * replace-per-chapter behavior by rejecting multiple files for one chapter.
 */
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'src', 'seed', 'data');
const DIFFICULTIES = new Set(['easy', 'medium', 'hard']);
const OPTION_IDS = ['A', 'B', 'C', 'D'];

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function normalizedText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// Option text can contain physics/maths variables where case is meaningful
// (for example, D = screen distance and d = slit separation). Preserve case
// when detecting duplicate choices while still ignoring whitespace-only edits.
function normalizedOptionText(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim();
}

function findJsonFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return findJsonFiles(fullPath);
    return entry.isFile() && entry.name.endsWith('.json') ? [fullPath] : [];
  });
}

function makeReporter() {
  const errors = [];
  const warnings = [];
  return {
    error(file, message) {
      errors.push({ file, message });
    },
    warning(file, message) {
      warnings.push({ file, message });
    },
    errors,
    warnings,
  };
}

function validateQuestion(question, index, file, report, chapterQuestionKeys) {
  const label = `question ${index + 1}`;
  if (!question || typeof question !== 'object') {
    report.error(file, `${label}: must be an object`);
    return;
  }

  if (!normalizedText(question.questionText)) {
    report.error(file, `${label}: questionText is required`);
  } else {
    const key = normalizedText(question.questionText);
    if (chapterQuestionKeys.has(key)) {
      report.error(file, `${label}: duplicate questionText in this chapter`);
    }
    chapterQuestionKeys.add(key);
  }

  if (question.questionType && question.questionType !== 'mcq') {
    report.error(file, `${label}: only questionType "mcq" is supported`);
  }

  if (!Array.isArray(question.options) || question.options.length !== 4) {
    report.error(file, `${label}: exactly four options are required`);
  } else {
    const ids = question.options.map((option) => option && option.id);
    const texts = question.options.map((option) => normalizedOptionText(option && option.text));
    if (ids.join(',') !== OPTION_IDS.join(',')) {
      report.error(file, `${label}: options must use IDs A, B, C, D in that order`);
    }
    if (texts.some((text) => !text) || new Set(texts).size !== texts.length) {
      report.error(file, `${label}: option text must be present and distinct`);
    }
    if (!ids.includes(question.correctOption)) {
      report.error(file, `${label}: correctOption must match an option ID`);
    }
  }

  if (!normalizedText(question.explanation)) {
    report.error(file, `${label}: explanation is required`);
  }
  if (!DIFFICULTIES.has(question.difficulty)) {
    report.error(file, `${label}: difficulty must be easy, medium, or hard`);
  }
  if (!Array.isArray(question.tags) || question.tags.length === 0 || question.tags.some((tag) => !normalizedText(tag))) {
    report.error(file, `${label}: at least one non-empty tag is required`);
  }
  if (question.year !== undefined && (!Number.isInteger(question.year) || question.year < 1900 || question.year > new Date().getFullYear())) {
    report.error(file, `${label}: year must be a valid integer between 1900 and the current year`);
  }
}

function validateFile(fullPath, report, chapterFiles, allQuestions, summary) {
  const file = path.relative(DATA_DIR, fullPath).replace(/\\/g, '/');
  let data;
  try {
    data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (error) {
    report.error(file, `invalid JSON: ${error.message}`);
    return;
  }

  const { exam, subject, chapter, questions } = data || {};
  if (!exam || !subject || !chapter || !Array.isArray(questions)) {
    report.error(file, 'must contain exam, subject, chapter, and a questions array');
    return;
  }
  for (const [label, value] of [['exam', exam], ['subject', subject], ['chapter', chapter]]) {
    if (!normalizedText(value.name)) report.error(file, `${label}.name is required`);
    if (value.slug !== undefined && value.slug !== '' && slugify(value.slug) !== value.slug) {
      report.error(file, `${label}.slug must be lowercase kebab-case when provided`);
    }
  }
  if (!Number.isInteger(chapter.orderIndex) || chapter.orderIndex < 0) {
    report.error(file, 'chapter.orderIndex must be a non-negative integer');
  }
  if (questions.length === 0) report.error(file, 'questions must not be empty');

  const chapterKey = [slugify(exam.slug || exam.name), slugify(subject.slug || subject.name), slugify(chapter.slug || chapter.name)].join('/');
  if (chapterFiles.has(chapterKey)) {
    report.error(file, `duplicates chapter ${chapterKey}; already defined by ${chapterFiles.get(chapterKey)}`);
  } else {
    chapterFiles.set(chapterKey, file);
  }

  const chapterQuestionKeys = new Set();
  const difficultyCounts = { easy: 0, medium: 0, hard: 0 };
  questions.forEach((question, index) => {
    validateQuestion(question, index, file, report, chapterQuestionKeys);
    if (DIFFICULTIES.has(question && question.difficulty)) difficultyCounts[question.difficulty] += 1;
    const key = normalizedText(question && question.questionText);
    if (key) {
      if (allQuestions.has(key) && allQuestions.get(key).chapterKey !== chapterKey) {
        report.warning(file, `question ${index + 1}: same questionText also appears in ${allQuestions.get(key).file}`);
      } else {
        allQuestions.set(key, { file, chapterKey });
      }
    }
  });
  summary.push({ file, chapterKey, count: questions.length, difficultyCounts });
}

function main() {
  const report = makeReporter();
  const files = findJsonFiles(DATA_DIR);
  const chapterFiles = new Map();
  const allQuestions = new Map();
  const summary = [];

  if (files.length === 0) {
    console.error('No content JSON files found.');
    process.exitCode = 1;
    return;
  }

  files.forEach((file) => validateFile(file, report, chapterFiles, allQuestions, summary));
  const questionCount = summary.reduce((total, item) => total + item.count, 0);
  const difficultyCounts = summary.reduce(
    (total, item) => ({
      easy: total.easy + item.difficultyCounts.easy,
      medium: total.medium + item.difficultyCounts.medium,
      hard: total.hard + item.difficultyCounts.hard,
    }),
    { easy: 0, medium: 0, hard: 0 }
  );

  console.log(`Validated ${files.length} file(s), ${summary.length} chapter(s), ${questionCount} question(s).`);
  console.log(`Difficulty: ${difficultyCounts.easy} easy, ${difficultyCounts.medium} medium, ${difficultyCounts.hard} hard.`);
  for (const warning of report.warnings) console.warn(`WARN  ${warning.file}: ${warning.message}`);
  for (const error of report.errors) console.error(`ERROR ${error.file}: ${error.message}`);
  console.log(`Result: ${report.errors.length} error(s), ${report.warnings.length} warning(s).`);
  if (report.errors.length > 0) process.exitCode = 1;
}

main();
