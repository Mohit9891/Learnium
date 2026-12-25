import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await createServer({ root, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom' });
const escape = (value) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
try {
  const { renderTrustPage, trustPages } = await server.ssrLoadModule('/src/entry-trust.jsx');
  const template = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  if (!template.includes('<div id="root"></div>')) throw new Error('Prerender root marker missing');
  for (const [page, data] of Object.entries(trustPages)) {
    const url = `https://www.learnium.in/${page}`;
    const title = `${data.title} | Learnium`;
    let html = template
      .replace('<div id="root"></div>', `<div id="root">${renderTrustPage(page)}</div>`)
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`)
      .replace(/<link\s+rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`)
      // Direct visits need no app runtime, hydration, or authentication request.
      // Link components render ordinary anchors; SPA visits use the same React view.
      .replace(/<script\b[^>]*type="module"[^>]*>[\s\S]*?<\/script>/g, '')
      .replace(/<link\b[^>]*rel="modulepreload"[^>]*>/g, '')
      .replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, '')
      .replace(/<noscript>[\s\S]*?<\/noscript>/g, '')
      .replace(/<meta\s+name="keywords"[\s\S]*?\/>/g, '');
    const tags = { description: data.description, 'og:title': title, 'og:description': data.description, 'og:url': url, 'twitter:title': title, 'twitter:description': data.description };
    for (const [key, value] of Object.entries(tags)) {
      const attribute = key.startsWith('og:') ? 'property' : 'name';
      html = html.replace(new RegExp(`<meta\\s+${attribute}="${key}"[^>]*>`), `<meta ${attribute}="${key}" content="${escape(value)}" />`);
    }
    if (!html.includes('<h1') || html.includes('id="root"></div>') || /\{\{[a-z]+\}\}/.test(html)) throw new Error(`Incomplete trust page: ${page}`);
    await writeFile(new URL(`../dist/${page}.html`, import.meta.url), html);
  }
  console.log('Prerendered /about, /privacy and /terms with unique metadata and readable HTML.');
} finally {
  await server.close();
}
