import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import CatalogPageContent from '../components/CatalogPageContent';
import LoadingIndicator from '../components/LoadingIndicator';
import ProtectedRoute from '../components/ProtectedRoute';
import AppShell from '../components/AppShell';
import usePageMeta from '../hooks/usePageMeta';
import api from '../api/axios';
import keywordMap from '../content/keyword-map.json';
import { buildSeoCatalog } from '../content/seoCatalog';

const Solve = lazy(() => import('./Solve'));
let cached;
function loadCatalog() {
  if (!cached) cached = (import.meta.env.PROD
    ? fetch('/seo-pages.json').then((response) => { if (!response.ok) throw new Error('Unavailable'); return response.json(); })
    : api.get('/catalog/summary').then(({ data }) => buildSeoCatalog(data, keywordMap)))
    .catch((error) => { cached = null; throw error; });
  return cached;
}

export default function CatalogLanding() {
  const { pathname } = useLocation();
  const practice = pathname.endsWith('/practice');
  const path = practice ? pathname.slice(0, -9) : pathname.replace(/\/$/, '');
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    loadCatalog().then((data) => { if (active) setCatalog(data); }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);
  const page = catalog?.pages[path];
  usePageMeta({ title: page?.title || 'Practice catalogue', description: page?.description, path, noindex: practice || !page || page.noindex });
  if (error) return <main className="p-10"><p role="alert">Could not load the catalogue. Please refresh to try again.</p></main>;
  if (!catalog) return <LoadingIndicator fullPage label="Loading available chapters…" />;
  if (!page || (practice && page.kind !== 'chapter')) return <main className="p-10"><h1>Page not found</h1><Link to="/exams">Browse exams</Link></main>;
  if (practice) return <ProtectedRoute><AppShell><Suspense fallback={<LoadingIndicator />}><Solve key={page.chapterId} chapterIdOverride={page.chapterId} canonicalPath={page.path} /></Suspense></AppShell></ProtectedRoute>;
  return <CatalogPageContent page={page} />;
}
