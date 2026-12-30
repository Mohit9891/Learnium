import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/authState';
import usePageMeta from '../hooks/usePageMeta';
import CardFan from '../components/CardFan';
import CoveredWord from '../components/CoveredWord';
import LandingDeck from '../components/LandingDeck';
import LandingQuiz from '../components/LandingQuiz';
import Logo from '../components/Logo';
import { CONTACT_EMAIL } from '../content/siteInfo';
import './Landing.css';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime';
const QUIET_LINK = `inline-flex h-11 items-center rounded-md px-3 text-sm font-medium text-white whitespace-nowrap hover:bg-white/10 ${FOCUS}`;
const WHITE_BUTTON = `inline-flex h-11 items-center rounded-md bg-white px-4 text-sm font-bold text-ink-press whitespace-nowrap hover:bg-lime ${FOCUS}`;
const LIME_BUTTON = `inline-flex min-h-13 items-center justify-center rounded-md bg-lime px-6 font-bold text-ink-deep hover:bg-white ${FOCUS}`;
function AuthAwareNav() {
  const { user, logout, isAdmin } = useAuth();
  return user ? <div className="flex items-center gap-1">{isAdmin && <Link to="/admin" className={QUIET_LINK}>Admin</Link>}<button type="button" onClick={logout} className={`${QUIET_LINK} cursor-pointer`}>Log out</button><Link to="/dashboard" className={WHITE_BUTTON}>Dashboard</Link></div> : <div className="flex items-center gap-1"><Link to="/register" className={QUIET_LINK}>Create account</Link><Link to="/login" className={WHITE_BUTTON}>Sign in</Link></div>;
}
const EXAMS = [
  { to: '/exams/class-10', name: 'Class 10', detail: 'Browse available Science and Maths chapters.' },
  { to: '/exams/class-11', name: 'Class 11', detail: 'Browse available subjects and chapter practice.' },
  { to: '/exams/class-12', name: 'Class 12', detail: 'Explore available chapterwise practice questions.' },
  { to: '/exams/cuet', name: 'CUET', detail: 'Explore the CUET section and available subjects.' },
  { to: '/exams/jee', name: 'JEE', detail: 'Physics · Chemistry · Mathematics. Chapter content coming soon.' },
];
function ExamPicker({ guest }) {
  const [pick, setPick] = useState(2);
  const exam = EXAMS[pick];
  const cards = EXAMS.map((e, i) => ({ id: e.to, name: e.name, label: `Show ${e.name}`, tone: i % 2 ? 'bg-violet-dim text-white' : 'bg-violet text-white' }));
  return <section aria-label="Choose your exam" className="lm-starfield overflow-x-clip bg-night pb-28 pt-20 sm:pb-36 lg:pt-28"><div className="mx-auto max-w-[1200px] px-4 sm:px-6">
    <h2 className="mx-auto max-w-[18ch] text-center font-display text-[40px] font-bold leading-[1.15] tracking-[-.03em] sm:text-[56px]">Your next exam is <CoveredWord startOpen>closer</CoveredWord> than you think</h2>
    <CardFan cards={cards} at={pick} onPick={setPick} className="lm-fan-exams mt-14"><div aria-live="polite" className="flex h-full flex-col p-6 sm:p-8"><h3 className="font-display text-[44px] font-bold leading-none tracking-[-.04em] text-ink-deep sm:text-[56px]">{exam.name}</h3><p className="mt-6 font-display text-[22px] font-bold leading-relaxed sm:text-[26px]">{exam.detail}</p><div className="mt-auto"><Link to={exam.to} className="inline-flex h-13 items-center rounded-md bg-ink-deep px-6 font-bold text-white hover:bg-violet-deep">Open {exam.name}</Link>{guest && <p className="mt-4">Looking is open to everyone. Sign in to solve available quizzes.</p>}</div></div></CardFan>
    <div className="relative z-10 mt-12 flex flex-wrap justify-center gap-2" aria-label="Exam selector">{EXAMS.map((e, i) => <button type="button" key={e.to} onClick={() => setPick(i)} aria-pressed={pick === i} className={`min-h-11 rounded-md border border-white/25 px-4 text-sm font-bold ${pick === i ? 'bg-lime text-ink-deep' : 'bg-night text-white'}`}>{e.name}</button>)}</div>
  </div></section>;
}
export default function Landing() {
  usePageMeta({ title: 'Free Class 10–12 MCQ Online Tests with Answers', description: 'Free chapterwise practice, mock tests and a personal mistake notebook for Class 10–12. Explore CUET and JEE sections. Sign in to save your progress.', path: '/' });
  const { user } = useAuth();
  const [mistakes, setMistakes] = useState([]);
  const addMistake = useCallback((miss) => setMistakes((list) => [miss, ...list.filter((m) => m.id !== miss.id)]), []);
  const clearMistake = useCallback((id) => setMistakes((list) => list.filter((m) => m.id !== id)), []);
  return <div className="landing-cards min-h-screen overflow-x-clip bg-canvas-dark text-white">
    <a href="#landing-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-night focus:p-4">Skip to content</a>
    <nav aria-label="Main navigation" className="mx-auto flex min-h-[72px] max-w-[1200px] items-center justify-between gap-2 px-4 sm:px-6"><Link to="/" aria-label="Learnium home" className={`flex items-center gap-2 rounded-md font-display text-xl font-bold ${FOCUS}`}><Logo className="h-8 w-auto rounded-md" /><span className="hidden min-[400px]:inline">Learnium</span></Link><AuthAwareNav /></nav>
    <main id="landing-content">
      <header className="lm-starfield"><div className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 pb-16 pt-8 sm:px-6 lg:min-h-[min(calc(100svh-72px),820px)] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:pb-16 lg:pt-6"><div>
        <h1 className="font-display text-[44px] font-bold leading-[1.06] tracking-[-.04em] sm:text-6xl lg:text-[52px] xl:text-[64px]">Study <CoveredWord startOpen>smarter</CoveredWord>, make every attempt count.</h1>
        <p className="mt-7 font-display text-[28px] font-bold leading-tight tracking-[-.02em] sm:text-[36px]">Less guessing. More understanding.</p>
        <p className="mt-3 max-w-[44ch] text-lg leading-relaxed text-on-dark-muted">Free chapterwise practice for Class 10–12, with the reason right after every answer. Explore CUET and the new JEE section too.</p>
        {user ? <Link to="/exams" className={`${LIME_BUTTON} mt-7`}>Continue practising</Link> : <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2"><Link to="/login" className={`${LIME_BUTTON} min-h-15 min-w-44 text-xl`}>Sign in</Link><Link to="/exams" className={`inline-flex h-11 items-center rounded-sm font-medium text-white underline underline-offset-4 hover:text-lime ${FOCUS}`}>Look around first</Link></div>}
      </div><LandingQuiz onMiss={addMistake} onRestart={() => setMistakes([])} /></div></header>
      <LandingDeck mistakes={mistakes} onClear={clearMistake} />
      <ExamPicker guest={!user} />
    </main>
    <footer className="overflow-hidden bg-night px-3 pt-12 sm:px-6"><div className="relative mx-auto max-w-[1200px]"><div aria-hidden="true" className="lm-end-card bg-pink" style={{ transform: 'rotate(4deg)' }} /><div aria-hidden="true" className="lm-end-card bg-violet" style={{ transform: 'rotate(-3deg)' }} /><div className="relative rounded-t-[23px] border-5 border-b-0 border-night bg-lime px-6 pb-8 pt-12 text-ink-deep sm:px-12 sm:pt-16">
      <p className="font-display text-[64px] font-bold leading-none tracking-[-.04em] sm:text-[110px] lg:text-[150px]">Keep learning.</p>
      <div className="mt-10 flex flex-wrap items-end justify-between gap-6"><Link to={user ? '/exams' : '/login'} className="inline-flex min-h-15 min-w-44 items-center justify-center rounded-md bg-ink-deep px-6 text-xl font-bold text-white hover:bg-violet-deep">{user ? 'Continue practising' : 'Sign in'}</Link><p className="text-caption">© {new Date().getFullYear()} Learnium</p></div>
      <nav aria-label="Footer" className="mt-8 flex flex-wrap gap-5 text-sm underline underline-offset-4"><Link to="/about">About</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><a href={`mailto:${CONTACT_EMAIL}`}>Contact</a></nav>
    </div></div></footer>
  </div>;
}
