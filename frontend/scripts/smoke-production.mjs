// Read-only deployment smoke checks. No accounts, attempts or cookies are created.
const base = new URL(process.argv[2] || 'https://www.learnium.in');
if (!['http:', 'https:'].includes(base.protocol)) throw new Error('Expected an HTTP(S) URL');
let failures = 0;
async function check(path, status, verify = () => true) {
  try {
    const response = await fetch(new URL(path, base), { redirect: 'manual', signal: AbortSignal.timeout(60000) });
    const text = await response.text();
    if (response.status !== status || !verify(text, response)) throw new Error(`Expected ${status} with matching response; received ${response.status}`);
    console.log(`PASS ${path}`);
  } catch (error) { failures++; console.error(`FAIL ${path}: ${error.message}`); }
}
await check('/', 200, (html) => html.includes('attempt count.') && html.includes('Continue without signup') && !html.includes('aria-label="Sidebar"'));
for (const path of ['/about', '/privacy', '/terms']) await check(path, 200, (html) => html.includes('<h1'));
await check('/exams/class-10/science/electricity', 200, (html) => html.includes('Practise Electricity'));
await check('/exams/jee', 200, (html) => html.includes('JEE Physics') && html.includes('noindex, follow'));
await check('/exams/jee/physics', 200, (html) => html.includes('Content coming soon'));
await check('/exams/class-10/science/electricity/practice', 200, (_, response) => /noindex/.test(response.headers.get('x-robots-tag') || ''));
await check('/api/auth/me', 401, (text) => typeof JSON.parse(text).message === 'string');
let chapter;
await check('/api/catalog/summary', 200, (text) => {
  const data = JSON.parse(text);
  chapter = data.exams?.find((e) => e.slug === 'class-10')?.subjects.find((s) => s.slug === 'science')?.chapters.find((c) => c.name === 'Electricity');
  return Boolean(chapter?.id);
});
if (chapter) await check(`/api/chapters/${chapter.id}/questions`, 401);
await check('/learnium-smoke-unknown-route', 404);
await check('/index.php', 410);
await check('/courses/', 301, (_, response) => new URL(response.headers.get('location'), base).pathname === '/exams');
await check('/sitemap.xml', 200, (xml) => xml.includes('/exams/class-10/science/electricity</loc>') && !xml.includes('/exams/jee</loc>') && !xml.includes('/practice</loc>'));
console.log(`${failures} failed checks. Google login and authenticated cookie/attempt flows still require the manual test account checklist.`);
process.exitCode = failures ? 1 : 0;
