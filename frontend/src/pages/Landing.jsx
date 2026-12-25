import { useState } from 'react';
import { ArrowRight, Check, ChevronDown, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import usePageMeta from '../hooks/usePageMeta';
import Logo from '../components/Logo';
import LandingDemo from '../components/LandingDemo';

const CHAPTERS = [
  { name: 'Electricity', slug: 'electricity', count: 50, description: 'Current, potential difference, resistance, and circuits.', action: 'Start Electricity quiz →' },
  { name: 'Light: Reflection and Refraction', slug: 'light-reflection-and-refraction', count: 50, description: 'Mirrors, lenses, image formation, and light rays.', action: 'Start Light quiz →' },
  { name: 'Chemical Reactions and Equations', slug: 'chemical-reactions-and-equations', count: 50, description: 'Balanced equations, reaction types, oxidation, and reduction.', action: 'Start Reactions quiz →' },
];

const chapterPath = (slug) => `/exams/class-10/science/${slug}`;

function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <header className="sticky top-0 z-50 border-b border-hairline-cloud bg-white/95 backdrop-blur">
    <div className="mx-auto flex max-w-[1120px] items-center justify-between px-5 py-4 sm:px-8">
      <Link to="/" onClick={close} className="flex items-center gap-2 font-display text-xl font-bold text-violet-deep"><Logo className="h-7 w-auto" />Learnium<span className="text-violet">.</span></Link>
      <nav className="hidden items-center gap-8 text-sm font-medium text-ink/70 md:flex" aria-label="Main navigation">
        <Link to="/exams" className="hover:text-violet">Practice</Link>
        <a href="#how-it-works" className="hover:text-violet">How it works</a>
      </nav>
      <div className="hidden items-center gap-5 md:flex">
        <Link to="/login" className="text-sm font-medium text-ink/70 hover:text-violet">Log in</Link>
        <a href="#chapters" className="rounded-lg bg-violet-deep px-4 py-2.5 text-sm font-bold text-white hover:bg-violet">Start practising</a>
      </div>
      <button type="button" onClick={() => setOpen((value) => !value)} className="rounded-lg p-2 text-ink md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X size={22} /> : <Menu size={22} />}</button>
    </div>
    {open && <div className="border-t border-hairline-cloud bg-white px-5 py-4 md:hidden">
      <nav className="flex flex-col gap-4 text-sm font-medium" aria-label="Mobile navigation">
        <Link to="/exams" onClick={close}>Practice</Link><a href="#how-it-works" onClick={close}>How it works</a><Link to="/login" onClick={close}>Log in</Link><a href="#chapters" onClick={close} className="rounded-lg bg-violet-deep px-4 py-3 text-center font-bold text-white">Start practising</a>
      </nav>
    </div>}
  </header>;
}

function ChapterCards() {
  const { user } = useAuth();
  return <section id="chapters" className="scroll-mt-24 bg-[#f8f8fc] px-5 py-16 sm:px-8 lg:py-20">
    <div className="mx-auto max-w-[1120px]">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-violet">Class 10 Science</p>
      <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-deep sm:text-4xl">What are you revising today?</h2>
      <p className="mt-3 text-base text-ink/65 sm:text-lg">Choose a chapter and start with the available questions.</p>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {CHAPTERS.map((chapter) => <article key={chapter.slug} className="flex flex-col rounded-2xl border border-hairline-cloud bg-white p-6 shadow-sm">
          <h3 className="font-display text-xl font-bold text-ink-deep">{chapter.name}</h3>
          <p className="mt-3 min-h-12 text-sm leading-6 text-ink/65">{chapter.description}</p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-violet">{chapter.count} questions available</p>
          <Link to={chapterPath(chapter.slug)} className="mt-6 inline-flex items-center justify-between rounded-lg bg-violet-deep px-4 py-3 text-sm font-bold text-white hover:bg-violet">{chapter.action}<ArrowRight size={16} /></Link>
        </article>)}
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-4 text-sm"><Link to="/exams/class-10/science" className="font-bold text-violet-deep underline underline-offset-4">Browse all Class 10 Science chapters →</Link><span className="text-ink/45">·</span><Link to="/exams" className="text-ink/65 underline underline-offset-4">{user ? 'Explore another class or exam →' : 'Preparing for another class or exam? Explore practice →'}</Link></div>
    </div>
  </section>;
}

