import { useState } from 'react';

export default function CoveredWord({ children, startOpen = false, onOpen, className = '' }) {
  const [open, setOpen] = useState(startOpen);
  const [touched, setTouched] = useState(false);
  return <button type="button" onClick={() => { setTouched(true); setOpen(!open); if (!open) onOpen?.(); }} aria-expanded={open} aria-label={open ? undefined : 'Hidden words, press to show'} className={`lm-word ${open ? 'lm-word-open' : ''} ${startOpen && !touched ? 'lm-word-intro' : ''} ${className}`}>
    <span aria-hidden={!open}>{children}</span>
  </button>;
}
