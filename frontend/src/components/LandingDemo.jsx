import { useState } from 'react';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';

const DEMO = {
  'Class 8': [
    {
      subject: 'Mathematics',
      q: 'A pizza is cut into 8 equal slices. You eat 3 and your sibling "borrows" 2. What fraction is left for you to defend?',
      options: ['5/8', '3/8', '1/2', '2/8'],
      answer: 1,
      why: '3 + 2 = 5 slices gone, so 8 − 5 = 3 slices remain: 3/8. Guard them well.',
    },
    {
      subject: 'Science',
      q: 'Your ice cream melts faster on a metal spoon than on a wooden one. Who is to blame?',
      options: ['The spoon is jealous', 'Metal is a good conductor of heat', 'Wood is secretly cold', 'Ice cream prefers wood'],
      answer: 1,
      why: 'Metal carries heat from your warm hand to the ice cream quickly. Wood is an insulator, so it barely does.',
    },
  ],
  'Class 9': [
    {
      subject: 'Physics',
      q: 'A cheetah sprints at 30 m/s. How long does it take to cross a 120 m field and steal your samosa?',
      options: ['2 s', '4 s', '6 s', '1 hour (it got distracted)'],
      answer: 1,
      why: 'Time = distance ÷ speed = 120 ÷ 30 = 4 seconds. Hold your samosa tighter.',
    },
    {
      subject: 'Physics',
      q: 'You weigh 60 kg on Earth. You fly to the Moon. What is your mass there?',
      options: ['10 kg', '0 kg, I float', '60 kg', '360 kg'],
      answer: 2,
      why: 'Mass never changes, only weight does. On the Moon you would feel lighter, but you are still 60 kg of you.',
    },
  ],
  'Class 10': [
    {
      subject: 'Mathematics',
      q: 'Your phone is at 20% and charges 2% every minute. How many minutes until it hits 100%?',
      options: ['30', '40', '50', '80'],
      answer: 1,
      why: 'You need 80% more. 80 ÷ 2 = 40 minutes. Enough time for one chapter.',
    },
    {
      subject: 'Science',
      q: 'Why is the sky blue and not aesthetic purple?',
      options: ['It reflects the ocean', 'The Sun is blue', 'Air molecules scatter blue light the most', 'Someone painted it'],
      answer: 2,
      why: 'Shorter blue wavelengths scatter far more off air molecules than red ones. Our eyes are also less sensitive to violet.',
    },
  ],
  'Class 11': [
    {
      subject: 'Physics',
      q: 'You drop your phone from 5 m (g = 10 m/s², no air resistance). How long until regret?',
      options: ['0.5 s', '1 s', '2 s', '5 s'],
      answer: 1,
      why: 'h = ½gt², so 5 = 5t² and t = 1 second. Not enough time to catch it.',
    },
    {
      subject: 'Chemistry',
      q: 'Which gas is the worst choice for balloons at a birthday party full of candles?',
      options: ['Helium', 'Hydrogen', 'Neon', 'Argon'],
      answer: 1,
      why: 'Hydrogen is highly flammable. Helium is a noble gas and much happier near candles.',
    },
  ],
  'Class 12': [
    {
      subject: 'Mathematics',
      q: 'A rumour starts with 1 person and doubles every hour. How many people know after 10 hours?',
      options: ['20', '100', '512', '1024'],
      answer: 3,
      why: 'Doubling 10 times gives 2¹⁰ = 1024. Exponential growth is also how gossip works.',
    },
    {
      subject: 'Biology',
      q: 'Which organelle is famously "the powerhouse of the cell"?',
      options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi body'],
      answer: 2,
      why: 'Mitochondria make ATP through cellular respiration. The meme is also correct biology.',
    },
  ],
  CUET: [
    {
      subject: 'Reasoning',
      q: 'If CAT is written as DBU, how is DOG written?',
      options: ['EPH', 'CNF', 'EPG', 'DPH'],
      answer: 0,
      why: 'Each letter shifts forward by one: D→E, O→P, G→H. So DOG becomes EPH.',
    },
    {
      subject: 'English',
      q: 'Your teacher will definitely check this. Which spelling is correct?',
      options: ['Neccessary', 'Necessary', 'Necesary', 'Neccesary'],
      answer: 1,
      why: 'One collar, two sleeves: one c, two s. Necessary.',
    },
  ],
};

