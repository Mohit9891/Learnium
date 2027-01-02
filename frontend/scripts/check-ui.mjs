// Real React screens with isolated sample API responses. Never writes to a database.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { mkdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const catalog = JSON.parse(await readFile(new URL('../dist/catalog-summary.json', import.meta.url), 'utf8'));
const capture = process.argv.includes('--screenshots');
const server = await createServer({ root, server: { host: '127.0.0.1', port: 4175, strictPort: true } });
await server.listen();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
const question = {
  _id: '000000000000000000000001', difficulty: 'easy', chapter: { name: 'Electricity' },
  questionText: 'A resistor has a resistance of 4 Ω. If the current through it is 2 A, what is the potential difference across it?',
  options: ['2 V', '6 V', '8 V', '12 V'].map((text, i) => ({ id: 'ABCD'[i], text })),
  correctOption: 'C', explanation: 'By Ohm’s law, V = IR. So V = 2 × 4 = 8 V.',
};
let signedIn = false;
const mistake = { _id: '000000000000000000000002', question, reviewStatus: 'unreviewed', notes: '', lastWrongAt: new Date().toISOString() };
const summary = { totalAttempts: 2, questionsSolved: 1, accuracy: 50, streak: 1 };
await page.route('**/*', async (route) => {
  const url = new URL(route.request().url());
  if (url.pathname.startsWith('/api/')) {
    let body = {};
    let status = 200;
    const path = url.pathname.slice(4);
    if (path === '/auth/me') { status = 200; body = signedIn ? { user: { id: 'sample-student', name: 'Sample Student', role: 'student' } } : { user: null }; }
    else if (path === '/catalog/summary') body = catalog;
    else if (path === '/exams') body = { exams: [] };
    else if (path === '/dashboard/summary') body = summary;
    else if (path === '/progress/overview') body = { chapters: {} };
    else if (path === '/mistakes') body = { mistakes: [mistake] };
    else if (path.endsWith('/questions')) body = { questions: [question] };
    else if (path.endsWith('/attempt')) body = { isCorrect: true, correctOption: 'C', explanation: question.explanation };
    else if (path.startsWith('/mistakes/')) body = { mistake: { ...mistake, ...route.request().postDataJSON() } };
    else return route.abort();
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  }
  // Keep all testing isolated. Fonts may fall back to locally available fonts.
  if (url.hostname !== '127.0.0.1') return route.abort();
  return route.continue();
});
try {
  await page.goto('http://127.0.0.1:4175/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  const quiz = page.getByRole('region', { name: 'Try a question', exact: true });
  await quiz.getByRole('button', { name: '1.5 V', exact: true }).click();
  await quiz.getByText('Not quite.', { exact: true }).waitFor();
  const notebook = page.getByRole('article', { name: 'Mistake notebook', exact: true });
  await notebook.getByRole('button', { name: 'Hidden words, press to show' }).click();
  await notebook.getByRole('button', { name: 'Got it, cross it off' }).click();
  await notebook.getByText('No missed answers here. Try the quiz above.').waitFor();
  for (const answer of ['Interference of reflected light', 'Higher pressure raises water’s boiling point', 'Inertia of rest', 'Forward biased']) {
    await quiz.getByRole('button', { name: /^Next card/ }).click();
    await quiz.getByRole('button', { name: answer, exact: true }).click();
    await quiz.getByText('Correct.', { exact: true }).waitFor();
  }
  await quiz.getByRole('button', { name: /^See score/ }).click();
  await quiz.getByRole('heading', { name: 'You got 4 of 5' }).waitFor();
  await quiz.getByRole('button', { name: 'Start again' }).click();
  await quiz.focus();
  await page.keyboard.press('c');
  await quiz.getByText('Correct.', { exact: true }).waitFor();
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Overflow at ${width}px`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.getByRole('complementary', { name: 'Sidebar' }).count(), 0);
  await page.getByRole('button', { name: 'JEE', exact: true }).click();
  await page.getByRole('link', { name: 'Open JEE', exact: true }).waitFor();
  await page.getByRole('link', { name: 'Sign in', exact: true }).first().click();
  await page.getByRole('heading', { name: 'Welcome back' }).waitFor();
  assert.equal(await page.getByRole('complementary', { name: 'Sidebar' }).count(), 0);
  await page.goto('http://127.0.0.1:4175/exams/jee');
  await page.getByRole('heading', { level: 1, name: 'JEE practice questions' }).waitFor();
  assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex, follow');
  await page.getByRole('link', { name: 'JEE Physics', exact: true }).click();
  await page.getByText('Content coming soon.', { exact: false }).waitFor();
  assert.equal(await page.locator('a[href$="/practice"]').count(), 0);

  signedIn = true;
  await page.setViewportSize({ width: 1000, height: 900 });
  await page.goto('http://127.0.0.1:4175/chapters/000000000000000000000003/solve');
  await page.getByRole('button', { name: /^C\.\s*8 V$/ }).click();
  await page.getByRole('button', { name: 'Submit Answer', exact: true }).click();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByText('Questions answered correctly', { exact: true }).waitFor();
  if (capture) {
    await mkdir(new URL('../public/images/', import.meta.url), { recursive: true });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.locator('[data-theme-scope]').screenshot({ path: fileURLToPath(new URL('../public/images/practice-result.png', import.meta.url)) });
  }
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto('http://127.0.0.1:4175/mistakes');
  await page.getByRole('button', { name: /A resistor has a resistance/ }).click();
  await page.getByRole('button', { name: /^C\.\s*8 V$/ }).click();
  await page.getByText('Correct this time!', { exact: true }).waitFor();
  if (capture) await page.locator('div.max-w-3xl').screenshot({ path: fileURLToPath(new URL('../public/images/mistake-review.png', import.meta.url)) });
  assert.deepEqual(errors, [], 'No uncaught browser errors');
  console.log('Passed: five-card demo, notebook review, restart and keyboard input, four viewport sizes, public navigation, JEE noindex, sample quiz completion, mistake retry.');
  if (capture) console.log('Captured actual product screens using local sample data, not production student records.');
} finally { await browser.close(); await server.close(); }
