// Exercise deployment checks against built HTML and production routing, with API fixtures.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { routeRequest } from './seo-routing.mjs';

const manifest = JSON.parse(await readFile(new URL('../seo-generated/routes.json', import.meta.url)));
const catalog = await readFile(new URL('../dist/catalog-summary.json', import.meta.url), 'utf8');
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      res.setHeader('Content-Type', 'application/json');
      if (url.pathname === '/api/catalog/summary') return res.end(catalog);
      if (url.pathname === '/api/auth/me') return res.end(JSON.stringify({ user: null }));
      res.statusCode = 401;
      return res.end(JSON.stringify({ message: 'Authentication required' }));
    }
    const route = routeRequest(url, manifest);
    if (route.noindex) res.setHeader('X-Robots-Tag', 'noindex, follow');
    if (route.type === 'redirect') { res.writeHead(301, { Location: route.destination }); return res.end(); }
    if (route.type === 'status') { res.statusCode = route.status; return res.end(); }
    const path = route.destination || url.pathname;
    res.end(await readFile(new URL(`../dist${path}`, import.meta.url)));
  } catch { res.statusCode = 500; res.end('Fixture server error'); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
try {
  const code = await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['scripts/smoke-production.mjs', `http://127.0.0.1:${server.address().port}`], { stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', resolve);
  });
  assert.equal(code, 0, 'Smoke checks must pass against built pages and routed API fixtures');
} finally { await new Promise((resolve) => server.close(resolve)); }
