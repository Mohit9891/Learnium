const appPaths = new Set(['/exams', '/login', '/register', '/forgot-password', '/reset-password', '/auth/callback', '/dashboard', '/mistakes', '/analysis', '/suggestions', '/mocks', '/mocks/run', '/mocks/result', '/pyq', '/revision', '/plan', '/profile', '/settings', '/admin', '/admin/users', '/admin/content', '/admin/import']);
const trust = new Set(['/about', '/privacy', '/terms']);

export function routeRequest(url, manifest) {
  const path = url.pathname;
  if (path === '/api' || path.startsWith('/api/')) return { type: 'next' };
  if (/^\/(?:index\.php|wp-(?:admin|content|includes|json|login\.php)|xmlrpc\.php|feed)(?:\/|$)/i.test(path)
    || (path === '/' && (url.searchParams.has('p') || url.searchParams.has('verizon')))) return { type: 'status', status: 410 };
  if (path === '/courses' || path === '/courses/') return { type: 'redirect', destination: '/exams' };
  if (path !== '/' && path.endsWith('/')) return { type: 'redirect', destination: path.replace(/\/+$/, '') + url.search };
  if (path === '/index.html') return { type: 'redirect', destination: '/' + url.search };
  if (path === '/exams.html') return { type: 'redirect', destination: '/exams' + url.search };
  if (trust.has(path.replace(/\.html$/, '')) && path.endsWith('.html')) return { type: 'redirect', destination: path.slice(0, -5) + url.search };
  if (path.startsWith('/seo/') && path.endsWith('.html')) {
    const canonical = path.slice(4, -5);
    if (Object.hasOwn(manifest.pages, canonical)) return { type: 'redirect', destination: canonical + url.search };
  }
  if (manifest.removed.includes(path)) return { type: 'status', status: 410 };
  if (Object.hasOwn(manifest.redirects, path)) return { type: 'redirect', destination: manifest.redirects[path] + url.search };
  if (Object.hasOwn(manifest.pages, path)) return { type: 'rewrite', ...manifest.pages[path], noindex: manifest.pages[path].noindex || Boolean(url.search) };
  if (trust.has(path)) return { type: 'rewrite', destination: `${path}.html`, noindex: Boolean(url.search) };
  if (path === '/') return { type: 'rewrite', destination: '/index.html', noindex: Boolean(url.search) };
  if (appPaths.has(path)) return { type: 'rewrite', destination: '/index.html', noindex: path !== '/exams' || Boolean(url.search) };
  if (manifest.assets.includes(path)) return { type: 'next', noindex: path.endsWith('.json') };
  return { type: 'status', status: 404 };
}
