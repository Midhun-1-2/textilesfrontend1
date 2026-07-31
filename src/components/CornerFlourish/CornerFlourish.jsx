// Subtle gold quarter-mandala / paisley corner motif used to dress up the
// hero and trust-strip corners. Pass a className to position + rotate it.
export default function CornerFlourish({ className }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <g fill="none" stroke="var(--gold)" strokeWidth="1">
        <path d="M4 40C4 20 20 4 40 4" strokeDasharray="2 4" />
        <path d="M4 58C4 30 30 4 58 4" />
        <path d="M4 76C4 40 40 4 76 4" strokeDasharray="1 3" opacity="0.6" />
      </g>
      <path
        d="M8 30c10-4 18 4 14 14-3 7-12 8-16 2-3-5 0-13 2-16Z"
        fill="var(--gold)"
        opacity="0.75"
        transform="translate(2 2) rotate(20 15 35)"
      />
      <circle cx="10" cy="10" r="2.4" fill="var(--gold)" />
      <circle cx="24" cy="6" r="1.3" fill="var(--gold)" opacity="0.8" />
      <circle cx="6" cy="24" r="1.3" fill="var(--gold)" opacity="0.8" />
    </svg>
  );
}
