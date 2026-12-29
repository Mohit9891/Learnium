import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Layers,
  NotebookPen,
  CalendarCheck,
  ListChecks,
  Sparkles,
  Bot,
  TrendingUp,
  FileSearch,
  User,
  Settings,
  Flame,
  LogOut,
  LogIn,
  Menu,
  X,
  Shield,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/authState';
import api from '../api/axios';
import Logo from './Logo';
import LoadingIndicator from './LoadingIndicator';
import SiteFooter from './SiteFooter';
import usePageMeta from '../hooks/usePageMeta';

const SECTIONS = [
  {
    title: 'Study',
    items: [
      { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard, match: ['/dashboard'] },
      { to: '/exams', label: 'Practice', Icon: BookOpen, match: ['/exams', '/subjects', '/chapters'] },
      { to: '/mocks', label: 'Mock Tests', Icon: ClipboardList, match: ['/mocks'] },
      { to: '/flashcards', label: 'Flashcards', Icon: Layers, match: ['/flashcards'] },
    ],
  },
  {
    title: 'My Learning',
    items: [
      { to: '/mistakes', label: 'Mistake Notebook', Icon: NotebookPen, match: ['/mistakes'] },
      { to: '/revision', label: 'Revision Planner', Icon: CalendarCheck, match: ['/revision'] },
      { to: '/suggestions', label: 'AI Suggestions', Icon: Sparkles, match: ['/suggestions'] },
      { to: '/plan', label: 'Study Plan', Icon: ListChecks, match: ['/plan'] },
    ],
  },
  {
    title: 'Tools',
    items: [
      { label: 'AI Tutor', Icon: Bot, soon: true },
      { to: '/analysis', label: 'Topic Analyzer', Icon: TrendingUp, match: ['/analysis'] },
      { to: '/pyq', label: 'PYQ Explorer', Icon: FileSearch, match: ['/pyq'] },
    ],
  },
  {
    title: 'Account',
    items: [
      { to: '/profile', label: 'Profile', Icon: User, match: ['/profile'] },
      { to: '/settings', label: 'Settings', Icon: Settings, match: ['/settings'] },
    ],
  },
];

function isPathActive(pathname, search, item) {
  const paths = item.match || (item.to ? [item.to.split('?')[0]] : []);
  const pathMatches = paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!pathMatches) return false;
  // Some links can share a path and differ only by query params, so an item
  // may require those params to match before it is highlighted.
  if (item.matchSearch) {
    const params = new URLSearchParams(search);
    return Object.entries(item.matchSearch).every(([key, value]) => params.get(key) === value);
  }
  return true;
}

function StatusChip({ label }) {
  return (
    <span className="mt-1 inline-block text-micro-cap font-semibold uppercase tracking-wide text-violet bg-violet/10 border border-violet/30 rounded-xs px-1.5 py-0.5">
      {label}
    </span>
  );
}

