import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import TrustPage from './pages/TrustPage';
import SiteFooter from './components/SiteFooter';
export { trustPages } from './content/trustPages';

export function renderTrustPage(page) {
  return renderToStaticMarkup(
    <StaticRouter location={`/${page}`}>
      <TrustPage page={page} />
      <SiteFooter />
    </StaticRouter>,
  );
}
