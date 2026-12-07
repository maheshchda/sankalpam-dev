/**
 * Pictures for the Seva cards, drawn in SVG until real photos of our own seva are ready
 * (owner, 7 Dec 2026: "apne hisaab se photo laga diyo, main baad mein change kar dunga").
 * 4:3 drawings (320 x 240). Decoration only, so aria-hidden. See graphics/CREDITS.md.
 */

const svgProps = { viewBox: '0 0 320 240', 'aria-hidden': true, focusable: false } as const

/** Anna Seva: a meal served on a banana leaf */
export function AnnaSevaArt({ className = '' }: { className?: string }) {
  return (
    <svg {...svgProps} className={className}>
      <defs>
        <linearGradient id="as-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdf3dc" />
          <stop offset="100%" stopColor="#f6d9a6" />
        </linearGradient>
        <linearGradient id="as-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4fa046" />
          <stop offset="100%" stopColor="#2c6a2a" />
        </linearGradient>
      </defs>
      <rect width="320" height="240" fill="url(#as-bg)" />
      <circle cx="262" cy="52" r="70" fill="#ffe08a" fillOpacity="0.45" />
      <path d="M28 160 Q150 70 298 128 Q178 220 28 160 Z" fill="url(#as-leaf)" />
      <path d="M28 160 Q160 132 298 128" fill="none" stroke="#a9d69a" strokeWidth="2.5" />
      <g stroke="#3d8a37" strokeWidth="1.2" fill="none" opacity="0.7">
        {[70, 110, 150, 190, 230, 260].map((x) => (
          <path key={x} d={`M${x} ${158 - (x - 28) * 0.11} q10 -22 26 -34`} />
        ))}
      </g>
      {/* rice, dal, sabzi, roti and a laddoo */}
      <ellipse cx="148" cy="146" rx="36" ry="17" fill="#fffaf0" stroke="#eadcc0" strokeWidth="1.5" />
      <ellipse cx="148" cy="140" rx="24" ry="9" fill="#ffffff" />
      <circle cx="212" cy="134" r="17" fill="#8a5a00" />
      <circle cx="212" cy="133" r="13" fill="#f0b429" />
      <ellipse cx="96" cy="158" rx="20" ry="10" fill="#e07b24" />
      <circle cx="90" cy="155" r="3" fill="#7fb24a" />
      <circle cx="101" cy="160" r="2.5" fill="#7fb24a" />
      <circle cx="246" cy="158" r="19" fill="#e6bf85" stroke="#c99a5a" strokeWidth="1.5" />
      <circle cx="240" cy="153" r="2.4" fill="#b0773a" />
      <circle cx="252" cy="162" r="2" fill="#b0773a" />
      <circle cx="190" cy="168" r="9" fill="#f5a623" stroke="#d9861a" strokeWidth="1" />
      {/* steam */}
      <g fill="none" stroke="#c9a36b" strokeWidth="2.5" strokeLinecap="round" opacity="0.6">
        <path d="M136 118 q-6 -10 0 -20 q6 -10 0 -20" />
        <path d="M150 114 q-6 -10 0 -20 q6 -10 0 -20" />
        <path d="M164 118 q-6 -10 0 -20 q6 -10 0 -20" />
      </g>
    </svg>
  )
}

