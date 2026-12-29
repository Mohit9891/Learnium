import { useEffect, useRef, useState } from 'react';
import { physicsDecks } from '../content/flashcards';
import usePageMeta from '../hooks/usePageMeta';
import './Flashcards.css';

export default function Flashcards() {
  usePageMeta({ title: 'Class 12 Physics flashcards', description: 'Review Class 12 Physics one chapter at a time with tap-to-reveal flashcards.', path: '/flashcards', noindex: true });
  const [chapterId, setChapterId] = useState('current-electricity');
  const [chapterMarks, setChapterMarks] = useState({});
  const deck = physicsDecks.find(({ id }) => id === chapterId);
  const marks = chapterMarks[chapterId] ?? {};
  const known = Object.values(marks).filter((mark) => mark === 'known').length;

  return (
    <section className="flashcards" aria-label="Highlighter flashcards">
      <div className="flashcards-wrap">
        <header className="flashcards-header">
          <h1>{deck.title}</h1>
          <span role="status">{known} of {deck.cards.length} known</span>
        </header>
        <label className="flashcards-chapter">
          Class 12 Physics chapter
          <select value={chapterId} onChange={(event) => setChapterId(event.target.value)}>
            {physicsDecks.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
        <FlashcardDeck
          key={chapterId}
          cards={deck.cards}
          marks={marks}
          finished={known === deck.cards.length}
          setMarks={(updated) => setChapterMarks((previous) => ({ ...previous, [chapterId]: updated }))}
        />
      </div>
    </section>
  );
}

function FlashcardDeck({ cards, marks, finished, setMarks }) {
  const fanRadius = Math.floor(cards.length / 2);
  const [at, setAt] = useState(() => Math.max(0, cards.findIndex(({ id }) => marks[id] !== 'known')));
  const [open, setOpen] = useState({});
  const [miss, setMiss] = useState({});
  const heading = useRef(null);
  const focusNext = useRef(false);
  const current = cards[at];
  const ready = current.parts.every((part, index) => typeof part === 'string' || open[index]);

  useEffect(() => {
    if (focusNext.current) {
      heading.current?.focus();
      focusNext.current = false;
    }
  }, [at, finished, open]);

  function pick(index) {
    focusNext.current = true;
    setAt(index);
    setOpen({});
    setMiss({});
  }
  function next() {
    const updated = { ...marks, [current.id]: Object.values(miss).some(Boolean) ? 'review' : 'known' };
    setMarks(updated);
    for (let offset = 1; offset <= cards.length; offset++) {
      const index = (at + offset) % cards.length;
      if (updated[cards[index].id] !== 'known') { pick(index); return; }
    }
    focusNext.current = true;
  }
  function restart() { setMarks({}); pick(0); }

  return finished ? (
    <div className="flashcards-finish">
      <h2 ref={heading} tabIndex={-1}>{cards.length === 7 ? 'All seven, from memory' : 'All cards, from memory'}</h2>
      <p>You marked every card as known.</p>
      <button onClick={restart}>Go again</button>
    </div>
  ) : (
    <>
      <div className="flashcards-stage" style={{ '--fan-radius': fanRadius }}>
        {cards.map((card, index) => {
          const distance = ((index - at + fanRadius + cards.length) % cards.length) - fanRadius;
          const active = distance === 0;
          const mark = marks[card.id];
          return (
            <article
              key={card.id}
              className="flashcards-leaf"
              data-state={active ? 'active' : mark}
              style={{ '--distance': distance, '--card-index': index, zIndex: cards.length - Math.abs(distance) }}
            >
              {!active ? (
                <button
                  className="flashcards-tab"
                  data-side={distance < 0 ? 'left' : 'right'}
                  aria-label={`${card.name}, ${mark === 'known' ? 'known' : mark === 'review' ? 'to see again' : 'new'}`}
                  onClick={() => pick(index)}
                >
                  <span>{card.name}</span>
                </button>
              ) : (
                <div className="flashcards-face">
                  <h2 ref={heading} tabIndex={-1}>{card.name}</h2>
                  <p className="flashcards-line">
                    {card.parts.map((part, partIndex) => {
                      if (typeof part === 'string') return <span key={partIndex}>{part}</span>;
                      const revealed = Boolean(open[partIndex]);
                      const missed = Boolean(miss[partIndex]);
                      return (
                        <span className="flashcards-answer" key={partIndex}>
                          <button
                            className="flashcards-word"
                            data-revealed={revealed}
                            aria-label={revealed ? `Mark ${part.word} as missed` : 'Hidden word, tap to show'}
                            aria-pressed={revealed ? missed : undefined}
                            onClick={() => revealed
                              ? setMiss((previous) => ({ ...previous, [partIndex]: !previous[partIndex] }))
                              : setOpen((previous) => ({ ...previous, [partIndex]: true }))}
                          >
                            <span aria-hidden={!revealed}>{part.word}</span>
                          </button>
                          {part.after}
                        </span>
                      );
                    })}
                  </p>
                  <div className="flashcards-actions">
                    <span aria-live="polite">{ready ? 'Tap any word you missed.' : 'Say each word, then tap to reveal.'}</span>
                    {ready && <button className="flashcards-next" onClick={next}>Next card</button>}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
      <div className="flashcards-controls">
        <label>Jump to card <select value={at} onChange={(event) => pick(Number(event.target.value))}>{cards.map((card, index) => <option key={card.id} value={index}>{card.name}{marks[card.id] === 'known' ? ' — known' : marks[card.id] === 'review' ? ' — review' : ''}</option>)}</select></label>
        <p>Pink: revisit · Lime: recalled<br />Progress is for this session only.</p>
      </div>
    </>
  );
}
