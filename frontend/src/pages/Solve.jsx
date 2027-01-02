import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, Loader2, Pause, SkipForward } from 'lucide-react';
import api from '../api/axios';
import QuestionCard from '../components/QuestionCard';
import FilterBar from '../components/FilterBar';
import FeedbackPanel from '../components/FeedbackPanel';
import QuestionNavPanel, { QuestionNavButton, QuestionNavSheet } from '../components/QuestionNavPanel';
import BouncingBallTimer from '../components/BouncingBallTimer';
import { formatClock } from '../utils/formatClock';
import PauseMenu from '../components/PauseMenu';
import { QuestionSkeleton } from '../components/SkeletonLoader';
import usePageMeta from '../hooks/usePageMeta';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/authState';

const LOAD_STEPS = ['Chapter loaded', 'Calibrating difficulty', 'Fetching your history'];

export default function Solve({ chapterIdOverride, canonicalPath } = {}) {
  usePageMeta({
    title: 'Practice questions',
    description: 'Solve chapter-wise practice questions with instant feedback on Learnium.',
    path: canonicalPath,
    noindex: true,
  });
  const params = useParams();
  const chapterId = chapterIdOverride || params.chapterId;
  const navigate = useNavigate();
  const { user } = useAuth();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [difficulty, setDifficulty] = useState('');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  // index -> { selectedOption, feedback } once answered, or { skipped: true }
  const [results, setResults] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loadStep, setLoadStep] = useState(0);

  // Game clock: counts up once per second while not paused.
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const closeNav = useCallback(() => setNavOpen(false), []);
  const [runKey, setRunKey] = useState(0);
  const elapsedRef = useRef(0);
  elapsedRef.current = elapsed;
  const questionStartRef = useRef(0);

  useEffect(() => {
    setLoading(true);
    setError('');
    setLoadStep(0);
    const params = difficulty ? { difficulty } : {};
    const stepTimer = setInterval(() => {
      setLoadStep((s) => (s < LOAD_STEPS.length - 1 ? s + 1 : s));
    }, 700);
    api
      .get(`/chapters/${chapterId}/questions`, { params })
      .then((res) => {
        setQuestions(res.data.questions);
        setCurrentIndex(0);
        setSelectedOption(null);
        setResults({});
        setElapsed(0);
        questionStartRef.current = 0;
      })
      .catch(() => setError('Could not load questions. Try refreshing.'))
      .finally(() => {
        clearInterval(stepTimer);
        setLoading(false);
      });
    return () => clearInterval(stepTimer);
  }, [chapterId, difficulty]);

  const isFinished = questions.length > 0 && currentIndex >= questions.length;
  const running = !loading && questions.length > 0 && !isFinished && !paused;

  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const currentQuestion = questions[currentIndex];
  const current = results[currentIndex];
  const feedback = current?.feedback || null;
  const shownOption = feedback ? current.selectedOption : selectedOption;
  const isLastQuestion = currentIndex === questions.length - 1;

  const correctCount = Object.values(results).filter((r) => r.feedback?.isCorrect).length;
  const answeredCount = Object.values(results).filter((r) => r.feedback).length;
  const skippedCount = questions.length - answeredCount;

  const statuses = questions.map((_, i) => {
    const r = results[i];
    if (r?.feedback) return r.feedback.isCorrect ? 'correct' : 'wrong';
    if (r?.skipped) return 'skipped';
    return 'unanswered';
  });

  function goTo(i) {
    setSelectedOption(null);
    setError('');
    questionStartRef.current = elapsedRef.current;
    setCurrentIndex(i);
  }

  async function handleSubmit() {
    if (!selectedOption || submitting || feedback) return;
    setSubmitting(true);
    const timeTakenSec = Math.max(1, elapsedRef.current - questionStartRef.current);
    try {
      const res = await api.post(`/questions/${currentQuestion._id}/attempt`, {
        selectedOption,
        timeTakenSec,
      });
      setResults((prev) => ({ ...prev, [currentIndex]: { selectedOption, feedback: res.data } }));
    } catch {
      setError('Could not submit your answer. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleNext() {
    goTo(currentIndex + 1);
  }

  function handleSkip() {
    if (!feedback) {
      setResults((prev) => ({ ...prev, [currentIndex]: { skipped: true } }));
    }
    goTo(currentIndex + 1);
  }

  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => {
    setPaused(false);
    setRunKey((k) => k + 1);
  }, []);

  // P / Esc toggles pause while a question is on screen.
  useEffect(() => {
    if (!running || navOpen) return undefined;
    function onKey(e) {
      if (e.target.closest?.('input, textarea')) return;
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') pause();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running, navOpen, pause]);

  if (loading) {
    return (
      <div data-theme-scope className="bg-white dark:bg-canvas-dark min-h-screen px-4 py-10">
        <div className="max-w-xl mx-auto">
          <p className="font-display font-medium text-heading-sm text-ink-deep dark:text-white mb-4">
            Preparing your {user ? 'practice session' : 'guest practice session'}...
          </p>
          <ul className="mb-6 space-y-2">
            {LOAD_STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-2 text-body-md">
                {i < loadStep ? (
                  <Check size={16} className="text-lime-600 dark:text-lime shrink-0" />
                ) : i === loadStep ? (
                  <Loader2 size={16} className="text-violet dark:text-[#b3a8ff] animate-spin shrink-0" />
                ) : (
                  <span className="w-4 h-4 rounded-full border border-hairline-cool dark:border-hairline-violet shrink-0" />
                )}
                <span className={i <= loadStep ? 'text-ink-deep dark:text-white' : 'text-ink/40 dark:text-white/40'}>{step}</span>
              </li>
            ))}
          </ul>
          <QuestionSkeleton />
        </div>
      </div>
    );
  }

  if (error && questions.length === 0) {
    return (
      <div data-theme-scope className="bg-white dark:bg-canvas-dark min-h-screen flex items-center justify-center">
        <p className="text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div data-theme-scope className="bg-white dark:bg-canvas-dark min-h-screen flex items-center justify-center px-4 text-center">
        <div className="w-full max-w-xl">
          <FilterBar difficulty={difficulty} onDifficultyChange={setDifficulty} />
          <p className="text-ink/60 dark:text-white/60 mb-4">No questions in this chapter yet.</p>
          <Link to="/exams" className="text-violet dark:text-[#b3a8ff] font-medium">
            ← Back to exams
          </Link>
        </div>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div data-theme-scope className="bg-white dark:bg-canvas-dark min-h-screen flex items-center justify-center px-4">
        <div className="bg-white dark:bg-night rounded-xxl border border-hairline-cloud dark:border-hairline-violet p-10 text-center max-w-sm w-full">
          <p className="font-display font-bold text-ink-deep dark:text-white text-display-lg mb-2">
            {correctCount} / {answeredCount}
          </p>
          <p className="text-ink/60 dark:text-white/60 mb-2">Questions answered correctly</p>
          <p className="text-caption text-ink/50 dark:text-white/50 mb-8">
            {skippedCount > 0 ? `${skippedCount} skipped · ` : ''}Time {formatClock(elapsed)}
          </p>
          {skippedCount > 0 && (
            <button
              type="button"
              onClick={() => goTo(statuses.findIndex((st) => st !== 'correct' && st !== 'wrong'))}
              className="block w-full mb-3 px-6 py-3 rounded-md border border-hairline-cool dark:border-hairline-violet text-ink-deep dark:text-white font-ui text-sm font-bold uppercase tracking-[0.2px] hover:border-violet dark:hover:border-lime transition"
            >
              Review skipped
            </button>
          )}
          <Link
            to="/exams"
            className="inline-block px-6 py-3 rounded-md bg-primary dark:bg-lime dark:text-ink-deep text-white font-ui text-sm font-bold uppercase tracking-[0.2px] hover:bg-ink-press dark:hover:bg-lime dark:hover:brightness-95 transition"
          >
            Practice Another Chapter
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div data-theme-scope className="bg-white dark:bg-canvas-dark min-h-screen px-4 py-10">
      <div className="max-w-xl lg:max-w-[1040px] mx-auto lg:flex lg:gap-8">
        <div className="flex-1 min-w-0 max-w-xl mx-auto lg:max-w-none lg:mx-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={pause}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-hairline-cool dark:border-hairline-violet text-caption font-medium text-ink/70 dark:text-white/70 hover:border-violet dark:hover:border-lime hover:text-ink dark:hover:text-white transition"
                aria-label="Pause"
              >
                <Pause size={14} /> Pause
              </button>
              <ThemeToggle />
            </div>
            <BouncingBallTimer seconds={elapsed} paused={paused} runKey={runKey} />
            <span className="hidden lg:inline text-caption font-medium text-ink/60 dark:text-white/60 tabular-nums">
              {currentIndex + 1} / {questions.length}
            </span>
            <QuestionNavButton current={currentIndex} total={questions.length} onClick={() => setNavOpen(true)} />
          </div>
          {!user && <p className="mb-4 rounded-md border border-lime/60 bg-lime/15 px-3 py-2 text-caption text-ink-deep dark:text-white">Guest practice: your answers are not saved. <Link to="/login" state={{ from: window.location.pathname }} className="font-bold text-violet-deep underline dark:text-lime">Sign in to save progress.</Link></p>}

          <FilterBar difficulty={difficulty} onDifficultyChange={setDifficulty} />

          <QuestionCard
            question={currentQuestion}
            selectedOption={shownOption}
            feedback={feedback}
            disabled={submitting}
            onSelect={setSelectedOption}
          />

          <div className="bg-white dark:bg-night rounded-xxl border border-hairline-cloud dark:border-hairline-violet p-6 mt-4">
            {error && <p className="text-caption text-red-600 dark:text-red-400 mb-2">{error}</p>}
            <FeedbackPanel result={feedback} />

            <div className={`${feedback || error ? 'mt-6 ' : ''}flex gap-3`}>
              {!feedback ? (
                <>
                  <button
                    type="button"
                    onClick={handleSkip}
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-md border border-hairline-cool dark:border-hairline-violet text-ink/70 dark:text-white/70 font-ui text-sm font-bold uppercase tracking-[0.2px] hover:border-violet dark:hover:border-lime hover:text-ink dark:hover:text-white transition disabled:opacity-40"
                  >
                    Skip <SkipForward size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={!selectedOption || submitting}
                    className="flex-1 py-3 rounded-md bg-primary dark:bg-lime dark:text-ink-deep text-white font-ui text-sm font-bold uppercase tracking-[0.2px] hover:bg-ink-press dark:hover:bg-lime dark:hover:brightness-95 transition disabled:opacity-40"
                  >
                    {submitting ? 'Checking...' : 'Submit Answer'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full py-3 rounded-md bg-primary dark:bg-lime dark:text-ink-deep text-white font-ui text-sm font-bold uppercase tracking-[0.2px] hover:bg-ink-press dark:hover:bg-lime dark:hover:brightness-95 transition"
                >
                  {isLastQuestion ? 'Finish' : 'Next Question'}
                </button>
              )}
            </div>
          </div>
        </div>

        <QuestionNavPanel
          statuses={statuses}
          current={currentIndex}
          onJump={goTo}
          footer={
            <p className="text-caption text-ink/60 dark:text-white/60">
              Score <span className="font-bold text-ink-deep dark:text-white">{correctCount}</span> / {answeredCount} answered
            </p>
          }
        />
      </div>

      <QuestionNavSheet
        open={navOpen && !paused}
        onClose={closeNav}
        statuses={statuses}
        current={currentIndex}
        onJump={goTo}
        footer={
          <p className="text-caption text-ink/60 dark:text-white/60">
            Score <span className="font-bold text-ink-deep dark:text-white">{correctCount}</span> / {answeredCount} answered
          </p>
        }
      />

      <PauseMenu
        open={paused}
        onResume={resume}
        onQuit={() => navigate('/exams')}
        stats={`Question ${currentIndex + 1} of ${questions.length} · ${correctCount} correct · ${formatClock(elapsed)}`}
      />
    </div>
  );
}