const CHEERS = ['Nailed it!', 'Big brain move!', 'Look at you go!', 'Correct, and stylishly so!'];
const OOPS = ['Plot twist!', 'So close!', 'A mistake worth learning from.', 'Not quite, but here is the trick:'];
const CLASSES = Object.keys(DEMO);
const LETTERS = ['A', 'B', 'C', 'D'];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export default function LandingDemo() {
  const [cls, setCls] = useState('Class 10');
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [reaction, setReaction] = useState('');
  const [score, setScore] = useState({ right: 0, tried: 0 });

  const questions = DEMO[cls];
  const q = questions[idx];
  const answered = chosen !== null;
  const correct = answered && chosen === q.answer;
  const isLast = idx === questions.length - 1;

  function choose(i) {
    if (answered) return;
    const ok = i === q.answer;
    setChosen(i);
    setReaction(ok ? pick(CHEERS) : pick(OOPS));
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), tried: s.tried + 1 }));
  }

  function switchClass(c) {
    setCls(c);
    setIdx(0);
    setChosen(null);
  }

  function next() {
    setIdx(isLast ? 0 : idx + 1);
    setChosen(null);
  }

  function optionClass(i) {
    const base = 'flex items-center gap-3 text-left rounded-lg border px-3 py-3 text-sm transition';
    if (!answered) {
      return `${base} border-hairline-violet bg-canvas-dark/60 hover:border-lime hover:-translate-y-0.5 cursor-pointer`;
    }
    if (i === q.answer) return `${base} border-lime bg-lime/15 text-white`;
    if (i === chosen) return `${base} border-pink bg-pink/15 text-white`;
    return `${base} border-hairline-violet bg-canvas-dark/40 opacity-50`;
  }

  return (
    <div className="bg-night border border-hairline-violet rounded-2xl shadow-2xl shadow-black/40 text-left overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 sm:px-5 pt-4">
        <div className="flex items-center gap-2 font-display font-semibold">
          <Sparkles size={16} className="text-lime" />
          Try a demo question
        </div>
        <div className="text-caption text-on-dark-muted">
          Score {score.right}/{score.tried}
        </div>
      </div>

      <div className="flex gap-1.5 px-4 sm:px-5 pt-3 pb-4 overflow-x-auto border-b border-hairline-violet">
        {CLASSES.map((c) => (
          <button
            key={c}
            onClick={() => switchClass(c)}
            className={`shrink-0 min-h-10 text-xs font-medium px-3 py-2 rounded-md transition cursor-pointer ${
              c === cls ? 'bg-lime text-ink-deep font-bold' : 'text-on-dark-muted hover:text-white hover:bg-white/5'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium bg-violet-deep text-white px-2.5 py-1 rounded-md">{q.subject}</span>
          <span className="text-caption text-on-dark-muted">
            Question {idx + 1} of {questions.length}
          </span>
        </div>

        <h3 key={`${cls}-${idx}`} className="lm-pop font-display font-semibold text-base sm:text-lg leading-snug sm:min-h-[3.5rem]">
          {q.q}
        </h3>

        <div className="grid sm:grid-cols-2 gap-2.5 mt-4">
          {q.options.map((opt, i) => (
            <button key={opt} onClick={() => choose(i)} disabled={answered} className={optionClass(i)}>
              <span
                className={`shrink-0 w-6 h-6 grid place-items-center rounded text-xs font-bold ${
                  answered && i === q.answer
                    ? 'bg-lime text-ink-deep'
                    : answered && i === chosen
                    ? 'bg-pink text-ink-deep'
                    : 'bg-white/10 text-on-dark-muted'
                }`}
              >
                {LETTERS[i]}
              </span>
              {opt}
            </button>
          ))}
        </div>

        {answered ? (
          <div
            className={`lm-pop mt-4 rounded-lg p-4 border ${
              correct ? 'border-lime/40 bg-lime/10' : 'border-pink/40 bg-pink/10'
            }`}
          >
            <div className={`font-display font-bold ${correct ? 'text-lime' : 'text-pink'}`}>
              {correct ? '🎉 ' : '🤔 '}
              {reaction}
            </div>
            <p className="text-sm text-on-dark-muted mt-1.5 leading-relaxed">{q.why}</p>
            <button
              onClick={next}
              className="group mt-3 inline-flex items-center gap-2 text-sm font-bold text-white hover:text-lime transition cursor-pointer"
            >
              {isLast ? (
                <>
                  Play again <RotateCcw size={15} />
                </>
              ) : (
                <>
                  Next question <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </div>
        ) : (
          <p className="mt-4 text-caption text-on-dark-muted">Tap an answer. No sign-up, no pressure.</p>
        )}
      </div>
    </div>
  );
}
