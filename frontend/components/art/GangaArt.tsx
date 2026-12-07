/**
 * Maa Ganga at sunrise: ghat steps, temples, the river and floating diyas.
 * Drawn in SVG (640 x 360, 16:9) until the owner picks a real photo. Decoration only.
 * See graphics/CREDITS.md.
 */

/** Floating diya on a leaf: x, y, size */
const DIYAS: [number, number, number][] = [
  [318, 262, 1],
  [380, 300, 1.25],
  [470, 276, 1.05],
  [540, 322, 1.4],
  [600, 268, 0.9],
  [430, 336, 1.5],
]

export default function GangaArt({ className = '' }: { className?: string }) {
  // Edge of the ghat: x at a given height
  const edge = (y: number) => 214 + ((y - 196) * 46) / 164
  const steps = [208, 222, 238, 256, 276, 298, 322, 348]
  return (
    <svg viewBox="0 0 640 360" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c3cde8" />
          <stop offset="45%" stopColor="#f7dcb4" />
          <stop offset="100%" stopColor="#f4a35f" />
        </linearGradient>
        <radialGradient id="gg-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6d0" />
          <stop offset="100%" stopColor="#ffcf5c" />
        </radialGradient>
        <radialGradient id="gg-sunglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe08a" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#ffe08a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gg-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2b06a" />
          <stop offset="35%" stopColor="#8aa7bf" />
          <stop offset="100%" stopColor="#3a6488" />
        </linearGradient>
        <radialGradient id="gg-flame" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd36b" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffd36b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gg-ghat" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#b98a5c" />
          <stop offset="100%" stopColor="#d6aa78" />
        </linearGradient>
      </defs>

      <rect width="640" height="214" fill="url(#gg-sky)" />
      <circle cx="452" cy="210" r="110" fill="url(#gg-sunglow)" />
      <circle cx="452" cy="212" r="44" fill="url(#gg-sun)" />

      {/* birds */}
      <g fill="none" stroke="#7a4a4a" strokeWidth="2" strokeLinecap="round" opacity="0.7">
        <path d="M352 92 q7 -7 14 0 q7 -7 14 0" />
        <path d="M392 72 q5 -5 10 0 q5 -5 10 0" />
        <path d="M330 120 q5 -5 10 0 q5 -5 10 0" />
      </g>

      {/* far bank */}
      <path d="M240 212 Q300 198 360 206 Q420 194 500 204 Q570 196 640 204 L640 216 L240 216 Z" fill="#b08aa2" opacity="0.65" />
      <path d="M300 214 Q360 206 420 212 Q500 204 580 212 L640 210 L640 218 L300 218 Z" fill="#94708a" opacity="0.6" />

      {/* river */}
      <rect y="214" width="640" height="146" fill="url(#gg-water)" />
      <g fill="#fff1c1">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect
            key={i}
            x={452 - (40 - i * 3) / 2 + (i % 2 ? 6 : -6)}
            y={222 + i * 15}
            width={40 - i * 3}
            height="3"
            rx="1.5"
            opacity={0.85 - i * 0.09}
          />
        ))}
      </g>
      <g stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round">
        <path d="M290 240 h40" />
        <path d="M560 252 h50" />
        <path d="M320 320 h36" />
        <path d="M580 344 h40" />
      </g>

      {/* ghat steps going down into the water */}
      <path d={`M0 196 L214 196 L${edge(360)} 360 L0 360 Z`} fill="url(#gg-ghat)" />
      <g stroke="#9a6d43" strokeWidth="2">
        {steps.map((y) => (
          <line key={y} x1="0" y1={y} x2={edge(y)} y2={y} />
        ))}
      </g>
      <g stroke="#e8c497" strokeWidth="1.2" opacity="0.8">
        {steps.map((y) => (
          <line key={y} x1="0" y1={y + 2} x2={edge(y + 2)} y2={y + 2} />
        ))}
      </g>

      {/* temples and a chhatri on the ghat */}
      <g fill="#7a2e1f">
        <path d="M26 196 L26 150 Q30 108 60 86 Q90 108 94 150 L94 196 Z" />
        <rect x="18" y="186" width="84" height="10" />
        <path d="M112 196 L112 166 Q116 140 134 128 Q152 140 156 166 L156 196 Z" />
        <path d="M174 196 L174 172 L170 172 Q186 150 202 172 L198 172 L198 196 Z" />
      </g>
      <circle cx="60" cy="82" r="4.5" fill="#d4a017" />
      <circle cx="134" cy="124" r="3.5" fill="#d4a017" />
      <path d="M60 78 L60 54" stroke="#5a1f14" strokeWidth="2" />
      <path d="M60 54 L78 60 L60 66 Z" fill="#f08a1c" />
      <path d="M134 120 L134 104" stroke="#5a1f14" strokeWidth="2" />
      <path d="M134 104 L146 108 L134 112 Z" fill="#f08a1c" />
      {/* lamps lit on the ghat */}
      {[40, 80, 128, 186].map((x) => (
        <g key={x}>
          <circle cx={x} cy="200" r="8" fill="url(#gg-flame)" />
          <circle cx={x} cy="200" r="2.2" fill="#fff1b0" />
        </g>
      ))}

      {/* diyas floating on the river */}
      {DIYAS.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <circle cx="0" cy="-8" r="16" fill="url(#gg-flame)" />
          <path d="M-12 0 Q0 7 12 0 Q6 -4 0 -4 Q-6 -4 -12 0 Z" fill="#3f7a35" />
          <path d="M-6 -3 Q0 1 6 -3 L5 -6 L-5 -6 Z" fill="#b5542a" />
          <path d="M0 -15 Q4 -9 0 -6 Q-4 -9 0 -15 Z" fill="#ffd36b" />
          <path d="M-10 4 h20" stroke="#ffe6a8" strokeOpacity="0.5" strokeWidth="1" />
        </g>
      ))}
    </svg>
  )
}
