import { useEffect } from 'react';

// Shared behaviour for in-quiz overlays (lightbox, report dialog):
// - Esc closes the overlay instead of reaching the quiz's P/Esc pause shortcut
//   (capture phase + stopImmediatePropagation, same as QuestionNavSheet).
// - P is swallowed too, so typing "p" in a text box doesn't pause the quiz.
// - extra keys (e.g. arrows) can be handled via `onKey`.
// - Body scroll is locked while open.
export default function useOverlayKeys(open, onClose, onKey) {
  useEffect(() => {
    if (!open) return undefined;
    function handler(e) {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onClose();
        return;
      }
      if (e.key === 'p' || e.key === 'P') e.stopImmediatePropagation();
      if (onKey) onKey(e);
    }
    window.addEventListener('keydown', handler, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler, true);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, onKey]);
}