function HowItWorks() {
  return <section id="how-it-works" className="scroll-mt-24 bg-white px-5 py-16 sm:px-8 lg:py-20">
    <div className="mx-auto max-w-[1120px]">
      <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-violet">A simple revision loop</p><h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-deep sm:text-4xl">Turn mistakes into your next revision session.</h2></div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[['01', 'Practise a chapter', 'Answer a short set of questions to check what you remember.'], ['02', 'Understand each mistake', 'Read the explanation and revisit the idea behind the answer.'], ['03', 'Try again', 'Return to missed questions and check whether the concept makes sense now.']].map(([number, title, body]) => <div key={number} className="rounded-2xl border border-hairline-cloud p-6"><span className="font-code text-sm font-bold text-violet">{number}</span><h3 className="mt-5 font-display text-xl font-bold text-ink-deep">{title}</h3><p className="mt-3 leading-7 text-ink/65">{body}</p></div>)}
      </div>
      <div className="mt-8 rounded-2xl border border-violet/15 bg-violet/5 p-6 text-center sm:p-10"><p className="font-display text-xl font-bold text-ink-deep">Your results give you a starting point for revision.</p><p className="mx-auto mt-3 max-w-xl leading-7 text-ink/65">After you practise, use your result and mistake notebook to decide what to revisit next.</p></div>
    </div>
  </section>;
}

function MistakeSection() {
  return <section className="bg-[#f8f8fc] px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-[1120px]"><div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-violet">Your revision notebook</p><h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-deep sm:text-4xl">Keep track of what needs another look.</h2><p className="mt-5 text-base leading-8 text-ink/70">A wrong answer is easy to forget. Your mistake notebook keeps missed questions together, so you can return to them when you revise.</p><ul className="mt-6 space-y-3 text-sm text-ink/75">{['Review questions you answered incorrectly.', 'Revisit the explanation.', 'Retry them in your next study session.'].map((text) => <li key={text} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-violet" />{text}</li>)}</ul><Link to="/exams/class-10/science/electricity" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-violet-deep px-5 py-3 font-bold text-white hover:bg-violet">Start practising <ArrowRight size={16} /></Link><p className="mt-3 text-xs text-ink/55">Create a free account to keep your progress across visits.</p></div></div></section>;
}

function FAQ() {
  const questions = [['Is Learnium free?', 'You can read explanations and practise available chapter questions for free.'], ['Do I need an account?', 'You can try the practice question above without an account. Sign in free when you want to solve a chapter quiz, save your progress, and return to your mistakes.'], ['Are all questions previous-year questions?', 'Check the label on each question. Previous-year questions include their exam and year where verified. Other questions are labelled as practice questions.'], ['Can I practise other subjects or exams?', 'Yes. Explore the available classes, subjects, and exams from the practice menu.']];
  return <section className="bg-white px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-3xl"><h2 className="font-display text-3xl font-bold tracking-tight text-ink-deep sm:text-4xl">Before you start</h2><div className="mt-8 divide-y divide-hairline-cloud border-y border-hairline-cloud">{questions.map(([question, answer]) => <details key={question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold text-ink-deep"><span>{question}</span><ChevronDown size={19} className="shrink-0 transition group-open:rotate-180" /></summary><p className="mt-3 max-w-2xl leading-7 text-ink/65">{answer}{question.startsWith('Can I') && <> <Link to="/exams" className="font-semibold text-violet underline underline-offset-4">Explore practice →</Link></>}</p></details>)}</div><p className="mt-6 text-sm text-ink/60">Found a question that needs checking? <a href="mailto:mukul07082005@gmail.com" className="font-semibold text-violet underline underline-offset-4">Report a problem →</a></p></div></section>;
}

export default function Landing() {
  usePageMeta({ title: 'Free Class 10–12 MCQ Online Tests with Answers', description: 'Chapter-wise MCQ online tests for Class 10 Maths and Science and Class 11–12 Physics, with answers and explanations. Sign in free to practise.', path: '/' });
  return <div className="min-h-screen bg-white text-ink"><Header /><main><section className="px-5 py-12 sm:px-8 sm:py-20 lg:py-24"><div className="mx-auto grid max-w-[1120px] items-center gap-12 lg:grid-cols-[.9fr_1.1fr]"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-violet">Free Class 10 Science practice</p><h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink-deep sm:text-6xl">Find your weak topics.<br />Make your next attempt better.</h1><p className="mt-6 max-w-xl text-base leading-8 text-ink/65 sm:text-lg">Practise chapterwise questions, understand your mistakes, and revisit what needs work.</p><a href="#chapters" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-violet-deep px-6 py-3.5 text-sm font-bold text-white hover:bg-violet">Choose a chapter <ArrowRight size={18} /></a><p className="mt-4 text-sm text-ink/55">Try the question above without signing up. Sign in free to solve a chapter quiz and save your progress.</p></div><LandingDemo /></div></section><ChapterCards /><HowItWorks /><MistakeSection /><FAQ /><section className="bg-violet-deep px-5 py-16 text-center text-white sm:px-8"><h2 className="font-display text-3xl font-bold sm:text-4xl">Start with one chapter.</h2><p className="mx-auto mt-4 max-w-lg text-base leading-7 text-white/70">Answer a set of questions and find something worth revising.</p><a href="#chapters" className="mt-7 inline-flex items-center gap-2 rounded-lg bg-lime px-6 py-3.5 text-sm font-bold text-ink">Choose a chapter <ArrowRight size={18} /></a></section></main></div>;
}
