import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import CatalogPageContent from './components/CatalogPageContent';
import SiteFooter from './components/SiteFooter';
import Landing from './pages/Landing';
import ExamSelect from './pages/ExamSelect';
import AppShell from './components/AppShell';
import { AuthProvider } from './context/AuthContext';

export function renderCatalogPage(page) {
  return renderToStaticMarkup(<StaticRouter location={page.path}><CatalogPageContent page={page} /><SiteFooter /></StaticRouter>);
}

export function renderHome(catalog) {
  return renderToStaticMarkup(<StaticRouter location="/"><AuthProvider><Landing initialCatalog={catalog} /><SiteFooter /></AuthProvider></StaticRouter>);
}

export function renderExamIndex(catalog) {
  const exams = catalog.exams.map((exam) => ({ ...exam, _id: exam.id }));
  return renderToStaticMarkup(<StaticRouter location="/exams"><AuthProvider><AppShell allowGuest><ExamSelect initialExams={exams} /></AppShell><SiteFooter /></AuthProvider></StaticRouter>);
}
