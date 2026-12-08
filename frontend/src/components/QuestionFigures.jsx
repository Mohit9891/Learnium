import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, Images, X } from 'lucide-react';
import useOverlayKeys from '../hooks/useOverlayKeys';

function BrokenImage({ className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-1.5 text-ink/40 dark:text-white/40 text-caption ${className}`}
      role="img"
      aria-label="Image unavailable"
    >
      <ImageOff size={22} />
      Image unavailable
    </div>
  );
}

function Lightbox({ figures, index, broken, onBroken, onClose, onIndex }) {
  const closeRef = useRef(null);
  const fig = figures[index];
  const many = figures.length > 1;
  const prev = useCallback(() => onIndex((index - 1 + figures.length) % figures.length), [index, figures.length, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % figures.length), [index, figures.length, onIndex]);
  const onKey = useCallback(
    (e) => {
      if (!many) return;
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    },
    [many, prev, next]
  );
  useOverlayKeys(true, onClose, onKey);
  useEffect(() => closeRef.current?.focus(), []);

  // Swipe left/right on phones.
  const touch = useRef(null);
  function onTouchStart(e) {
    touch.current = e.touches[0].clientX;
  }
  function onTouchEnd(e) {
    if (touch.current === null || !many) return;
    const dx = e.changedTouches[0].clientX - touch.current;
    touch.current = null;
    if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`Figure ${index + 1} of ${figures.length}`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close figure"
        onClick={onClose}
        className="lm-fade absolute inset-0 w-full h-full bg-black/85 cursor-default"
      />
      <div className="relative flex items-center justify-between gap-3 px-4 py-3 text-white pointer-events-none">
        <p className="font-display font-semibold text-sm">
          Figure {index + 1}
          {many && <span className="text-white/60 font-normal"> of {figures.length}</span>}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="pointer-events-auto w-10 h-10 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
        >
          <X size={20} />
        </button>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center px-3 sm:px-16 pointer-events-none">
        {broken[index] ? (
          <BrokenImage className="pointer-events-auto bg-white/5 rounded-lg w-full max-w-md aspect-[4/3] text-white/60" />
        ) : (
          <img
            key={fig.url}
            src={fig.url}
            alt={fig.alt || fig.caption || `Figure ${index + 1}`}
            onError={() => onBroken(index)}
            className="pointer-events-auto max-w-full max-h-full object-contain rounded-md bg-white shadow-2xl"
          />
        )}
        {many && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous figure"
              className="pointer-events-auto absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center rounded-full bg-black/50 sm:bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next figure"
              className="pointer-events-auto absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center rounded-full bg-black/50 sm:bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>

      <div className="relative px-4 py-4 text-center text-white/85 text-sm min-h-[3.5rem] pointer-events-none">
        {fig.caption}
      </div>
    </div>
  );
}

// "Figures" section shown between the question text and the options.
// Thumbnails open a full-screen lightbox (next/prev, Esc, swipe).
export default function QuestionFigures({ figures }) {
  const list = (figures || []).filter((f) => f && f.url);
  const [open, setOpen] = useState(null);
  const [broken, setBroken] = useState({});
  const key = list.map((f) => f.url).join('|');

  // New question → reset state.
  useEffect(() => {
    setOpen(null);
    setBroken({});
  }, [key]);

  const markBroken = useCallback((i) => setBroken((b) => ({ ...b, [i]: true })), []);
  const close = useCallback(() => setOpen(null), []);

  if (!list.length) return null;
  const single = list.length === 1;

  return (
    <section className="mb-6" aria-label="Figures">
      <p className="flex items-center gap-1.5 text-micro-cap font-semibold uppercase tracking-[0.25px] text-ink/50 dark:text-white/50 mb-2.5">
        <Images size={13} /> {single ? 'Figure' : `Figures (${list.length})`}
      </p>
      <div className={single ? '' : 'grid grid-cols-2 sm:grid-cols-3 gap-3'}>
        {list.map((fig, i) => (
          <figure key={`${fig.url}-${i}`} className="min-w-0">
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open figure ${i + 1}${fig.caption ? `: ${fig.caption}` : ''}`}
              className={`group block w-full overflow-hidden rounded-lg border border-hairline-cloud dark:border-hairline-violet bg-white dark:bg-white/[0.04] hover:border-violet dark:hover:border-lime transition cursor-zoom-in ${
                single ? 'max-w-lg' : ''
              }`}
            >
              {broken[i] ? (
                <BrokenImage className={single ? 'h-48' : 'aspect-[4/3]'} />
              ) : (
                <img
                  src={fig.url}
                  alt={fig.alt || fig.caption || `Figure ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                  onError={() => markBroken(i)}
                  className={`w-full object-contain bg-white transition group-hover:scale-[1.02] ${
                    single ? 'max-h-80' : 'aspect-[4/3]'
                  }`}
                />
              )}
            </button>
            <figcaption className="mt-1.5 text-caption text-ink/60 dark:text-white/60 leading-snug">
              <span className="font-semibold text-ink/80 dark:text-white/80">Figure {i + 1}</span>
              {fig.caption && <span className="line-clamp-2"> {fig.caption}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      {open !== null && (
        <Lightbox figures={list} index={open} broken={broken} onBroken={markBroken} onClose={close} onIndex={setOpen} />
      )}
    </section>
  );
}
