export default function QuestionCard({ question, selectedOption, feedback, disabled, onSelect }) {
  if (!question) return null;

  return (
    <div className="bg-white dark:bg-night rounded-xxl border border-hairline-cloud dark:border-hairline-violet p-6">
      <p className="text-micro-cap font-semibold uppercase tracking-[0.25px] text-violet dark:text-[#b3a8ff] mb-3">
        {question.difficulty}
      </p>
      <p className="font-display font-medium text-heading-md text-ink-deep dark:text-white mb-6">
        {question.questionText}
      </p>

      <div className="space-y-3">
        {question.options.map((opt) => {
          const isSelected = selectedOption === opt.id;
          const isCorrectAnswer = feedback && opt.id === feedback.correctOption;
          const isWrongSelected = feedback && isSelected && !feedback.isCorrect;

          let optionStyle = 'border-hairline-cool dark:border-hairline-violet text-ink/80 dark:text-white/80 hover:border-violet dark:hover:border-lime';
          if (feedback) {
            if (isCorrectAnswer) {
              optionStyle = 'border-lime bg-lime/10 text-ink-deep dark:text-white font-medium';
            } else if (isWrongSelected) {
              optionStyle = 'border-pink bg-pink/10 text-ink-deep dark:text-white';
            } else {
              optionStyle = 'border-hairline-cloud dark:border-hairline-violet text-ink/40 dark:text-white/40';
            }
          } else if (isSelected) {
            optionStyle = 'border-violet bg-violet/10 dark:bg-violet/30 text-ink-deep dark:text-white font-medium';
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={disabled || !!feedback}
              onClick={() => onSelect(opt.id)}
              className={`w-full text-left px-4 py-3 rounded-md border font-code text-[15px] transition ${optionStyle}`}
            >
              <span className="font-code opacity-60 mr-2">{opt.id}.</span>
              {opt.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
