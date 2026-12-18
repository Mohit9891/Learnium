import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  BrainCircuit,
  CalendarClock,
  ChartNoAxesCombined,
  Check,
  Flame,
  Layers3,
  NotebookPen,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import usePageMeta from '../hooks/usePageMeta';
import LandingDemo from '../components/LandingDemo';
import Logo from '../components/Logo';

function Chip({ children }) {
  return (
    <span className="inline-block bg-lime text-ink font-display font-bold px-2 py-0.5 rounded-xs">
      {children}
    </span>
  );
}

function AuthAwareNav() {
  const { user, logout, loading, isAdmin } = useAuth();

  if (loading) {
    return <div className="w-40 h-9" />;
  }

  if (user) {
    return (
      <div className="flex items-center gap-2 sm:gap-4">
        <span className="text-on-dark-muted text-sm hidden sm:inline">
          Hi, {user.name.split(' ')[0]}
        </span>
        <Link
          to="/dashboard"
          className="bg-white text-ink-press font-ui text-xs sm:text-sm font-bold uppercase tracking-[0.2px] px-3 sm:px-5 py-2.5 rounded-md hover:bg-white/90 transition whitespace-nowrap"
        >
          Dashboard
        </Link>
        {isAdmin && (
          <Link
            to="/admin"
            className="text-on-dark-muted text-xs sm:text-sm font-medium py-2.5 hover:text-white transition"
          >
            Admin
          </Link>
        )}
        <button
          onClick={logout}
          className="text-on-dark-muted text-xs sm:text-sm font-medium py-2.5 hover:text-white transition cursor-pointer whitespace-nowrap"
        >
          Log out
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <Link
        to="/login"
        className="text-white border border-hairline-violet font-ui text-xs sm:text-sm font-medium px-3 sm:px-4 py-2.5 rounded-md hover:bg-white/10 transition whitespace-nowrap"
      >
        Sign in
      </Link>
      <Link
        to="/register"
        className="bg-white text-ink-press font-ui text-xs sm:text-sm font-bold uppercase tracking-[0.2px] px-3 sm:px-5 py-2.5 rounded-md hover:bg-white/90 transition whitespace-nowrap"
      >
        <span className="sm:hidden">Sign up</span>
        <span className="hidden sm:inline">Create account</span>
      </Link>
    </div>
  );
}

const FEATURES = [
  {
    title: 'AI Tutor',
    body: 'Ask anything, any hour. It explains, checks your work, and remembers the mistakes you make — so it teaches to your gaps, not the average.',
    Icon: BrainCircuit,
  },
  {
    title: 'Interactive PYQs',
    body: 'Solve real previous-year questions directly in the browser — no PDFs, instant feedback on every answer.',
    Icon: BookOpenCheck,
  },
  {
    title: 'Mistake Notebook',
    body: 'Every wrong answer is saved automatically, ready to retry, annotate, and mark learned once it actually sticks.',
    Icon: NotebookPen,
  },
  {
    title: 'Personalized Study Plan',
    body: "Tell it your exam date. It builds the roadmap backwards from there and re-plans when life happens.",
    spotlight: true,
    Icon: CalendarClock,
  },
  {
    title: 'Progress Analytics',
    body: 'One view of your streak, accuracy, and weak spots — no vanity stats, just what to touch next.',
    Icon: ChartNoAxesCombined,
  },
  {
    title: 'Flashcards',
    body: 'Generated from what you actually struggled with, resurfacing right before you forget.',
    Icon: Layers3,
  },
];

export default function Landing() {
  usePageMeta({
    title: undefined,
    description: 'Free interactive PYQ practice, mock tests and a personal mistake notebook for Class 10, Class 12 and CUET. Sign in free to save your progress.',
    path: '/',
  });
  const { user } = useAuth();

  return (
    <div className="bg-canvas-dark min-h-screen text-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-canvas-dark/85 backdrop-blur-xl">
        <div className="max-w-[1152px] mx-auto flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4">
          <Link to="/" className="flex items-center gap-2 font-display font-bold text-xl py-1.5">
            <Logo className="h-7 w-auto rounded-md ring-1 ring-white/15" />
            <span>Learnium</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm text-white/82">
            <a href="#features" className="py-2.5 hover:text-white transition">Features</a>
            <a href="#why" className="py-2.5 hover:text-white transition">Why Learnium</a>
          </div>
          <AuthAwareNav />
        </div>
      </nav>

      {/* Hero */}
      <header className="lm-starfield relative overflow-hidden pt-10 sm:pt-16 lg:pt-24 pb-16 lg:pb-24">
        <div aria-hidden="true" className="absolute -top-48 left-[12%] h-96 w-96 rounded-full bg-violet/30 blur-3xl" />
        <div aria-hidden="true" className="absolute right-[-14rem] top-20 h-[34rem] w-[34rem] rounded-full bg-pink/10 blur-3xl" />
        <div aria-hidden="true" className="absolute bottom-[-12rem] right-[28%] h-80 w-80 rounded-full bg-lime/10 blur-3xl" />
        <div className="relative max-w-[1152px] mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <div className="min-w-0 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-pink/35 bg-pink/10 px-3 py-1.5 text-micro-cap font-semibold uppercase tracking-[0.13em] text-pink mb-5">
              <Sparkles size={13} /> Exam prep that adapts to you
            </div>
            <h1 className="font-display font-bold text-[2.35rem] sm:text-5xl md:text-6xl xl:text-7xl leading-[1.06] tracking-[-0.04em] max-w-4xl mx-auto lg:mx-0">
              Study <Chip>smarter</Chip>,<br className="hidden sm:block" /> make every attempt count.
            </h1>
            <p className="text-base sm:text-body-lg leading-relaxed text-on-dark-muted max-w-lg mx-auto lg:mx-0 mt-5 sm:mt-6">
              Learnium turns exam prep into a focused learning loop — practise PYQs, understand each
              mistake, and always know what deserves your next study session.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start items-stretch sm:items-center mt-8 max-w-sm sm:max-w-none mx-auto lg:mx-0">
              <Link
                to="/exams"
                className="group inline-flex items-center justify-center gap-2 bg-lime text-ink-deep font-ui text-sm font-bold uppercase tracking-[0.2px] px-7 py-3.5 rounded-md lm-glow hover:brightness-95 transition"
              >
                {user ? 'Continue practicing' : 'Explore your exam'}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              {!user && (
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center text-white border border-white/20 bg-white/5 font-ui text-sm font-medium px-6 py-3.5 rounded-md hover:bg-white/10 transition"
                >
                  Create free account
                </Link>
              )}
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-caption text-on-dark-muted lg:justify-start">
              {['Free forever', 'No credit card', 'Progress saved with your account'].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check size={14} className="text-lime" /> {item}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-5 justify-center lg:justify-start">
              <span className="text-caption text-on-dark-muted">Start with:</span>
              <Link to="/exams/class-10" className="text-caption text-white underline decoration-lime/60 underline-offset-4 hover:text-lime transition">Class 10</Link>
              <Link to="/exams/class-12" className="text-caption text-white underline decoration-lime/60 underline-offset-4 hover:text-lime transition">Class 12</Link>
              <Link to="/exams/cuet" className="text-caption text-white underline decoration-lime/60 underline-offset-4 hover:text-lime transition">CUET</Link>
            </div>
          </div>
          <div className="relative min-w-0 w-full max-w-xl mx-auto lg:max-w-none">
            <div aria-hidden="true" className="absolute inset-x-10 -bottom-8 h-32 rounded-full bg-violet/50 blur-3xl" />
            <div className="relative rounded-[22px] border border-white/12 bg-white/[0.04] p-2 sm:p-3 backdrop-blur-sm">
              <LandingDemo />
            </div>
            <div className="pointer-events-none absolute -left-5 bottom-10 hidden items-center gap-3 rounded-xl border border-white/15 bg-night/90 px-4 py-3 shadow-2xl shadow-black/30 backdrop-blur-md sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-lime text-ink-deep"><Flame size={18} /></span>
              <span>
                <span className="block text-micro-cap font-semibold uppercase tracking-[0.12em] text-on-dark-muted">Learning streak</span>
                <span className="font-display text-lg font-bold text-white">Keep your momentum</span>
              </span>
            </div>
            <div className="pointer-events-none absolute -right-4 top-12 hidden rounded-xl border border-white/15 bg-white/95 px-4 py-3 text-ink-deep shadow-2xl shadow-black/20 backdrop-blur-md md:block">
              <span className="block text-micro-cap font-semibold uppercase tracking-[0.12em] text-violet">Instant feedback</span>
              <span className="mt-1 inline-flex items-center gap-2 text-sm font-bold"><span className="grid h-5 w-5 place-items-center rounded-full bg-lime"><Check size={13} /></span> Learn why</span>
            </div>
          </div>
        </div>
      </header>

      {/* Features */}
      <section id="features" className="py-16 md:py-section">
        <div className="max-w-[1152px] mx-auto px-4 sm:px-6">
          <div className="max-w-xl mb-10 md:mb-16">
            <div className="inline-flex items-center gap-2 rounded-full border border-pink/35 bg-pink/10 px-3 py-1.5 text-micro-cap font-semibold uppercase tracking-[0.13em] text-pink mb-4">
              <Sparkles size={13} /> A smarter study system
            </div>
            <h2 className="font-display font-medium text-3xl sm:text-4xl lg:text-display-lg leading-tight">Everything talks to everything</h2>
            <p className="text-body-lg text-on-dark-muted mt-3">
              Not a pile of separate apps. One system where your practice, mistakes, and progress
              share the same memory of you.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {FEATURES.map((f) => {
              const Icon = f.Icon;
              return (
              <div
                key={f.title}
                className={`group rounded-2xl p-6 border transition duration-300 hover:-translate-y-1 ${
                  f.spotlight
                    ? 'bg-violet-deep border-violet-deep'
                    : 'bg-night/80 border-hairline-violet hover:border-violet hover:bg-night'
                }`}
              >
                <span className={`mb-5 grid h-11 w-11 place-items-center rounded-xl border transition group-hover:scale-105 ${
                  f.spotlight ? 'border-lime/40 bg-lime/15 text-lime' : 'border-white/10 bg-white/5 text-pink'
                }`}>
                  <Icon size={20} />
                </span>
                <h3 className="font-display font-semibold text-heading-sm">{f.title}</h3>
                <p className="text-body-md text-on-dark-muted mt-3">{f.body}</p>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Learnium */}
      <section id="why" className="bg-white text-ink py-16 md:py-section">
        <div className="max-w-[1152px] mx-auto px-4 sm:px-6">
          <div className="max-w-lg mb-10 md:mb-16">
            <div className="uppercase text-eyebrow font-medium text-violet tracking-[0.04em] mb-3">
              Why Learnium
            </div>
            <h2 className="font-display font-medium text-3xl sm:text-4xl lg:text-display-lg leading-tight text-ink-deep">
              Same hours. Different outcomes.
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
            <div className="rounded-xl border border-hairline-cloud p-6 sm:p-8">
              <div className="text-micro-cap font-semibold uppercase tracking-[0.25px] opacity-50 mb-4">
                Traditional studying
              </div>
              <ul className="space-y-4">
                {[
                  'Re-read the chapter and hope it sticks',
                  "Find out what you don't know in the exam",
                  'Cram the night before, forget in a week',
                ].map((t) => (
                  <li key={t} className="flex gap-3 text-body-md text-ink opacity-60">
                    <span className="font-code">×</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-violet-deep border border-transparent text-white p-6 sm:p-8">
              <div className="text-micro-cap font-semibold uppercase tracking-[0.25px] text-on-dark-muted mb-4">
                With Learnium
              </div>
              <ul className="space-y-4">
                {[
                  'Practice PYQs interactively, with instant feedback',
                  'Wrong answers become a personal mistake notebook',
                  'Weak spots surfaced weeks before the exam',
                ].map((t) => (
                  <li key={t} className="flex gap-3 text-body-md">
                    <span className="text-lime font-bold">›</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="lm-starfield border-t border-hairline-violet py-16 md:py-section text-center">
        <div className="max-w-[1152px] mx-auto px-4 sm:px-6">
          <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-display-lg leading-tight max-w-2xl mx-auto">
            Your next exam is <Chip>closer</Chip> than you think
          </h2>
          <p className="text-body-lg text-on-dark-muted max-w-md mx-auto mt-6">
            Browse your exam now, then sign in free to start solving and save every bit of progress.
          </p>
          <Link
            to="/exams"
            className="group inline-flex items-center justify-center gap-2 bg-lime text-ink-deep font-ui text-sm font-bold uppercase tracking-[0.2px] px-7 py-3.5 rounded-md lm-glow hover:brightness-95 transition mt-8"
          >
            {user ? 'Continue practicing' : 'Enter Learnium'}
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <div className="text-caption text-on-dark-muted mt-6">
            Free forever plan · No credit card · Sign in free to save your progress
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-night border-t border-hairline-violet py-10 sm:py-12">
        <div className="max-w-[1152px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 sm:gap-8">
          <div className="font-display font-bold text-lg">Learnium</div>
          <div className="text-caption text-on-dark-muted">
            © {new Date().getFullYear()} Learnium. Built for students, by a student.
          </div>
        </div>
      </footer>
    </div>
  );
}
