import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import TrustPage from './pages/TrustPage';
import { NavigationFrame } from './components/AppShell';
import { AuthProvider } from './context/AuthContext';
export { trustPages } from './content/trustPages';

export function renderTrustPage(page) {
  return renderToStaticMarkup(
    <StaticRouter location={`/${page}`}>
      <AuthProvider>
        <NavigationFrame staticPage><TrustPage page={page} /></NavigationFrame>
      </AuthProvider>
    </StaticRouter>,
  );
}
