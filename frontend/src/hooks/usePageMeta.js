import { useEffect } from 'react';

const SITE = 'https://www.learnium.in';
const DEFAULT_TITLE = 'Free Class 10–12 MCQ Online Tests with Answers | Learnium';

function setMeta(selector, attr, value) {
  if (!value) return;
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

// Per-route <title>, description, canonical and OG tags for this SPA.
// index.html carries the defaults that crawlers see before JS runs.
export default function usePageMeta({ title, description, path, noindex = false } = {}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | Learnium` : DEFAULT_TITLE;
    document.title = fullTitle;
    setMeta('meta[property="og:title"]', 'content', fullTitle);
    setMeta('meta[name="twitter:title"]', 'content', fullTitle);
    if (description) {
      setMeta('meta[name="description"]', 'content', description);
      setMeta('meta[property="og:description"]', 'content', description);
      setMeta('meta[name="twitter:description"]', 'content', description);
    }
    const url = `${SITE}${path ?? window.location.pathname}`;
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[name="robots"]', 'content', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
  }, [title, description, path, noindex]);
}
