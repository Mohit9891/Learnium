import { useEffect, useRef, useState } from 'react';
import CardFan from './CardFan';

const QUESTIONS = [
  { id: 'phone-charge', subject: 'Maths', q: 'Your phone is at 20% and gains 2% every minute. How many minutes to 100%?', options: ['30', '40', '50', '80'], answer: 1, why: 'You need 80% more, and 80 ÷ 2 = 40 minutes.' },
  { id: 'moon-mass', subject: 'Physics', q: 'You are 60 kg on Earth. You fly to the Moon. What is your mass there?', options: ['10 kg', '0 kg', '60 kg', '360 kg'], answer: 2, why: 'Only weight changes with gravity. Mass stays the same, so you are still 60 kg of you.' },
  { id: 'cat-dog', subject: 'Reasoning', q: 'If CAT is written as DBU, how is DOG written?', options: ['EPH', 'CNF', 'EPG', 'DPH'], answer: 0, why: 'Each letter moves one step forward: D to E, O to P, G to H.' },
  { id: 'rumour', subject: 'Maths', q: 'One person knows a rumour, and the number doubles every hour. How many know after 10 hours?', options: ['20', '100', '512', '1024'], answer: 3, why: 'Doubling 10 times gives 2¹⁰ = 1024. Gossip is exponential.' },
  { id: 'phone-drop', subject: 'Physics', q: 'You drop your phone from 5 m, with g = 10 m/s². Ignoring air resistance, how long until impact?', options: ['0.5 s', '1 s', '2 s', '5 s'], answer: 1, why: 'h = ½gt², so 5 = 5t² and t = 1 second.' },
];
const BUTTON = 'inline-flex h-13 shrink-0 cursor-pointer items-center rounded-md bg-ink-deep px-5 font-bold text-white whitespace-nowrap hover:bg-violet-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet';
const LAST = QUESTIONS.length;

export default function LandingQuiz({ onMiss, onRestart }) {
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState({});
  const rootRef = useRef(null);
  const nextRef = useRef(null);
  const count = Object.keys(answers).length;
  const score = QUESTIONS.filter((q, i) => answers[i] === q.answer).length;
  const allDone = count === LAST;
  const finished = at === LAST;
  const question = QUESTIONS[at];
  const picked = answers[at];
  const answered = picked !== undefined;
  function pick(i) {
    if (finished || answered) return;
    setAnswers((a) => ({ ...a, [at]: i }));
    if (i !== question.answer) onMiss?.({ ...question, picked: question.options[i], right: question.options[question.answer] });
  }
  useEffect(() => { if (count > 0) nextRef.current?.focus({ preventScroll: true }); }, [count]);
  function show(i) { setAt(i); rootRef.current?.focus({ preventScroll: true }); }
  function next() {
    let to = LAST;
    for (let k = 1; k < LAST; k++) { const i = (at + k) % LAST; if (answers[i] === undefined) { to = i; break; } }
    show(to);
  }
  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); if (answered) next(); return; }
    const i = 'abcd'.indexOf(e.key.toLowerCase());
    if (e.key.length === 1 && i >= 0) { e.preventDefault(); pick(i); }
  }
  const cards = QUESTIONS.map((q, i) => ({ id: q.id, name: q.subject, tone: answers[i] === undefined ? (i % 2 ? 'bg-violet-dim text-white' : 'bg-violet text-white') : answers[i] === q.answer ? 'bg-lime text-ink-deep' : 'bg-pink text-ink-deep', label: `Question ${i + 1}, ${q.subject}, ${answers[i] === undefined ? 'not answered' : answers[i] === q.answer ? 'correct' : 'missed'}` }));
  cards.push({ id: 'score', name: 'Score', tone: 'bg-violet-dim text-white', label: 'Your score', locked: !allDone });
  return <section ref={rootRef} tabIndex={-1} onKeyDown={onKeyDown} aria-label="Try a question" className="outline-none">
    <CardFan cards={cards} at={at} onPick={show} className="lm-fan-quiz">
      {finished ? <div className="flex h-full flex-col p-6 sm:p-8">
        <p>All done</p><h2 className="mt-3 font-display text-[44px] font-bold leading-[1.1] tracking-[-.03em] text-ink-deep">You got {score} of {LAST}</h2>
        <p className="mt-4 text-lg leading-relaxed">{score === LAST ? 'Nothing for the notebook this time. Explore chapter practice next.' : 'The ones you missed are in the demo notebook just below.'}</p>
        <button type="button" className={`${BUTTON} mt-auto self-start`} onClick={() => { setAnswers({}); onRestart?.(); show(0); }}>Start again</button>
      </div> : <div className="flex h-full flex-col p-5 sm:p-7">
        <p className="flex justify-between"><span>{question.subject}</span><span className="tabular-nums">{at + 1} of {LAST}</span></p>
        <h2 className="mt-3 font-display text-[23px] font-bold leading-[1.25] tracking-[-.02em] text-ink-deep sm:text-[27px]">{question.q}</h2>
        <ul className="mt-5 grid grid-cols-2 gap-2">{question.options.map((option, i) => <li key={option}>
          <button type="button" aria-disabled={answered} onClick={() => pick(i)} className={`flex h-16 w-full items-center gap-3 rounded-md px-3 text-left font-display text-[21px] font-bold text-ink-deep transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet ${!answered ? 'cursor-pointer bg-violet/12 hover:bg-violet/25' : i === question.answer ? 'lm-wipe bg-violet/12' : i === picked ? 'bg-pink' : 'bg-violet/12 text-ink/70'}`}>
            <span aria-hidden="true" className="w-4 shrink-0 font-ui text-base font-normal">{'ABCD'[i]}</span>{option}{answered && i === question.answer && <span className="sr-only">, correct answer</span>}
          </button>
        </li>)}</ul>
        <p aria-live="polite" className="mt-4 leading-normal">{answered ? <><strong>{picked === question.answer ? 'Correct.' : 'Not quite.'}</strong> {question.why}</> : 'Pick one and see why straight away.'}</p>
        {answered && <button ref={nextRef} type="button" className={`${BUTTON} lm-fade mt-auto self-start`} onClick={next}>{allDone ? 'See score' : 'Next card'}<span aria-hidden="true" className="ml-3 rounded-xs bg-white/20 px-2 py-0.5 text-sm pointer-coarse:hidden">Space</span></button>}
      </div>}
    </CardFan>
  </section>;
}
