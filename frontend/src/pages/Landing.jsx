import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Flame, Menu, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/authState';
import usePageMeta from '../hooks/usePageMeta';
import Logo from '../components/Logo';
import LandingDemo from '../components/LandingDemo';
import { CONTACT_EMAIL } from '../content/siteInfo';

const CHAPTERS = [
  { name: 'Electricity', slug: 'electricity', description: 'Current, potential difference, resistance, and circuits.', action: 'Start Electricity quiz' },
  { name: 'Light: Reflection and Refraction', slug: 'light-reflection-and-refraction', description: 'Mirrors, lenses, image formation, and light rays.', action: 'Start Light quiz' },
  { name: 'Chemical Reactions and Equations', slug: 'chemical-reactions-and-equations', description: 'Balanced equations, reaction types, oxidation, and reduction.', action: 'Start Reactions quiz' },
];
const STEPS = [
  ['01', 'Practise a chapter', 'Answer questions to check what you remember.'],
  ['02', 'Understand each mistake', 'Read the explanation and revisit the idea behind the answer.'],
  ['03', 'Try again', 'Return to missed questions and check whether the concept makes sense now.'],
];
const QUESTIONS = [
  ['Is Learnium free?', 'Available chapter practice, explanations and mistake review are free. Sign in to use chapter quizzes and save your progress.'],
  ['Do I need an account?', 'Try the question on this page without an account. Sign in free to solve a chapter quiz, save your progress and return to your mistakes.'],
  ['Are all questions previous-year questions?', 'No. These chapter banks contain practice questions. A year alone does not establish that a question came from an exam; verified exam provenance is needed before calling it a PYQ.'],
  ['Can I practise other subjects or exams?', 'Explore available classes and subjects in the practice menu. The new JEE section has Physics, Chemistry and Mathematics; its chapter content is coming soon.'],
];
const button = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-deep px-5 py-3 text-sm font-bold text-white hover:bg-violet';
const chapterPath = (slug) => `/exams/class-10/science/${slug}`;

function Header() {
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const close = () => setOpen(false);
  useEffect(() => {
    if (!open) return;
    const escape = (event) => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open]);
  return <header className="sticky top-0 z-50 border-b border-white/10 bg-canvas-dark/95 text-white backdrop-blur">
    <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-4 py-3 sm:px-8">
      <Link to="/" onClick={close} className="flex items-center gap-2 text-xl font-bold text-white">
        <Logo className="h-7 w-auto rounded-md ring-1 ring-white/15" />Learnium
      </Link>
      <nav className="hidden items-center gap-8 text-sm font-medium text-white/80 md:flex" aria-label="Main navigation">
        <a href="#how-it-works" className="hover:text-white">Features</a>
        <a href="#why-learnium" className="hover:text-white">Why Learnium</a>
      </nav>
      <div className="flex items-center gap-2 sm:gap-4">
        <Link to={user ? '/dashboard' : '/login'} className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-4 text-sm font-medium text-white hover:bg-white/5">{user ? 'Dashboard' : 'Sign in'}</Link>
        {user && isAdmin && <Link to="/admin" className="hidden min-h-11 items-center rounded-md border border-lime/40 px-4 text-sm font-bold text-lime hover:bg-lime/10 sm:inline-flex">Admin</Link>}
        <Link to={user ? '/exams' : '/register'} className="hidden min-h-11 items-center rounded-md bg-white px-5 text-xs font-bold uppercase text-ink-deep hover:bg-white/90 md:inline-flex">{user ? 'Explore your exam' : 'Create account'}</Link>
        <button ref={trigger} type="button" onClick={() => setOpen((value) => !value)} className="grid h-11 w-11 place-items-center rounded-lg text-white md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-navigation">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </div>
    {open && <nav id="mobile-navigation" className="flex flex-col gap-1 border-t border-white/10 bg-canvas-dark px-5 py-4 text-sm font-medium md:hidden" aria-label="Mobile navigation">
      <Link to="/exams" onClick={close} className="py-3">Practice</Link>
      <a href="#how-it-works" onClick={close} className="py-3">How it works</a>
      <a href="#chapters" onClick={close} className={button}>Start practising</a>
    </nav>}
  </header>;
}

