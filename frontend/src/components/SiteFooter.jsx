import { Link, useLocation } from 'react-router-dom';
import { CONTACT_EMAIL } from '../content/siteInfo';

export default function SiteFooter() {
  const { pathname } = useLocation();
  const dark = ['/', '/login', '/register'].includes(pathname);
  const inShell = /^\/(dashboard|mistakes|analysis|suggestions|revision|plan|profile|settings|mocks|pyq)(\/|$)/.test(pathname)
    || pathname === '/exams' || /^\/(subjects|chapters)\//.test(pathname) || /^\/exams\/[^/]+\/subjects$/.test(pathname);
  return (
    <footer className={`border-t px-5 py-8 sm:px-8 ${inShell ? 'pb-24 lg:pb-8 lg:ml-60' : ''} ${dark ? 'bg-night border-hairline-violet text-white' : 'bg-[#f7f6fb] border-hairline-cloud text-ink'}`}>
      <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-3">
        <div><Link to="/" className="font-display text-lg font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet">Learnium</Link><p className="mt-2 max-w-xs text-sm leading-6 opacity-70">Chapterwise practice. Clear explanations. A place to revisit mistakes.</p><p className="mt-4 text-xs opacity-60">© {new Date().getFullYear()} Learnium.</p></div>
        <div><p className="text-xs font-bold uppercase tracking-wider opacity-50">Practice</p><nav className="mt-3 flex flex-col items-start gap-2 text-sm" aria-label="Practice links"><Link to="/exams/class-10/science" className="hover:underline underline-offset-4">Class 10 Science</Link><Link to="/exams" className="hover:underline underline-offset-4">Browse all practice</Link></nav></div>
        <div><p className="text-xs font-bold uppercase tracking-wider opacity-50">Help</p><nav className="mt-3 flex flex-col items-start gap-2 text-sm" aria-label="Help and legal links"><a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline underline-offset-4">Contact</a><a href={`mailto:${CONTACT_EMAIL}?subject=Report%20a%20problem`} className="hover:underline underline-offset-4">Report a problem</a><Link to="/privacy" className="hover:underline underline-offset-4">Privacy</Link><Link to="/terms" className="hover:underline underline-offset-4">Terms</Link></nav></div>
      </div>
    </footer>
  );
}
