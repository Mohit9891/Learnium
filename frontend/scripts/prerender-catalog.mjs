import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { collectCatalog } from './catalog.mjs';
import { buildSeoCatalog } from '../src/content/seoCatalog.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = new URL('../dist/', import.meta.url);
const map = JSON.parse(await readFile(new URL('../src/content/keyword-map.json', import.meta.url), 'utf8'));
const catalog = await collectCatalog(process.env.SEO_API_BASE || 'https://learnium-wxsl.onrender.com/api');
const model = buildSeoCatalog(catalog, map);
const template = await readFile(new URL('index.html', dist), 'utf8');
const appShell = template
  .replace(/<title>[\s\S]*?<\/title>/, '<title>Learnium practice</title>')
  .replace(/<meta\s+name="robots"[^>]*>/, '<meta name="robots" content="noindex, follow" />')
  .replace(/<link\s+rel="canonical"[^>]*>/, '')
  .replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, '');
await writeFile(new URL('app.html', dist), appShell);
const escape = (value) => value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const server = await createServer({ root, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom' });
const manifest = { pages: {}, redirects: model.redirects, removed: model.removed, assets: [] };
try {
  const { renderCatalogPage, renderHome, renderExamIndex } = await server.ssrLoadModule('/src/entry-catalog.jsx');
  // Keep the app runtime on these interactive entry points. Static catalogue pages
  // below need only their ordinary links and stylesheet.
  await writeFile(new URL('index.html', dist), template.replace('<div id="root"></div>', `<div id="root">${renderHome(catalog)}</div>`));
  const examIndex = template.replace('<div id="root"></div>', `<div id="root">${renderExamIndex(catalog)}</div>`)
    .replace(/<title>[\s\S]*?<\/title>/, '<title>Choose your exam – Class 10, 11 &amp; 12 practice | Learnium</title>')
    .replace(/<link\s+rel="canonical"[^>]*>/, '<link rel="canonical" href="https://www.learnium.in/exams" />')
    .replace(/<meta\s+property="og:url"[^>]*>/, '<meta property="og:url" content="https://www.learnium.in/exams" />');
  await writeFile(new URL('exams.html', dist), examIndex);
  manifest.pages['/exams'] = { destination: '/exams.html', noindex: false };
  for (const page of Object.values(model.pages)) {
    const title = `${page.title} | Learnium`;
    const url = `https://www.learnium.in${page.path}`;
    let html = template.replace('<div id="root"></div>', `<div id="root">${renderCatalogPage(page)}</div>`)
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`)
      .replace(/<link\s+rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`)
      .replace(/<script\b[^>]*type="module"[^>]*>[\s\S]*?<\/script>/g, '')
      .replace(/<link\b[^>]*rel="modulepreload"[^>]*>/g, '')
      .replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, '')
      .replace(/<noscript>[\s\S]*?<\/noscript>/g, '')
      .replace(/<meta\s+name="keywords"[\s\S]*?\/>/g, '');
    const tags = { description: page.description, robots: page.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large', 'og:title': title, 'og:description': page.description, 'og:url': url, 'twitter:title': title, 'twitter:description': page.description };
    for (const [key, value] of Object.entries(tags)) {
      const attr = key.startsWith('og:') ? 'property' : 'name';
      html = html.replace(new RegExp(`<meta\\s+${attr}="${key}"[^>]*>`), `<meta ${attr}="${key}" content="${escape(value)}" />`);
    }
    if ((html.match(/<h1\b/g) || []).length !== 1 || /no sign-up/i.test(html)) throw new Error(`Invalid page HTML: ${page.path}`);
    const destination = `/seo${page.path}.html`;
    const file = new URL(`.${destination}`, dist);
    await mkdir(new URL('.', file), { recursive: true });
    await writeFile(file, html);
    manifest.pages[page.path] = { destination, noindex: page.noindex };
    if (page.kind === 'chapter') manifest.pages[`${page.path}/practice`] = { destination: '/app.html', noindex: true, canonical: page.path };
  }
} finally { await server.close(); }

await writeFile(new URL('catalog-summary.json', dist), JSON.stringify(catalog));
await writeFile(new URL('seo-pages.json', dist), JSON.stringify(model));
const urls = ['/', '/exams', '/about', '/privacy', '/terms', ...Object.values(model.pages).filter((p) => !p.noindex).map((p) => p.path)];
await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((path) => `  <url><loc>https://www.learnium.in${path}</loc></url>`).join('\n')}\n</urlset>\n`);
async function assets(directory, prefix = '') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) await assets(new URL(`${entry.name}/`, directory), path);
    else if (!path.endsWith('.html')) manifest.assets.push(path);
  }
}
await assets(dist);
await mkdir(new URL('../seo-generated/', import.meta.url), { recursive: true });
await writeFile(new URL('../seo-generated/routes.json', import.meta.url), JSON.stringify(manifest));
await writeFile(new URL('../seo-generated/count-differences.json', import.meta.url), JSON.stringify(model.differences, null, 2));
console.log(`Prerendered ${Object.keys(model.pages).length} catalogue pages; sitemap contains ${urls.length} URLs. Count differences: ${model.differences.length}.`);
