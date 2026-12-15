import { Link, useParams } from 'react-router-dom';
import usePageMeta from '../hooks/usePageMeta';

const EXAMS = {
  'class-10': {
    name: 'Class 10',
    heading: 'Class 10 Previous Year Questions and Mock Tests',
    title: 'Class 10 Previous Year Questions and Mock Tests',
    description:
      'Practice Class 10 previous-year questions with instant feedback, mock tests and a mistake notebook. Free to start — sign in to solve.',
    intro:
      'Class 10 is the foundation layer for your board exams. Learnium turns every chapter into interactive previous-year questions with instant feedback, so you know what you remember and what you still need to revise.',
    subjects: ['Physics', 'Chemistry', 'Mathematics', 'Social Science'],
    questionTypes: [
      'Previous-year multiple-choice questions',
      'Mock tests',
      'Instant feedback on every attempt',
    ],
  },
  'class-12': {
    name: 'Class 12',
    heading: 'Class 12 Previous Year Questions and Mock Tests',
    title: 'Class 12 Previous Year Questions and Mock Tests',
    description:
      'Practice Class 12 previous-year questions with instant feedback, mock tests and a mistake notebook. Free to start — sign in to solve.',
    intro:
      'Class 12 is where board-exam patterns matter most. Learnium gives you the Class 12 syllabus — Physics, Chemistry, Mathematics and English — with previous-year questions and mock tests for each.',
    subjects: ['Physics', 'Chemistry', 'Mathematics', 'English'],
    questionTypes: [
      'Previous-year multiple-choice questions',
      'Mock tests',
      'Instant feedback on every attempt',
    ],
  },
  cuet: {
    name: 'CUET',
    heading: 'CUET Previous Year Questions',
    title: 'CUET Previous Year Questions',
    description:
      'Practice CUET previous-year questions for Class 10/12 level with instant feedback and mock tests. Free to start — sign in to solve.',
    intro:
      'CUET preparation is exam-pattern driven. Learnium helps you build speed and accuracy on CUET-style questions across the science subjects before the actual exam.',
    subjects: ['Physics', 'Chemistry', 'Biology', 'Mathematics'],
    questionTypes: [
      'Previous-year multiple-choice questions',
      'Mock tests',
      'Instant feedback on every attempt',
    ],
  },
};

export default function ExamLanding() {
  const { exam } = useParams();
  const data = EXAMS[exam] || null;

  usePageMeta({
    title: data ? data.title : 'Previous year questions',
    description: data ? data.description : 'Practice previous year questions for Class 10, 12 and CUET.',
    path: data ? `/exams/${exam}` : '/exams',
  });

  if (!data) {
    return (
      <div className="bg-white min-h-screen px-6 py-10">
        <div className="max-w-2xl mx-auto">
          <p className="text-body-md text-ink/60">
            Unknown exam. <Link to="/exams" className="text-violet font-medium">Back to exams</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <Link
          to="/exams"
          className="inline-flex items-center gap-2 text-caption text-ink/60 hover:text-ink"
        >
          ← All exams
        </Link>

        <div className="mt-6">
          <span className="inline-flex items-center gap-2 rounded-xs border border-violet/30 bg-violet/10 px-2 py-1 text-micro-cap font-semibold uppercase tracking-wide text-violet">
            {data.name}
          </span>
          <h1 className="mt-4 font-display font-medium text-heading-xl text-ink-deep">
            {data.heading}
          </h1>
          <p className="mt-2 text-body-md text-ink/60">{data.intro}</p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-hairline-cloud p-6">
            <p className="text-micro-cap font-semibold uppercase tracking-[0.15em] text-ink/40 mb-3">
              Subjects
            </p>
            <ul className="space-y-2">
              {data.subjects.map((s) => (
                <li key={s} className="flex gap-2 text-body-md text-ink/70">
                  <span className="text-ink/40">·</span> {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-hairline-cloud p-6">
            <p className="text-micro-cap font-semibold uppercase tracking-[0.15em] text-ink/40 mb-3">
              Question types
            </p>
            <ul className="space-y-2">
              {data.questionTypes.map((t) => (
                <li key={t} className="flex gap-2 text-body-md text-ink/70">
                  <span className="text-ink/40">·</span> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-8 text-body-md text-ink/70">
          Every question comes with instant feedback, and wrong answers are saved to your mistake
          notebook. Practice free — sign in or create a free account to start solving and save
          your progress.
        </p>

        <Link
          to="/exams"
          className="mt-8 inline-flex items-center justify-center bg-lime text-ink-deep font-ui text-sm font-bold uppercase tracking-[0.2px] px-7 py-3.5 rounded-md hover:brightness-95 transition"
        >
          Start practicing
        </Link>
      </div>
    </div>
  );
}