function ChapterCards({ catalog }) {
  const science = catalog?.exams.find((e) => e.slug === 'class-10')?.subjects.find((s) => s.slug === 'science');
  return <section id="chapters" className="scroll-mt-24 bg-[#f8f8fc] px-5 py-16 sm:px-8 lg:py-20">
    <div className="mx-auto max-w-[1120px]">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-violet">Class 10 Science</p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink-deep sm:text-4xl">What are you revising today?</h2>
      <p className="mt-3 text-base text-ink/70 sm:text-lg">Choose a chapter. Sign in free when you’re ready to solve.</p>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {CHAPTERS.map((chapter) => {
          const count = science?.chapters.find((c) => c.slug === chapter.slug || c.slug === `${chapter.slug}-mcq`)?.questionCount;
          return <article key={chapter.slug} className="flex flex-col rounded-2xl border border-hairline-cloud bg-white p-6 shadow-sm">
            <h3 className="text-xl font-bold text-ink-deep">{chapter.name}</h3>
            <p className="mt-3 text-base leading-7 text-ink/70">{chapter.description}</p>
            <p className="mb-6 mt-4 text-xs font-semibold uppercase tracking-wide text-violet">{count === undefined ? 'View chapter details' : count === 0 ? 'Questions coming soon' : `${count} questions available`}</p>
            <Link to={chapterPath(chapter.slug)} className={`${button} mt-auto`}>{count === 0 ? 'View chapter' : chapter.action}<ArrowRight size={16} aria-hidden="true" /></Link>
          </article>;
        })}
      </div>
      <Link to="/exams/class-10/science" className="mt-8 inline-block py-2 text-sm font-bold text-violet-deep underline underline-offset-4">Browse all Class 10 Science chapters →</Link>
    </div>
  </section>;
}

