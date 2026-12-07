/**
 * A ring of rudraksha beads drawn in SVG, with the meru (guru) bead and tassel at the bottom.
 * Beads already counted turn gold; the last counted bead has a bright ring.
 * Counting starts next to the meru and goes round without crossing it, like a real mala.
 *
 * Drawing only: the page wraps it in the button that counts.
 */

interface RudrakshaMalaProps {
  /** beads in the mala (108, 54, 27, 21 or 11) */
  total: number
  /** beads counted so far (0..total) */
  count: number
}

const CX = 160
const CY = 158
const R = 128

export default function RudrakshaMala({ total, count }: RudrakshaMalaProps) {
  // The meru takes about two bead places at the bottom; the beads share the rest of the circle
  const step = (2 * Math.PI) / (total + 2)
  const beadR = Math.min(13, ((2 * Math.PI * R) / (total + 2)) * 0.43)
  const meruR = Math.max(beadR * 1.6, 8)
  const tasselTop = CY + R + meruR

  const beads = []
  for (let i = 0; i < total; i++) {
    // 0 = bottom; going round to the right, up, and back down the left
    const a = (i + 1.5) * step
    const x = CX + R * Math.sin(a)
    const y = CY + R * Math.cos(a)
    const counted = i < count
    const current = i === count - 1
    beads.push(
      <circle
        key={i}
        cx={x.toFixed(2)}
        cy={y.toFixed(2)}
        r={beadR.toFixed(2)}
        fill={counted ? 'url(#rk-gold)' : 'url(#rk-bead)'}
        stroke={current ? '#ffd700' : counted ? '#a06808' : '#3b1d0e'}
        strokeWidth={current ? Math.max(2, beadR * 0.35) : 0.6}
        className="motion-safe:transition-colors motion-safe:duration-150"
      />,
    )
  }

  return (
    <svg viewBox="0 0 320 340" className="h-auto w-full" aria-hidden="true" focusable="false">
      <defs>
        {/* Rudraksha: warm brown, lighter where the light falls */}
        <radialGradient id="rk-bead" cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#b9733f" />
          <stop offset="55%" stopColor="#7a3b1c" />
          <stop offset="100%" stopColor="#4a220f" />
        </radialGradient>
        <radialGradient id="rk-gold" cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#fff1b8" />
          <stop offset="50%" stopColor="#f0b429" />
          <stop offset="100%" stopColor="#a06808" />
        </radialGradient>
        <radialGradient id="rk-meru" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#c98a52" />
          <stop offset="60%" stopColor="#6b2f14" />
          <stop offset="100%" stopColor="#3b1a0b" />
        </radialGradient>
      </defs>

      {/* the thread */}
      <circle cx={CX} cy={CY} r={R} fill="none" stroke="#a06808" strokeOpacity="0.45" strokeWidth="1.5" />

      {beads}

      {/* tassel under the meru */}
      <g stroke="#6b2020" strokeWidth="2" strokeLinecap="round">
        {[-9, -5, -1.5, 1.5, 5, 9].map((dx) => (
          <line key={dx} x1={CX} y1={tasselTop} x2={CX + dx} y2={tasselTop + 26} />
        ))}
      </g>
      <rect x={CX - 6} y={tasselTop - 1} width="12" height="6" rx="2" fill="#d4a017" />

      {/* meru (guru) bead */}
      <circle cx={CX} cy={CY + R} r={meruR} fill="url(#rk-meru)" stroke="#d4a017" strokeWidth="1.5" />
    </svg>
  )
}
