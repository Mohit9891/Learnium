import { next, rewrite } from '@vercel/functions/middleware';
import manifest from './seo-generated/routes.json';
import { routeRequest } from './scripts/seo-routing.mjs';

export default function middleware(request: Request) {
  const url = new URL(request.url);
  const route = routeRequest(url, manifest);
  const headers: Record<string, string> = {};
  if (route.noindex) headers['X-Robots-Tag'] = 'noindex, follow';
  if (route.canonical) headers.Link = `<https://www.learnium.in${route.canonical}>; rel="canonical"`;
  if (route.type === 'next') return next({ headers });
  if (route.type === 'redirect') return Response.redirect(new URL(route.destination, url), 301);
  if (route.type === 'rewrite') {
    const destination = new URL(request.url);
    destination.pathname = route.destination;
    return rewrite(destination, { headers });
  }
  const heading = route.status === 410 ? 'This page has been removed' : 'Page not found';
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, follow"><title>${heading} | Learnium</title></head><body><main><h1>${heading}</h1><p><a href="/exams">Browse available practice chapters</a></p></main><footer><a href="/about">About</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></footer></body></html>`, { status: route.status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, follow' } });
}

export const config = { matcher: '/:path*' };
