/**
 * A ring of rudraksha beads drawn in SVG, with the meru (guru) bead and a silk tassel at the bottom.
 * Beads already counted turn gold; the last counted bead glows.
 * Counting starts next to the meru and goes round without crossing it, like a real mala.
 *
 * Redrawn 8 Dec 2026 (owner: "mala ajeeb si hai thodi, aur achhe se bana saken"): the beads now sit
 * close together on the thread like a real mala, and each has the rudraksha's grooves running from
 * hole to hole. The light always falls from the top left, so the grooves turn with the thread but
 * the shine does not.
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
/** the drawing's height (viewBox) */
const H = 340

export default function RudrakshaMala({ total, count }: RudrakshaMalaProps) {
  // The meru takes about two bead places at the bottom; the beads share the rest of the circle
  const step = (2 * Math.PI) / (total + 2)
  // Nearly touching, as on a real mala (big beads for a short mala, but never huge)
  const beadR = Math.min(13, R * step * 0.49)
  const meruR = Math.min(16, Math.max(beadR * 1.7, 8.5))
  const meruY = CY + R + 2
  const capTop = meruY + meruR - 1
  const tasselTop = capTop + 5
  const tasselLen = Math.min(36, H - 2 - tasselTop)

  // The glow round the last counted bead, drawn under all the beads so it shines evenly on both sides
  const lastA = (count + 0.5) * step
  const halo =
    count > 0 ? (
      <circle
        cx={(CX + R * Math.sin(lastA)).toFixed(2)}
        cy={(CY + R * Math.cos(lastA)).toFixed(2)}
        r={(beadR * 2.4).toFixed(2)}
        fill="url(#rk-halo)"
      />
    ) : null

  const beads = []
  for (let i = 0; i < total; i++) {
    // 0 = bottom; going round to the right, up, and back down the left
    const a = (i + 1.5) * step
    const x = CX + R * Math.sin(a)
    const y = CY + R * Math.cos(a)
    // the thread runs along the circle here, and the grooves run along the thread
    const turn = (-a * 180) / Math.PI
    const counted = i < count
    const current = i === count - 1
    beads.push(
      <g key={i}>
        <circle
          cx={x.toFixed(2)}
          cy={y.toFixed(2)}
          r={beadR.toFixed(2)}
          fill={counted ? 'url(#rk-gold)' : 'url(#rk-bead)'}
          stroke={current ? '#ffd700' : counted ? '#8a5a06' : '#2e1408'}
          strokeWidth={current ? Math.max(1.4, beadR * 0.28) : 0.5}
          className="motion-safe:transition-colors motion-safe:duration-150"
        />
        <use
          href="#rk-grooves"
          transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(1)}) scale(${(beadR / 10).toFixed(3)})`}
          color={counted ? '#7a4a06' : '#2a1206'}
        />
      </g>,
    )
  }

  return (
    <svg viewBox={`0 0 320 ${H}`} className="h-auto w-full" aria-hidden="true" focusable="false">
      <defs>
        {/* Rudraksha: warm reddish brown, lighter where the light falls */}
        <radialGradient id="rk-bead" cx="34%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#c8844a" />
          <stop offset="45%" stopColor="#8a4321" />
          <stop offset="100%" stopColor="#3f1c0c" />
        </radialGradient>
        <radialGradient id="rk-gold" cx="34%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#fff3c4" />
          <stop offset="45%" stopColor="#f0b429" />
          <stop offset="100%" stopColor="#9a6206" />
        </radialGradient>
        <radialGradient id="rk-halo">
          <stop offset="0%" stopColor="#ffd75e" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#f0b429" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#f0b429" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rk-silk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8f1d1d" />
          <stop offset="100%" stopColor="#5e1010" />
        </linearGradient>
        <linearGradient id="rk-brass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a87a12" />
          <stop offset="45%" stopColor="#f3d27a" />
          <stop offset="100%" stopColor="#a87a12" />
        </linearGradient>
        {/* The grooves of one bead, drawn at radius 10 along the x axis (hole to hole) */}
        <g id="rk-grooves" fill="none" stroke="currentColor" strokeLinecap="round" strokeOpacity="0.55">
          <path d="M-9.4 0 H9.4" strokeWidth="1.3" />
          <path d="M-8.8 -3.8 Q0 -5.6 8.8 -3.8" strokeWidth="1.1" />
          <path d="M-8.8 3.8 Q0 5.6 8.8 3.8" strokeWidth="1.1" />
          <path d="M-6.6 -7 Q0 -8.9 6.6 -7" strokeWidth="0.9" />
          <path d="M-6.6 7 Q0 8.9 6.6 7" strokeWidth="0.9" />
        </g>
      </defs>

      {/* the thread: deep red cotton, seen between the beads */}
      <circle cx={CX} cy={CY} r={R} fill="none" stroke="#7a1f1f" strokeOpacity="0.7" strokeWidth="1.4" />

      {halo}
      {beads}

      {/* tassel under the meru: a brass cap, a wrapped neck and silk threads */}
      <path
        d={`M${CX - 4} ${tasselTop} L${CX + 4} ${tasselTop} L${CX + 11} ${tasselTop + tasselLen} Q${CX} ${tasselTop + tasselLen + 3} ${CX - 11} ${tasselTop + tasselLen} Z`}
        fill="url(#rk-silk)"
      />
      <g stroke="#b83a3a" strokeOpacity="0.6" strokeWidth="0.8" strokeLinecap="round">
        {[-7, -3.5, 0, 3.5, 7].map((dx) => (
          <line
            key={dx}
            x1={CX + dx * 0.35}
            y1={tasselTop + 3}
            x2={CX + dx}
            y2={tasselTop + tasselLen - 1}
          />
        ))}
      </g>
      <rect x={CX - 5} y={tasselTop - 1} width="10" height="6" rx="1.5" fill="url(#rk-brass)" />
      <line x1={CX - 5} x2={CX + 5} y1={tasselTop + 2} y2={tasselTop + 2} stroke="#8a5a06" strokeWidth="0.6" />
      <path
        d={`M${CX - 6} ${capTop + 5} Q${CX} ${capTop - 4} ${CX + 6} ${capTop + 5} Z`}
        fill="url(#rk-brass)"
      />

      {/* meru (guru) bead: larger, its grooves upright because the thread goes down through it */}
      <circle cx={CX} cy={meruY} r={meruR} fill="url(#rk-bead)" stroke="#d4a017" strokeWidth="1.2" />
      <use
        href="#rk-grooves"
        transform={`translate(${CX} ${meruY}) rotate(90) scale(${(meruR / 10).toFixed(3)})`}
        color="#2a1206"
      />
    </svg>
  )
}
