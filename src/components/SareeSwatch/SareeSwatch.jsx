function hash(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return h;
}

// On-brand fabric-drape illustration standing in for product photography —
// deterministic per id/colourway so it stays stable across renders, and
// fully self-contained (no network dependency, no unrelated stock content).
// A fractal-noise filter adds silk grain so it reads closer to photographed
// fabric than a flat vector gradient.
export default function SareeSwatch({ id = 'x', colors = ['#6b1e2b', '#a97e2f'], className, label }) {
  const h = hash(id);
  const uid = `sw-${id}`;
  const foldCount = 5 + (h % 3);
  const folds = Array.from({ length: foldCount }, (_, i) => {
    const x = 10 + i * (280 / foldCount) + ((h >> (i * 2)) % 14);
    const sway = 14 + ((h >> (i * 3)) % 22);
    const dir = i % 2 === 0 ? 1 : -1;
    return `M ${x} -10 C ${x + sway * dir} 140, ${x - sway * dir} 300, ${x} 420`;
  });
  const motifCount = 4;
  const motifOffset = h % 40;
  const grainSeed = (h % 60) + 1;
  const diamondCount = 24;

  return (
    <span className={`saree-photo ${className || ''}`} role="img" aria-label={label || 'Saree colourway preview'}>
      <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}-base`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colors[0]} />
            <stop offset="100%" stopColor={colors[1]} />
          </linearGradient>
          <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <filter id={`${uid}-grain`} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed={grainSeed} result="noise" />
            <feColorMatrix
              in="noise"
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0"
            />
          </filter>
        </defs>

        <rect width="300" height="400" fill={`url(#${uid}-base)`} />

        {/* drape folds */}
        <g opacity="0.28" stroke="#000000" strokeWidth="1.1" fill="none">
          {folds.map((d, i) => (
            <path key={`shadow-${i}`} d={d} />
          ))}
        </g>
        <g opacity="0.22" stroke="#ffffff" strokeWidth="1" fill="none" transform="translate(4,0)">
          {folds.map((d, i) => (
            <path key={`hi-${i}`} d={d} />
          ))}
        </g>

        <rect width="300" height="400" fill={`url(#${uid}-sheen)`} />

        {/* silk grain */}
        <rect width="300" height="400" filter={`url(#${uid}-grain)`} opacity="0.1" style={{ mixBlendMode: 'overlay' }} />

        {/* zari brocade border: dense diamond chain, not a plain line */}
        <g fill={colors[1]} opacity="0.85">
          <rect x="0" y="9" width="300" height="4" />
          <rect x="0" y="387" width="300" height="4" />
        </g>
        <g fill="#ffffff" opacity="0.55">
          {Array.from({ length: diamondCount }).map((_, i) => {
            const cx = (300 / diamondCount) * i + 300 / diamondCount / 2;
            return (
              <g key={i}>
                <rect x={cx - 3} y="16" width="6" height="6" transform={`rotate(45 ${cx} 19)`} />
                <rect x={cx - 3} y="378" width="6" height="6" transform={`rotate(45 ${cx} 381)`} />
              </g>
            );
          })}
        </g>

        {/* paisley motif row along the pallu */}
        <g fill="none" stroke="#ffffff" strokeWidth="1.1" opacity="0.65">
          {Array.from({ length: motifCount }).map((_, i) => {
            const cy = 60 + i * 90 + (motifOffset % 20);
            return (
              <path
                key={i}
                d={`M 250 ${cy} q 22 10 6 26 q -14 12 -28 -2 q -8 -14 8 -22 q 8 -4 14 -2 Z`}
              />
            );
          })}
        </g>

        <rect x="0" y="0" width="300" height="400" fill="#000000" opacity="0.05" />
      </svg>
    </span>
  );
}
