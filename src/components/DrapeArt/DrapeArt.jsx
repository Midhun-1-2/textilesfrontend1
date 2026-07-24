// Large-format companion to SareeSwatch — layered, draped-fabric artwork for
// hero/promo panels. Fully self-contained SVG, no external image requests.
function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export default function DrapeArt({ colors = ['#4c1420', '#a97e2f'], seed = 'drape', className }) {
  const uid = `drape-${seed}`;
  const grainSeed = (hash(seed) % 60) + 1;

  return (
    <svg
      className={`drape-art ${className || ''}`}
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={colors[0]} />
          <stop offset="100%" stopColor={colors[1]} />
        </linearGradient>
        <linearGradient id={`${uid}-fold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.32" />
          <stop offset="50%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="80%" cy="15%" r="60%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-grain`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed={grainSeed} result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0" />
        </filter>
      </defs>

      <rect width="800" height="600" fill={`url(#${uid}-bg)`} />
      <rect width="800" height="600" fill={`url(#${uid}-glow)`} />
      <rect width="800" height="600" filter={`url(#${uid}-grain)`} opacity="0.08" style={{ mixBlendMode: 'overlay' }} />

      {/* draped fabric panels, cascading diagonal folds */}
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 120 + i * 140;
        return (
          <path
            key={i}
            d={`M ${x} -40 C ${x + 90} 160, ${x - 70} 420, ${x + 40} 660`}
            stroke={`url(#${uid}-fold)`}
            strokeWidth="86"
            fill="none"
            opacity="0.55"
          />
        );
      })}

      {/* zari trim */}
      <g stroke={colors[1]} opacity="0.7">
        <path d="M -20 60 C 260 20, 540 20, 820 60" strokeWidth="2" fill="none" />
        <path d="M -20 540 C 260 580, 540 580, 820 540" strokeWidth="2" fill="none" />
      </g>

      {/* scattered paisley motifs */}
      <g fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.5">
        {[
          [640, 120],
          [700, 220],
          [610, 320],
          [690, 440],
        ].map(([cx, cy], i) => (
          <path
            key={i}
            transform={`translate(${cx} ${cy})`}
            d="M 0 0 q 34 16 8 40 q -22 18 -44 -4 q -12 -22 12 -34 q 12 -6 24 -2 Z"
          />
        ))}
      </g>
    </svg>
  );
}
