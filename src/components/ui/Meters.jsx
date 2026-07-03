export function ProgressRing({ value, max, size = 72, stroke = 6, color = 'var(--color-accent)' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / (max || 1), 1);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} role="img" aria-label={`${Math.round(pct * 100)} percent complete`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-border)" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - pct)}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(.4,0,.2,1)' }}
      />
    </svg>
  );
}

export function Bar({ value, max, color = 'var(--color-accent)', h = 7 }) {
  const pct = Math.min((value / (max || 1)) * 100, 100);
  return (
    <div className="bar-track" style={{ height: h }} role="img" aria-label={`${Math.round(pct)} percent`}>
      <div className="bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export function Badge({ color, children }) {
  return (
    <span className="badge" style={{ background: `${color}22`, color }}>
      {children}
    </span>
  );
}
