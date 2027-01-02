import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildSeoCatalog } from '../src/content/seoCatalog.js';
import { routeRequest } from './seo-routing.mjs';
import { collectCatalog, validateCatalog } from './catalog.mjs';

const map = JSON.parse(await readFile(new URL('../src/content/keyword-map.json', import.meta.url)));
function fixture() {
  let id = 0;
  const next = () => (++id).toString(16).padStart(24, '0');
  const exams = [];
  for (const row of map.chapters) {
    const slug = row.className.toLowerCase().replaceAll(' ', '-');
    let exam = exams.find((e) => e.slug === slug);
    if (!exam) exams.push(exam = { id: next(), slug, name: row.className, subjects: [] });
    let subject = exam.subjects.find((s) => s.name === row.subject);
    if (!subject) exam.subjects.push(subject = { id: next(), slug: row.subject.toLowerCase(), name: row.subject, chapters: [] });
    if (row.chapter !== '(no chapters)') subject.chapters.push({ id: next(), name: row.chapter, slug: row.chapter.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), questionCount: row.expectedCount });
  }
  for (const e of exams) {
    for (const s of e.subjects) s.questionCount = s.chapters.reduce((sum, c) => sum + c.questionCount, 0);
    e.questionCount = e.subjects.reduce((sum, s) => sum + s.questionCount, 0);
  }
  return { exams };
}

test('imports all decisions; approved totals exclude duplicate and thin content', () => {
  const result = buildSeoCatalog(fixture(), map);
  assert.equal(Object.values(result.pages).filter((p) => p.kind === 'chapter' && !p.noindex).length, 42);
  assert.equal(result.pages['/exams/class-10'].questionCount, 1150);
  assert.equal(result.pages['/exams/class-11/physics'].questionCount, 60);
  assert.equal(result.pages['/exams/class-12/physics'].questionCount, 280);
  assert.equal(result.pages['/exams/cuet'].noindex, true);
  assert.ok(result.removed.includes('/exams/class-12/physics/laws-of-motion'));
  assert.ok(!result.pages['/exams/class-12/physics/laws-of-motion']);
  assert.ok(Object.values(result.pages).every((p) => !/no sign-up/i.test(p.description)));
});

test('JEE structure is browseable without database rows and never indexed', () => {
  const result = buildSeoCatalog(fixture(), map);
  const jee = result.pages['/exams/jee'];
  assert.equal(jee.name, 'JEE');
  assert.equal(jee.noindex, true);
  assert.equal(jee.children.length, 3);
  for (const subject of jee.children) {
    assert.equal(subject.noindex, true);
    assert.equal(subject.questionCount, 0);
    assert.deepEqual(subject.children, []);
    assert.equal(subject.chapterId, undefined);
  }
});

test('live count changes update metadata; thin and unapproved chapters never auto-index', () => {
  const data = fixture();
  const physics = data.exams.find((e) => e.slug === 'class-11').subjects[0];
  physics.chapters.find((c) => c.name === 'Thermodynamics').questionCount = 21;
  const chem = data.exams.find((e) => e.slug === 'class-12').subjects.find((s) => s.name === 'Chemistry');
  chem.chapters[0].questionCount = 100;
  const result = buildSeoCatalog(data, map);
  assert.match(result.pages['/exams/class-11/physics/thermodynamics'].title, /21 Questions/);
  assert.equal(result.pages['/exams/class-12/chemistry/solutions'].noindex, false);
  physics.chapters[0].questionCount = 0;
  assert.ok(buildSeoCatalog(data, map).pages['/exams/class-11/physics/laws-of-motion'].noindex);
});

test('missing approved chapters fail the build rather than silently publishing', () => {
  const data = fixture();
  data.exams[0].subjects[0].chapters.pop();
  assert.throws(() => buildSeoCatalog(data, map), /Approved chapters missing/);
});

const manifest = { pages: { '/exams/class-10': { destination: '/seo/exams/class-10.html', noindex: false }, '/exams/class-10/maths/real-numbers/practice': { destination: '/index.html', noindex: true, canonical: '/exams/class-10/maths/real-numbers' } }, redirects: { '/old-chapter': '/exams/class-10' }, removed: ['/duplicate'], assets: ['/assets/main.js'] };
const route = (path) => routeRequest(new URL(path, 'https://www.learnium.in'), manifest);
test('legacy spam and removed chapters return 410; unknown URLs and missing assets return 404', () => {
  for (const path of ['/index.php', '/wp-admin/', '/wp-content/a.jpg', '/wp-json', '/feed/', '/?p=12', '/?verizon=1', '/duplicate']) assert.equal(route(path).status, 410, path);
  for (const path of ['/not-a-page', '/assets/missing.js', '/exams/missing', '/admin/no-such-page']) assert.equal(route(path).status, 404, path);
  assert.equal(route('/api/auth/me').type, 'next');
  assert.equal(route('/assets/main.js').type, 'next');
});
test('canonical redirects preserve query strings; practice stays noindex with chapter canonical', () => {
  assert.equal(route('/courses/').destination, '/exams');
  assert.equal(route('/old-chapter?utm_source=test').destination, '/exams/class-10?utm_source=test');
  assert.equal(route('/exams/class-10/').destination, '/exams/class-10');
  assert.equal(route('/seo/exams/class-10.html').destination, '/exams/class-10');
  assert.equal(route('/exams/class-10?q=test').noindex, true);
  assert.equal(route('/exams/class-10/maths/real-numbers/practice').canonical, '/exams/class-10/maths/real-numbers');
  assert.equal(route('/login').noindex, true);
  assert.equal(route('/login').destination, '/app.html');
});
test('catalogue validation rejects count mismatches and API errors do not become zero counts', async () => {
  const data = fixture();
  validateCatalog(data);
  data.exams[0].questionCount++;
  assert.throws(() => validateCatalog(data), /counts disagree/);
  await assert.rejects(collectCatalog('https://example.com/api', async () => ({ ok: false, status: 503 })), /503/);
});