export default function Landing({ initialCatalog = null }) {
  const [catalog, setCatalog] = useState(initialCatalog);
  useEffect(() => {
    if (initialCatalog || !import.meta.env.PROD) return;
    const controller = new AbortController();
    fetch('/catalog-summary.json', { signal: controller.signal }).then((r) => {
      if (!r.ok) throw new Error('Catalogue unavailable');
      return r.json();
    }).then(setCatalog).catch(() => {});
    return () => controller.abort();
  }, [initialCatalog]);
  usePageMeta({ title: 'Free Class 10–12 MCQ Online Tests with Answers', description: 'Chapter-wise MCQ online tests for Class 10 Maths and Science and Class 11–12 Physics, with answers and explanations. Sign in free to practise.', path: '/' });
  return <div className="practice-home min-h-screen bg-white text-ink">
    <a href="#home-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:p-4">Skip to content</a>
    <Header />
    <main id="home-content">
      <section className="lm-starfield relative overflow-hidden bg-canvas-dark px-5 py-14 text-white sm:px-8 sm:py-20 lg:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute -top-48 left-[12%] h-96 w-96 rounded-full bg-violet/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-48 top-24 h-[34rem] w-[34rem] rounded-full bg-pink/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-[1120px] items-center gap-12 lg:grid-cols-2 lg:gap-14">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-pink/35 bg-pink/10 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-pink"><Sparkles size={13} aria-hidden="true" />Practise. Understand. Improve.</p>
            <h1 className="mt-6 text-[2.5rem] font-bold leading-[1.08] tracking-[-.045em] text-white sm:text-6xl lg:text-[clamp(3.25rem,5.1vw,4.4rem)]">Study <span className="inline-block rounded bg-lime px-2 pb-1 text-ink-deep">smarter</span>,<br />make every<br className="hidden lg:block" /> attempt count.</h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-white/75">Learnium turns exam prep into a focused learning loop — practise chapterwise questions, understand each mistake, and find what deserves your next study session.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/exams" className="lm-glow inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-lime px-6 py-3 text-sm font-bold uppercase text-ink-deep hover:brightness-95">Explore your exam <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link to="/register" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-white hover:bg-white/10">Create free account</Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/75">
              {['Free practice', 'No credit card', 'Progress saved with your account'].map((text) => <span key={text} className="inline-flex items-center gap-1.5"><Check size={14} className="text-lime" aria-hidden="true" />{text}</span>)}
            </div>
          </div>
          <div className="relative min-w-0 pb-5 sm:pb-0">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-10 -bottom-8 h-32 rounded-full bg-violet/35 blur-3xl" />
            <div className="relative rounded-[22px] border border-white/10 bg-white/5 p-2 sm:p-3"><LandingDemo /></div>
            <div className="pointer-events-none absolute -right-4 top-12 hidden rounded-xl border border-white/15 bg-white/95 px-4 py-3 text-ink-deep shadow-xl sm:block">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-violet">Instant feedback</span>
              <span className="mt-1 inline-flex items-center gap-2 text-sm font-bold"><Check size={18} className="rounded-full bg-lime p-0.5" />Learn why</span>
            </div>
            <div className="pointer-events-none absolute -left-5 -bottom-4 hidden items-center gap-3 rounded-xl border border-white/15 bg-night/95 px-4 py-3 shadow-xl sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-lime text-ink-deep"><Flame size={18} /></span>
              <span><span className="block text-[9px] font-semibold uppercase tracking-wider text-white/65">Learning streak</span><span className="text-sm font-bold text-white">Keep your momentum</span></span>
            </div>
          </div>
        </div>
      </section>
      <ChapterCards catalog={catalog} />
      <section id="how-it-works" className="scroll-mt-24 px-5 py-16 sm:px-8 lg:py-20">
        <div className="mx-auto max-w-[1120px]">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-ink-deep sm:text-4xl">Turn mistakes into your next revision session.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map(([number, title, body]) => <div key={number} className="rounded-2xl border border-hairline-cloud p-6">
              <span className="text-sm font-bold text-violet">{number}</span><h3 className="mt-5 text-xl font-bold text-ink-deep">{title}</h3><p className="mt-3 leading-7 text-ink/70">{body}</p>
            </div>)}
          </div>
          <figure className="mt-10 rounded-2xl border border-hairline-cloud bg-[#f8f8fc] p-4 sm:p-8">
            <img src="/images/practice-result.png" alt="Learnium quiz result screen after completing a local sample question" width="1040" height="800" loading="lazy" className="mx-auto w-full max-w-2xl rounded-xl" />
            <figcaption className="mt-4 text-center text-sm leading-6 text-ink/65">Your results give you a starting point for revision. Actual product screen with local sample data.</figcaption>
          </figure>
        </div>
      </section>
      <section id="why-learnium" className="scroll-mt-24 bg-[#f8f8fc] px-5 py-16 sm:px-8 lg:py-20">
        <div className="mx-auto grid max-w-[1120px] items-center gap-10 lg:grid-cols-2">
          <div className="lg:order-2">
            <h2 className="text-3xl font-bold tracking-tight text-ink-deep sm:text-4xl">Keep track of what needs another look.</h2>
            <p className="mt-5 text-base leading-8 text-ink/70">A wrong answer is easy to forget. Your mistake notebook keeps missed questions together, so you can return to them when you revise.</p>
            <ul className="mt-6 space-y-3 text-base text-ink/75">
              {['Review questions you answered incorrectly.', 'Revisit the explanation.', 'Retry them in your next study session.'].map((text) => <li key={text} className="flex gap-3"><Check size={18} className="mt-1 shrink-0 text-violet" aria-hidden="true" />{text}</li>)}
            </ul>
            <a href="#chapters" className={`${button} mt-8`}>Start practising <ArrowRight size={16} aria-hidden="true" /></a>
            <p className="mt-3 text-sm text-ink/65">Create a free account to keep your progress across visits.</p>
          </div>
          <figure className="min-w-0 lg:order-1">
            <img src="/images/mistake-review.png" alt="Learnium mistake notebook showing a retried Electricity question and its explanation" width="768" height="810" loading="lazy" className="w-full rounded-2xl border border-hairline-cloud shadow-sm" />
            <figcaption className="mt-3 text-sm text-ink/65">Actual mistake-review screen with local sample data.</figcaption>
          </figure>
        </div>
      </section>
      <section className="px-5 py-16 sm:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold tracking-tight text-ink-deep sm:text-4xl">Before you start</h2>
          <div className="mt-8 divide-y divide-hairline-cloud border-y border-hairline-cloud">
            {QUESTIONS.map(([question, answer]) => <details key={question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-ink-deep"><span>{question}</span><ChevronDown size={19} className="shrink-0 group-open:rotate-180" aria-hidden="true" /></summary>
              <p className="mt-3 leading-7 text-ink/70">{answer}{question.startsWith('Can I') && <> <Link to="/exams" className="font-semibold text-violet underline underline-offset-4">Explore practice →</Link></>}</p>
            </details>)}
          </div>
          <p className="mt-6 text-sm leading-6 text-ink/65">Found a question that needs checking? <a href={`mailto:${CONTACT_EMAIL}?subject=Question%20report`} className="font-semibold text-violet underline underline-offset-4">Report a problem →</a></p>
        </div>
      </section>
      <section className="bg-violet-deep px-5 py-16 text-center text-white sm:px-8">
        <h2 className="text-3xl font-bold sm:text-4xl">Start with one chapter.</h2>
        <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-white/80">Answer a set of questions and find something worth revising.</p>
        <a href="#chapters" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-lime px-6 py-3.5 text-sm font-bold text-ink">Choose a chapter <ArrowRight size={18} aria-hidden="true" /></a>
      </section>
    </main>
  </div>;
}