/** Swachhta Abhiyan: clean ghat steps by the river, a broom and a bin */
export function SwachhtaArt({ className = '' }: { className?: string }) {
  return (
    <svg {...svgProps} className={className}>
      <defs>
        <linearGradient id="sw-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdf6e6" />
          <stop offset="100%" stopColor="#fbe0ae" />
        </linearGradient>
        <linearGradient id="sw-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8fd0de" />
          <stop offset="100%" stopColor="#3b8fb0" />
        </linearGradient>
      </defs>
      <rect width="320" height="240" fill="url(#sw-sky)" />
      <circle cx="250" cy="46" r="22" fill="#ffd36b" />
      {/* a small temple at the top of the ghat */}
      <path d="M34 112 L34 84 Q38 58 56 46 Q74 58 78 84 L78 112 Z" fill="#c8860a" />
      <circle cx="56" cy="42" r="4" fill="#a06808" />
      <path d="M56 38 L56 20" stroke="#a06808" strokeWidth="2" />
      <path d="M56 20 L70 25 L56 30 Z" fill="#f08a1c" />
      {/* steps */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="0" y={112 + i * 11} width="320" height="11" fill={i % 2 ? '#e2c796' : '#eed7ab'} />
      ))}
      <rect x="0" y="178" width="320" height="62" fill="url(#sw-water)" />
      <g stroke="#ffffff" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round">
        <path d="M30 200 h40" />
        <path d="M120 214 h52" />
        <path d="M220 198 h34" />
        <path d="M250 222 h44" />
      </g>
      {/* broom */}
      <path d="M232 70 L196 150" stroke="#8a5a2b" strokeWidth="5" strokeLinecap="round" />
      <path d="M190 146 L206 152 L198 182 L170 172 Z" fill="#d9a441" />
      <g stroke="#b9822e" strokeWidth="1.3">
        <path d="M188 152 L178 172" />
        <path d="M194 154 L186 176" />
        <path d="M200 156 L194 179" />
      </g>
      {/* bin */}
      <path d="M262 124 L294 124 L290 172 L266 172 Z" fill="#2f7d4a" />
      <rect x="258" y="116" width="40" height="9" rx="3" fill="#256a3d" />
      <path d="M278 136 q-10 8 -2 20 q10 -6 2 -20 Z" fill="#bfe6c8" />
      {/* sparkles: it is clean */}
      <g fill="#ffffff">
        <path d="M110 128 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" />
        <path d="M150 146 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" />
        <path d="M88 156 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" />
      </g>
    </svg>
  )
}

/** Satsang: an open granth on a wooden stand, beside a lit diya */
export function SatsangArt({ className = '' }: { className?: string }) {
  return (
    <svg {...svgProps} className={className}>
      <defs>
        <radialGradient id="ss-bg" cx="70%" cy="40%" r="80%">
          <stop offset="0%" stopColor="#5a2418" />
          <stop offset="100%" stopColor="#2d1010" />
        </radialGradient>
        <radialGradient id="ss-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd36b" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#ffd36b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ss-flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7c2" />
          <stop offset="55%" stopColor="#f6c445" />
          <stop offset="100%" stopColor="#e0601f" />
        </linearGradient>
      </defs>
      <rect width="320" height="240" fill="url(#ss-bg)" />
      <g fill="#ffe7a0" opacity="0.6">
        <circle cx="40" cy="36" r="1.6" />
        <circle cx="96" cy="22" r="1.2" />
        <circle cx="150" cy="40" r="1.4" />
        <circle cx="200" cy="18" r="1.2" />
        <circle cx="290" cy="30" r="1.6" />
      </g>
      {/* rehal (book stand) */}
      <path d="M52 200 L140 128 L150 136 L66 210 Z" fill="#8a4b22" />
      <path d="M200 200 L112 128 L102 136 L186 210 Z" fill="#a35a2a" />
      {/* open granth */}
      <path d="M62 134 Q96 118 126 130 L126 168 Q96 156 62 172 Z" fill="#fbf3dc" />
      <path d="M190 134 Q156 118 126 130 L126 168 Q156 156 190 172 Z" fill="#f3e6c4" />
      <path d="M126 130 L126 168" stroke="#c9a46a" strokeWidth="2" />
      <g stroke="#c96a2a" strokeWidth="1.6" strokeLinecap="round" opacity="0.75">
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <path d={`M72 ${140 + i * 7} Q96 ${132 + i * 7} 118 ${138 + i * 7}`} fill="none" />
            <path d={`M134 ${138 + i * 7} Q156 ${132 + i * 7} 180 ${140 + i * 7}`} fill="none" />
          </g>
        ))}
      </g>
      {/* diya */}
      <circle cx="248" cy="150" r="56" fill="url(#ss-glow)" />
      <path d="M248 112 Q262 136 248 150 Q234 136 248 112 Z" fill="url(#ss-flame)" />
      <path d="M212 160 Q248 150 284 160 Q276 186 248 188 Q220 186 212 160 Z" fill="#b5542a" />
      <path d="M212 160 Q248 168 284 160" fill="none" stroke="#e08a4a" strokeWidth="2.5" />
      <ellipse cx="248" cy="194" rx="30" ry="4" fill="#000000" opacity="0.25" />
    </svg>
  )
}
