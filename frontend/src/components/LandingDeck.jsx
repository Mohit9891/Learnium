import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import CoveredWord from './CoveredWord';

const BUTTON = 'inline-flex min-h-13 shrink-0 cursor-pointer items-center justify-center rounded-md bg-ink-deep px-5 font-bold text-white hover:bg-violet-deep focus-visible:outline-3 focus-visible:outline-offset-3';
function Title({ children, note }) {
  return <div><h2 className="max-w-[13ch] font-display text-[32px] font-bold leading-[1.08] tracking-[-.03em] sm:text-[44px] lg:text-[56px]">{children}</h2><p className="mt-3 max-w-[36ch] leading-normal lg:mt-5 lg:text-lg">{note}</p></div>;
}
function Miss({ item, onClear }) {
  const [seen, setSeen] = useState(false);
  return <div className="lm-fade flex h-full flex-col">
    <h3 className="font-display text-[21px] font-bold leading-[1.22] tracking-[-.02em] text-ink-deep sm:text-[28px]">{item.q}</h3>
    <p className="mt-4 text-lg"><span className="lm-strike">{item.picked}</span></p>
    <p className="mt-2"><CoveredWord onOpen={() => setSeen(true)} className="font-display text-[22px] font-bold sm:text-[28px]">{item.right}</CoveredWord></p>
    {seen && <><p className="lm-fade mb-4 mt-4 leading-normal">{item.why}</p><button type="button" className={`${BUTTON} mt-auto self-start`} onClick={() => onClear(item.id)}>Got it, cross it off</button></>}
  </div>;
}
function Misses({ items, onClear }) {
  return <><Title note="Try the quiz above. Missed answers land in this demo notebook. Say the answer, then reveal it. This demo resets when you leave.">Every miss gets written down</Title>
    <div className="relative min-h-[440px]">
      {items.slice(1).map((item, i) => <div key={item.id} aria-hidden="true" className="absolute inset-0 rounded-xl border-3 border-pink bg-white" style={{ transform: `rotate(${(i + 1) * 3}deg)`, zIndex: 2 - i }} />)}
      <div aria-live="polite" className="relative z-3 min-h-[440px] rounded-xl border-3 border-pink bg-white p-5 text-ink sm:p-7">{items[0] ? <Miss key={items[0].id} item={items[0]} onClear={onClear} /> : <p className="font-display text-[26px] font-bold leading-tight">No missed answers here. Try the quiz above.</p>}</div>
    </div></>;
}
function Mock() {
  const [count, setCount] = useState(20);
  const [left, setLeft] = useState(1800);
  const [running, setRunning] = useState(false);
  const expired = left === 0;
  useEffect(() => { if (!running || expired) return; const id = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000); return () => window.clearInterval(id); }, [running, expired]);
  function choose(n) { setCount(n); setLeft(n * 90); setRunning(false); }
  return <><Title note="Try a sample countdown with 90 seconds per question. This is a timer preview, not a scored mock test.">Sit a mock against the clock</Title><div>
    <div className={`flex items-center gap-4 sm:gap-6 ${running && left > 0 ? '' : 'lm-ball-paused'}`}>
      <span aria-hidden="true" className="relative h-[72px] w-7 shrink-0 sm:h-[104px] sm:w-9" style={{ '--lm-drop': 'var(--deck-drop)' }}><span className="lm-ball absolute left-0 top-0 h-7 w-7 rounded-full bg-lime sm:h-9 sm:w-9" /></span>
      <p role="timer" className="font-display text-[64px] font-bold leading-none tracking-[-.05em] tabular-nums min-[380px]:text-[88px] sm:text-[140px]">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</p>
    </div>
    <div className="mt-6 flex flex-wrap items-center gap-2">{[10, 20, 30].map((n) => <button key={n} type="button" aria-pressed={count === n} aria-label={`${n} questions`} onClick={() => choose(n)} className={`h-13 w-13 rounded-md font-display text-xl font-bold ${count === n ? 'bg-white text-ink-deep' : 'bg-violet-deep text-white'}`}>{n}</button>)}<span className="px-2">questions</span><button type="button" onClick={() => left === 0 ? choose(count) : setRunning(!running)} className="h-13 min-w-32 rounded-md bg-lime px-5 font-bold text-ink-deep">{left === 0 ? 'Reset' : running ? 'Pause' : 'Start clock'}</button></div>
  </div></>;
}
const TASKS = [{ text: 'Revise rotational formulas', mins: 20 }, { text: 'Practise Wave Optics questions', mins: 45 }, { text: 'Sit a 20 question mock', mins: 30 }];
function Plan() {
  const [done, setDone] = useState([true, false, false]);
  const left = TASKS.reduce((sum, t, i) => sum + (done[i] ? 0 : t.mins), 0);
  return <><Title note="Try this sample checklist. Your own study plan is available after signing in.">Tick off your study plan</Title><div><ul className="border-t-2 border-ink-deep">{TASKS.map((t, i) => <li key={t.text} className="border-b-2 border-ink-deep"><button type="button" role="checkbox" aria-checked={done[i]} onClick={() => setDone((d) => d.map((v, k) => k === i ? !v : v))} className="flex min-h-18 w-full items-center gap-4 py-2 text-left font-display text-[19px] font-bold leading-tight sm:min-h-20 sm:text-[24px]">
    <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-sm border-3 border-ink-deep ${done[i] ? 'bg-ink-deep text-lime' : 'text-transparent'}`}><Check strokeWidth={4} className="h-5 w-5" /></span><span className={`flex-1 ${done[i] ? 'line-through decoration-3' : ''}`}>{t.text}</span><span className="whitespace-nowrap font-ui text-base font-normal">{t.mins} min</span>
  </button></li>)}</ul><p aria-live="polite" className="mt-5 font-display text-[22px] font-bold sm:text-[28px]">{left ? `${left} minutes to go` : 'All done for today'}</p></div></>;
}
const CHAPTERS = [{ name: 'Electrostatics', score: 82 }, { name: 'Wave Optics', score: 34 }, { name: 'Chemical Kinetics', score: 64 }, { name: 'Probability', score: 56 }];
function Chapters() {
  const [scores, setScores] = useState(CHAPTERS.map((c) => c.score));
  const lowest = scores.indexOf(Math.min(...scores));
  const ready = scores[lowest] >= 75;
  return <><Title note="Sample scores only. Your own chapter insights fill in as you solve questions.">See which chapter needs you next</Title><div><ul className="space-y-3 sm:space-y-4">{CHAPTERS.map((c, i) => <li key={c.name}><p className="flex justify-between font-medium"><span>{c.name}</span><span>{scores[i]}%</span></p><div className="mt-1 h-7 overflow-hidden rounded-sm bg-violet/12 sm:h-8"><div className={`h-full w-full origin-left transition-[transform,background-color] duration-500 ${scores[i] >= 75 ? 'bg-lime' : scores[i] >= 50 ? 'bg-violet' : 'bg-pink'}`} style={{ transform: `scaleX(${scores[i] / 100})` }} /></div></li>)}</ul>
    <button type="button" onClick={() => ready ? setScores(CHAPTERS.map((c) => c.score)) : setScores((s) => s.map((v, i) => i === lowest ? Math.min(v + 24, 88) : v))} className={`${BUTTON} mt-6`}>{ready ? 'Reset sample scores' : `Simulate ${CHAPTERS[lowest].name} progress`}</button>
  </div></>;
}
const CARDS = [{ id: 'misses', name: 'Mistake notebook', tone: 'bg-pink text-ink-deep', Body: Misses }, { id: 'mock', name: 'Mock tests', tone: 'bg-violet text-white', Body: Mock }, { id: 'plan', name: 'Study plan', tone: 'bg-lime text-ink-deep', Body: Plan }, { id: 'chapters', name: 'Analysis', tone: 'bg-white text-ink-deep', Body: Chapters }];
export default function LandingDeck({ mistakes, onClear }) {
  const deckRef = useRef(null);
  function restingTop(i) {
    const cards = [...deckRef.current.children];
    let y = deckRef.current.getBoundingClientRect().top + window.scrollY;
    for (let k = 0; k < i; k++) y += cards[k].offsetHeight + parseFloat(getComputedStyle(cards[k]).marginBottom);
    return y - (parseFloat(getComputedStyle(cards[i]).top) || 0);
  }
  function bringBack(i) { window.scrollTo({ top: restingTop(i), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  function onFocus(e, i) { const next = deckRef.current.children[i + 1]; if (next && e.target.matches(':focus-visible') && next.getBoundingClientRect().top < e.target.getBoundingClientRect().bottom) window.scrollTo({ top: restingTop(i) }); }
  return <section aria-label="What you get" className="lm-starfield px-3 pb-20 pt-8 sm:px-6 lg:pb-28"><div ref={deckRef} className="mx-auto flow-root max-w-[1200px]">{CARDS.map(({ id, name, tone, Body }, i) => <article key={id} aria-label={name} onFocus={(e) => onFocus(e, i)} className={`lm-deck-card ${tone}`} style={{ '--deck-i': i, '--deck-after': CARDS.length - 1 - i }}><button type="button" onClick={() => bringBack(i)} className="lm-deck-name cursor-pointer font-display font-bold focus-visible:outline-3 focus-visible:-outline-offset-4">{name}</button><div className="lm-deck-body"><Body {...(id === 'misses' ? { items: mistakes, onClear } : {})} /></div></article>)}</div></section>;
}
