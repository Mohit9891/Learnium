import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Flag, Pause, SkipForward } from 'lucide-react';
import api from '../api/axios';
import QuestionCard from '../components/QuestionCard';
import QuestionNavPanel, { QuestionNavButton, QuestionNavSheet } from '../components/QuestionNavPanel';
import BouncingBallTimer from '../components/BouncingBallTimer';
import { formatClock } from '../utils/formatClock';
import PauseMenu from '../components/PauseMenu';
import ThemeToggle from '../components/ThemeToggle';

export default function MockRunner() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const session = state || null;

  const questions = useMemo(() => session?.questions || [], [session]);
  const totalSec = questions.length * (session?.perQSec || 90);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [left, setLeft] = useState(totalSec);
  const [skipped, setSkipped] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [paused, setPaused] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const closeNav = useCallback(() => setNavOpen(false), []);
  const [runKey, setRunKey] = useState(0);
  const pausedRef = useRef(false);
  pausedRef.current = paused;
  const doneRef = useRef(false);

  async function finish(currentAnswers) {
    if (doneRef.current) return;
    doneRef.current = true;
    setSubmitting(true);
    const results = [];
    for (const q of questions) {
      const selected = currentAnswers[q._id] || null;
      if (!selected) {
        results.push({ questionId: q._id, selectedOption: null, skipped: true });
        continue;
      }
      try {
        const res = await api.post(`/questions/${q._id}/attempt`, {
          selectedOption: selected,
          timeTakenSec: session?.perQSec || 90,
        });
        results.push({
          questionId: q._id,
          selectedOption: selected,
          isCorrect: res.data.isCorrect,
          correctOption: res.data.correctOption,
        });
      } catch {
        results.push({ questionId: q._id, selectedOption: selected, skipped: true });
      }
    }
    navigate('/mocks/result', {
      replace: true,
      state: {
        results,
        meta: {
          chapterId: session?.chapterId,
          chapterName: session?.chapterName,
          correct: session?.correct ?? 4,
          wrong: session?.wrong ?? -1,
          total: questions.length,
        },
      },
    });
  }

  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    if (!questions.length) return;
    setLeft(totalSec);
    const timer = setInterval(() => {
      if (pausedRef.current) return;
      setLeft((s) => {
        if (s <= 1) {
          clearInterval(timer);
          finishRef.current(answersRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions.length]);

  const answersRef = useRef(answers);
  answersRef.current = answers;

  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => {
    setPaused(false);
    setRunKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (paused || submitting || navOpen || !questions.length) return undefined;
    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') pause();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, submitting, navOpen, questions.length, pause]);

  if (!session || !questions.length) {
    return (
      <div data-theme-scope className="bg-white dark:bg-canvas-dark min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-ink/60 dark:text-white/60 mb-4">No active mock. Start one first — a refresh clears the session.</p>
          <Link to="/mocks" className="text-violet dark:text-[#b3a8ff] font-medium">
            ← Back to mocks
          </Link>
        </div>
      </div>
    );
  }

  const q = questions[index];
  const low = left < 600;
  const answeredCount = Object.keys(answers).length;
  const isLast = index === questions.length - 1;

  const statuses = questions.map((item) => {
    if (marked[item._id]) return 'marked';
    if (answers[item._id]) return 'answered';
    if (skipped[item._id]) return 'skipped';
    return 'unanswered';
  });

  function handleSkip() {
    if (!answers[q._id]) setSkipped((prev) => ({ ...prev, [q._id]: true }));
    if (!isLast) setIndex((i) => i + 1);
  }

  const submitButton = (
    <button
      type="button"
      onClick={() => finish(answers)}
      disabled={submitting}
      className="w-full px-6 py-2.5 rounded-md bg-lime text-ink-deep text-sm font-bold uppercase tracking-[0.2px] hover:brightness-95 transition disabled:opacity-50"
    >
      {submitting ? 'Submitting...' : `Submit (${answeredCount}/${questions.length})`}
    </button>
  );

  return (
    <div data-theme-scope className="bg-white dark:bg-canvas-dark min-h-screen px-4 py-6">
      <div className="max-w-3xl lg:max-w-6xl mx-auto lg:flex lg:gap-8">
        <div className="flex-1 min-w-0">
          <div className="mb-2">
            <div className="flex items-center justify-between gap-3 mb-1">
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={pause}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-hairline-cool dark:border-hairline-violet text-caption font-medium text-ink/70 dark:text-white/70 hover:border-violet dark:hover:border-lime hover:text-ink dark:hover:text-white transition"
                >
                  <Pause size={14} /> Pause
                </button>
                <ThemeToggle />
                <QuestionNavButton current={index} total={questions.length} onClick={() => setNavOpen(true)} />
              </div>
              <span className="min-w-0 text-caption font-medium text-ink/60 dark:text-white/60 truncate">
                {session.chapterName} · Q {index + 1}/{questions.length}
              </span>
              <BouncingBallTimer seconds={left} paused={paused} warn={low} runKey={runKey} label="Time left" />
            </div>
            <div className="h-1.5 rounded-full bg-hairline-cloud/70 dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full ${low ? 'bg-pink' : 'bg-violet'}`}
                style={{ width: `${(left / totalSec) * 100}%` }}
              />
            </div>
          </div>

          <div className="h-4" />


          <QuestionCard
            question={q}
            selectedOption={answers[q._id] || null}
            feedback={null}
            disabled={submitting}
            onSelect={(opt) => {
              setAnswers((prev) => ({ ...prev, [q._id]: opt }));
              setSkipped((prev) => ({ ...prev, [q._id]: false }));
            }}
          />

          <div className="flex flex-wrap items-center gap-2 mt-4">
            <button
              onClick={() => setMarked((prev) => ({ ...prev, [q._id]: !prev[q._id] }))}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md border text-sm font-medium transition ${
                marked[q._id]
                  ? 'border-pink text-pink bg-pink/10'
                  : 'border-hairline-cool dark:border-hairline-violet text-ink/60 dark:text-white/60 hover:border-violet dark:hover:border-lime'
              }`}
            >
              <Flag size={14} />
              {marked[q._id] ? 'Marked' : 'Mark for review'}
            </button>
            <span className="flex-1" />
            {index > 0 && (
              <button
                onClick={() => setIndex((i) => i - 1)}
                className="px-4 py-2 rounded-md border border-hairline-cool dark:border-hairline-violet text-sm hover:border-violet dark:hover:border-lime transition"
              >
                Prev
              </button>
            )}
            {!answers[q._id] && !isLast && (
              <button
                onClick={handleSkip}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-hairline-cool dark:border-hairline-violet text-sm text-ink/70 dark:text-white/70 hover:border-violet dark:hover:border-lime transition"
              >
                Skip <SkipForward size={14} />
              </button>
            )}
            {!isLast ? (
              <button
                onClick={() => setIndex((i) => i + 1)}
                className="px-6 py-2 rounded-md bg-primary dark:bg-lime dark:text-ink-deep text-white text-sm font-bold uppercase tracking-[0.2px] hover:bg-ink-press dark:hover:bg-lime dark:hover:brightness-95 transition"
              >
                Next
              </button>
            ) : (
              <div className="lg:hidden">{submitButton}</div>
            )}
          </div>
        </div>

        <QuestionNavPanel
          statuses={statuses}
          current={index}
          onJump={setIndex}
          legend={['answered', 'marked', 'skipped', 'unanswered']}
          footer={submitButton}
        />
      </div>

      <QuestionNavSheet
        open={navOpen && !paused && !submitting}
        onClose={closeNav}
        statuses={statuses}
        current={index}
        onJump={setIndex}
        legend={['answered', 'marked', 'skipped', 'unanswered']}
        footer={submitButton}
      />

      <PauseMenu
        open={paused && !submitting}
        onResume={resume}
        onQuit={() => navigate('/mocks')}
        quitLabel="Quit mock"
        stats={`${answeredCount}/${questions.length} answered · ${formatClock(left)} left`}
      >
        <p className="text-caption text-on-dark-muted mb-4">The clock is stopped. Quitting discards this attempt.</p>
      </PauseMenu>
    </div>
  );
}
