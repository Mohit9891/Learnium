import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const OPTIONS = ['2 V', '6 V', '8 V', '12 V'];

export default function LandingDemo() {
  const [selected, setSelected] = useState(null);
  const answered = selected !== null;
  const correct = selected === 2;
  return (
    <section aria-label="Practice question" className="rounded-2xl border border-white/10 bg-night p-4 text-white shadow-lg sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-bold"><Sparkles size={16} className="text-lime" aria-hidden="true" />Try a demo question</p>
        <span className="text-xs text-white/65">Score {correct ? 1 : 0}/{answered ? 1 : 0}</span>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-white/10 pb-4 text-xs">
        <span className="rounded-md bg-lime px-3 py-2 font-bold text-ink-deep">Class 10</span>
        <span className="px-2 text-white/70">Science</span>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3 text-xs">
        <span className="rounded bg-violet-deep px-2 py-1 font-semibold">Electricity</span>
        <span className="text-white/65">Question 1 of 1</span>
      </div>
      <h2 className="mt-3 text-base font-bold leading-6 sm:text-lg">A resistor has a resistance of 4 Ω. If the current through it is 2 A, what is the potential difference across it?</h2>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {OPTIONS.map((option, index) => (
          <button type="button" key={option} disabled={answered} onClick={() => setSelected(index)} className={`flex min-h-12 items-center gap-3 rounded-lg border px-3 text-left text-sm font-medium transition ${!answered ? 'border-white/15 bg-white/[.03] hover:border-lime/70 hover:bg-white/10' : index === 2 ? 'border-lime bg-lime/15 text-lime' : index === selected ? 'border-pink bg-pink/10 text-white' : 'border-white/10 bg-white/[.03] opacity-55'}`}>
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-white/10 text-xs font-bold">{String.fromCharCode(65 + index)}</span>{option}
          </button>
        ))}
      </div>
      {answered ? (
        <div aria-live="polite" className={`mt-5 rounded-xl border p-4 ${correct ? 'border-lime/50 bg-lime/10' : 'border-pink/40 bg-pink/10'}`}>
          <p className="font-bold">{correct ? 'Correct — 8 V.' : 'The correct answer is 8 V.'}</p>
          <p className="mt-2 text-sm leading-6 text-white/80">By Ohm’s law, V = IR. So V = 2 × 4 = 8 V.</p>
          <Link to="/exams/class-10/science/electricity" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-lime hover:underline">Continue with an Electricity quiz <ArrowRight size={16} /></Link>
        </div>
      ) : <p className="mb-10 mt-5 text-xs leading-6 text-white/60">Try it without signing up. Choose an answer to see the explanation.</p>}
    </section>
  );
}