function SidebarNav({ onNavigate, className = 'flex-1 overflow-y-auto px-3 py-4' }) {
  const { pathname, search } = useLocation();
  return (
    <nav aria-label="Study navigation" className={`${className} space-y-6`}>
      {SECTIONS.map((section) => (
        <div key={section.title}>
          <p className="px-3 mb-2 text-micro-cap font-semibold uppercase tracking-[0.15em] text-ink/40">
            {section.title}
          </p>
          <ul className="space-y-1">
            {section.items.map((item) => {
              const { to, label, Icon, soon } = item;
              if (soon || !to) {
                return (
                  <li
                    key={label}
                    title="Coming soon"
                    className="flex items-start gap-3 px-3 py-2 rounded-md text-ink/40 cursor-not-allowed select-none"
                  >
                    <Icon size={17} className="mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <span className="block text-body-md">{label}</span>
                      <StatusChip label="Coming soon" />
                    </div>
                  </li>
                );
              }
              const active = isPathActive(pathname, search, item);
              return (
                <li key={label}>
                  <Link
                    to={to}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-body-md transition ${
                      active
                        ? 'bg-violet/10 text-ink-deep font-medium border border-violet/30'
                        : 'text-ink/70 hover:text-ink hover:bg-hairline-cloud/50'
                    }`}
                  >
                    <Icon size={17} />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

const TABS = [
  { to: '/exams', label: 'Practice', Icon: BookOpen, match: ['/exams', '/subjects', '/chapters'] },
  { to: '/dashboard', label: 'Home', Icon: LayoutDashboard, match: ['/dashboard'] },
  { to: '/mocks', label: 'Mocks', Icon: ClipboardList, match: ['/mocks'] },
  { to: '/mistakes', label: 'Mistakes', Icon: NotebookPen, match: ['/mistakes'] },
];

function BottomTabs({ onMore, moreActive, moreOpen }) {
  const { pathname, search } = useLocation();
  const tab = (active) =>
    `flex flex-col items-center gap-1 py-2.5 w-full text-micro-cap font-medium transition ${
      active ? 'text-violet' : 'text-ink/50'
    }`;
  return (
    <nav aria-label="Quick navigation" className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-hairline-cloud">
      <ul className="flex">
        {TABS.map((item) => {
          const { to, label, Icon } = item;
          const active = isPathActive(pathname, search, item);
          return (
            <li key={label} className="flex-1">
              <Link to={to} aria-current={active ? 'page' : undefined} className={tab(active)}>
                <Icon size={20} />
                {label}
              </Link>
            </li>
          );
        })}
        <li className="flex-1">
          <button
            type="button"
            onClick={onMore}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            aria-current={moreActive ? 'page' : undefined}
            className={`${tab(moreActive)} cursor-pointer`}
          >
            <Menu size={20} />
            More
          </button>
        </li>
      </ul>
    </nav>
  );
}

// Phone/tablet "More" sheet: every sidebar destination, plus account actions.
function MoreSheet({ open, onClose, user, isAdmin, onLogout, signInState }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    const mq = window.matchMedia('(min-width: 1024px)');
    const onMq = () => mq.matches && onClose();
    mq.addEventListener('change', onMq);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const row = 'flex items-center gap-3 px-3 py-2.5 rounded-md text-body-md transition';
  return (
    <div className="lg:hidden fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="All features">
      <button
        type="button"
        aria-label="Close menu"
        tabIndex={-1}
        onClick={onClose}
        className="lm-fade absolute inset-0 w-full h-full bg-night/60 backdrop-blur-[2px] cursor-default"
      />
      <div className="lm-sheet absolute inset-x-0 bottom-0 max-h-[85vh] flex flex-col bg-white border-t border-hairline-cloud rounded-t-xxl shadow-2xl">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-hairline-cool" aria-hidden="true" />
        <div className="flex items-center justify-between px-5 pt-3 pb-1">
          <p className="font-display font-semibold text-heading-sm text-ink-deep">All features</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-ink/60 hover:bg-hairline-cloud/60 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto pb-4">
          <SidebarNav onNavigate={onClose} className="px-3 pt-2 pb-2 sm:grid sm:grid-cols-2 sm:gap-x-4 sm:space-y-0 sm:gap-y-6" />
          <div className="px-3 pt-3 mt-2 border-t border-hairline-cloud space-y-1">
            {isAdmin && (
              <NavLink to="/admin" onClick={onClose} className={`${row} text-ink/70 hover:bg-hairline-cloud/50`}>
                <Shield size={17} />
                Admin
              </NavLink>
            )}
            {user ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className={`${row} w-full text-ink/60 hover:text-pink cursor-pointer`}
              >
                <LogOut size={17} />
                Log out
              </button>
            ) : (
              <>
                <Link to="/login" state={signInState} onClick={onClose} className={`${row} text-violet font-medium hover:bg-violet/10`}>
                  <LogIn size={17} />
                  Sign in
                </Link>
                <Link to="/register" onClick={onClose} className={`${row} text-ink/70 hover:bg-hairline-cloud/50`}>
                  <UserPlus size={17} />
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Small, low-key note shown inside the shell when a guest opens a page that
// needs an account. The sidebar stays usable; exams/subjects/chapters can be
// browsed without one, but solving questions requires sign-in.
function GuestNote() {
  const location = useLocation();
  usePageMeta({ title: 'Home', description: 'Your Learnium study home.', noindex: true });
  return (
    <div className="px-6 py-10">
      <div className="max-w-4xl mx-auto">
        <p className="text-caption text-ink/60">
          <Link to="/login" state={{ from: location.pathname }} className="text-violet font-medium hover:underline">
            Sign in
          </Link>{' '}
          to see your dashboard, save your progress and start solving
          questions, or{' '}
          <Link to="/register" className="text-violet font-medium hover:underline">
            create an account
          </Link>
          .{' '}
          <Link to="/exams" className="text-ink/60 underline hover:text-ink">
            Browse exams without an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function NavigationFrame({ children, staticPage = false }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const onAuthPage = /^\/(login|register|forgot-password|reset-password|auth)(\/|$)/.test(location.pathname);
  const signInState = onAuthPage ? undefined : { from: location.pathname + location.search };
  const [moreOpen, setMoreOpen] = useState(false);
  const closeMore = useCallback(() => setMoreOpen(false), []);
  // Marketing, authentication, and legal pages have their own full-width
  // layouts. Keep the study workspace navigation on study routes only.
  const publicPage = location.pathname === '/'
    || /^\/(login|register|forgot-password|reset-password|auth|about|privacy|terms)(\/|$)/.test(location.pathname);
  if (publicPage) return children;
  // "More" is the active tab on pages the bottom bar doesn't list.
  const moreActive = moreOpen || !TABS.some((t) => isPathActive(location.pathname, location.search, t));

  async function handleLogout() {
    if (await logout()) navigate('/', { replace: true });
  }

  return (
    <div className="bg-white min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside aria-label="Sidebar" className="hidden lg:flex flex-col w-60 shrink-0 min-h-screen border-r border-hairline-cloud sticky top-0 h-screen">
        <div className="px-6 pt-5 pb-1 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2">
            <Logo className="h-7 w-auto" rounded="rounded-xs" />
            <span className="font-brand font-extrabold text-lg text-brand lowercase tracking-tight">learnium</span>
          </Link>
        </div>
        <SidebarNav />
        <div className="p-3 border-t border-hairline-cloud">
          {user ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2 w-full rounded-md text-body-md text-ink/60 hover:text-pink transition"
            >
              <LogOut size={17} />
              Log out
            </button>
          ) : (
            <Link
              to="/login"
              state={signInState}
              className="flex items-center gap-3 px-3 py-2 w-full rounded-md text-body-md text-ink/60 hover:text-violet transition"
            >
              <LogIn size={17} />
              Sign in
            </Link>
          )}
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </div>

      {staticPage ? (
        <details className="lg:hidden fixed bottom-0 inset-x-0 z-40 flex flex-col-reverse border-t border-hairline-cloud bg-white shadow-lg">
          <summary className="flex min-h-12 cursor-pointer items-center justify-center gap-2 text-sm font-medium text-violet-deep">
            <Menu size={18} aria-hidden="true" /> More
          </summary>
          <div className="max-h-[70vh] overflow-y-auto border-t border-hairline-cloud">
            <SidebarNav className="px-3 py-4" />
            <Link to="/login" className="block border-t border-hairline-cloud px-6 py-3 text-sm font-medium text-violet-deep">Sign in</Link>
          </div>
        </details>
      ) : (
        <>
          <BottomTabs onMore={() => setMoreOpen(true)} moreActive={moreActive} moreOpen={moreOpen} />
          <MoreSheet open={moreOpen} onClose={closeMore} user={user} isAdmin={isAdmin} onLogout={handleLogout} signInState={signInState} />
        </>
      )}
    </div>
  );
}

export default function AppShell({ children, allowGuest = false }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!user) return;
    api
      .get('/dashboard/summary')
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, [user]);

  return (
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-hairline-cloud">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3">
            <div className="lg:hidden flex items-center gap-3">
              <Link to="/" className="flex items-center gap-1.5">
                <Logo className="h-6 w-auto" rounded="rounded-xs" />
                <span className="font-brand font-extrabold text-brand lowercase tracking-tight">learnium</span>
              </Link>
            </div>
            <div className="hidden lg:block" />
            <div className="flex items-center gap-2 sm:gap-3">
              {stats && stats.streak > 0 && (
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-violet/10 border border-violet/30 text-caption font-semibold text-violet-deep">
                  <Flame size={14} />
                  {stats.streak}
                </span>
              )}
              {stats && (
                <span className="hidden sm:inline-block px-2.5 py-1 rounded-md bg-lime/15 border border-lime text-caption font-semibold text-ink-deep">
                  {stats.accuracy}% acc
                </span>
              )}
              {!loading && !user && (
                <Link
                  to="/login"
                  state={{ from: pathname }}
                  className="text-caption font-medium text-violet hover:underline"
                >
                  Sign in
                </Link>
              )}
              {user && (
              <Link
                to="/profile"
                title={user?.email || 'Profile'}
                className="w-8 h-8 rounded-full bg-violet-deep text-white font-display font-semibold text-sm flex items-center justify-center hover:brightness-110 transition"
              >
                {(user?.name || 'S').charAt(0).toUpperCase()}
              </Link>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1">
          {loading ? (
            <LoadingIndicator label="Getting your workspace ready…" delayedHint />
          ) : user || allowGuest ? (
            children
          ) : (
            <GuestNote />
          )}
        </main>
      </div>
  );
}
