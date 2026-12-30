export default function CardFan({ cards, at, onPick, className = '', children }) {
  const n = cards.length;
  const left = Math.floor((n - 1) / 2);
  return <div className={`lm-fan ${className}`}>
    {cards.map((card, i) => {
      const d = ((i - at + left + n) % n) - left;
      const front = d === 0;
      const edge = `absolute inset-0 flex items-start rounded-[18px] px-[var(--fan-pad,16px)] py-6 font-display font-bold leading-tight ${d < 0 ? 'justify-start text-left' : 'justify-end text-right'}`;
      return <div key={card.id} className={`lm-leaf ${front ? 'bg-white text-ink' : card.tone}`} style={{ '--fan-d': d, zIndex: n - Math.abs(d) }}>
        {front ? children : card.locked ? <span aria-hidden="true" className={edge}><span className="lm-leaf-name">{card.name}</span></span> :
          <button type="button" aria-label={card.label} onClick={() => onPick(i)} className={`${edge} w-full cursor-pointer focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white`}><span className="lm-leaf-name">{card.name}</span></button>}
      </div>;
    })}
  </div>;
}
