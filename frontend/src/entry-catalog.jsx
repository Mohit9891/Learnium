import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import CatalogPageContent from './components/CatalogPageContent';
import Landing from './pages/Landing';
import ExamSelect from './pages/ExamSelect';
import AppShell, { NavigationFrame } from './components/AppShell';
import { AuthProvider } from './context/AuthContext';

function renderPublicPage(path, page, staticPage = false) {
  return renderToStaticMarkup(
    <StaticRouter location={path}>
      <AuthProvider><NavigationFrame staticPage={staticPage}>{page}</NavigationFrame></AuthProvider>
    </StaticRouter>,
  );
}

export function renderCatalogPage(page) {
  return renderPublicPage(page.path, <CatalogPageContent page={page} />, true);
}

export function renderHome(catalog) {
  return renderPublicPage('/', <Landing initialCatalog={catalog} />);
}

export function renderExamIndex(catalog) {
  const exams = catalog.exams.map((exam) => ({ ...exam, _id: exam.id }));
  return renderPublicPage('/exams', <AppShell allowGuest><ExamSelect initialExams={exams} /></AppShell>);
}
