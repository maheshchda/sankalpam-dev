/**
 * Rishi characters for the front pages, drawn in SVG (owner, 7 Dec 2026: yoga karte hue insaan,
 * aur "is type ke kuch character": a sage in saffron, hair tied up, beard, rudraksha mala, tilak).
 * Our own drawings in a flat vector style: internet pictures cannot be used (RULEBOOK Section 12).
 * The owner may swap them for artwork made from the prompts in docs/image-prompts.md.
 * Decoration only: every figure is aria-hidden.
 *
 * All poses share one body in a 400 x 420 box (centre x = 200), so the chakra points and the
 * banner's chakra can be placed on it exactly.
 */

export type RishiPose = 'dhyana' | 'jnana' | 'namaste' | 'reading'

export interface RishiProps {
  pose: RishiPose
  /** white hair and beard */
  elder?: boolean
  /** a woven mat under him */
  mat?: boolean
  /** soft light behind the head */
  halo?: boolean
  /** leave out the tilak (the chakra figure puts the Ajna point there) */
  noTilak?: boolean
  /** unique per drawing on a page, for the gradients */
  uid: string
}

const SKIN = '#d4956a'
const SKIN_SHADE = '#b97a50'
const SKIN_LIGHT = '#e6b089'
const ROBE = '#ee7d22'
const ROBE_SHADE = '#cf6216'
const ROBE_EDGE = '#f8b54a'
const BEAD = '#6b3a1e'
const BEAD_EDGE = '#3e2010'

type P = [number, number]

/** A point on a quadratic curve */
function q(p0: P, p1: P, p2: P, t: number): P {
  const u = 1 - t
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]
}

/** Rudraksha beads along a curve */
function Beads({ from, via, to, n, r }: { from: P; via: P; to: P; n: number; r: number }) {
  return (
    <g fill={BEAD} stroke={BEAD_EDGE} strokeWidth="1">
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = q(from, via, to, i / (n - 1))
        return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r} />
      })}
    </g>
  )
}

/** A short band of beads across an upper arm, a little below the shoulder */
function ArmBand({ from, to }: { from: P; to: P }) {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  const len = Math.hypot(dx, dy)
  const px = -dy / len
  const py = dx / len
  const cx = from[0] + dx * 0.4
  const cy = from[1] + dy * 0.4
  return (
    <g fill={BEAD} stroke={BEAD_EDGE} strokeWidth="0.8">
      {[-11, -5.5, 0, 5.5, 11].map((o) => (
        <circle key={o} cx={(cx + px * o).toFixed(1)} cy={(cy + py * o).toFixed(1)} r="3.2" />
      ))}
    </g>
  )
}

/** Upper arm and forearm of each pose: [shoulder, elbow, hand] for the left and right arm */
const ARMS: Record<RishiPose, { l: [P, P, P]; r: [P, P, P] }> = {
  jnana: { l: [[140, 200], [110, 272], [72, 318]], r: [[260, 200], [290, 272], [328, 318]] },
  dhyana: { l: [[140, 200], [120, 280], [184, 306]], r: [[260, 200], [280, 280], [216, 306]] },
  namaste: { l: [[140, 200], [128, 272], [190, 234]], r: [[260, 200], [272, 272], [210, 234]] },
  reading: { l: [[140, 200], [118, 274], [136, 306]], r: [[260, 200], [282, 274], [264, 306]] },
}

function Arm({ pts, robe }: { pts: [P, P, P]; robe: boolean }) {
  const [s, e, h] = pts
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${s[0]} ${s[1]} L${e[0]} ${e[1]} L${h[0]} ${h[1]}`} stroke={SKIN} strokeWidth="27" />
      {/* the robe covers the upper arm on his left side */}
      {robe && <path d={`M${s[0]} ${s[1]} L${e[0]} ${e[1]}`} stroke={ROBE} strokeWidth="31" />}
      {robe && <path d={`M${s[0]} ${s[1]} L${e[0]} ${e[1]}`} stroke={ROBE_SHADE} strokeWidth="3" strokeOpacity="0.5" />}
    </g>
  )
}

/** Open hand resting on the knee, thumb and first finger touching */
function JnanaHand({ x, y, flip }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx="0" cy="0" rx="17" ry="10" fill={SKIN} transform="rotate(18)" />
      <path d="M-14 2 Q-22 8 -26 4" stroke={SKIN} strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="-8" cy="-7" r="5" fill="none" stroke={SKIN_SHADE} strokeWidth="2.2" />
    </g>
  )
}

/** One sage. Returns a <g> in the 400 x 420 box; wrap it in an <svg>. */
export function RishiBody({ pose, elder = false, mat = false, halo = false, noTilak = false, uid }: RishiProps) {
  const hair = elder ? '#f3f1ec' : '#2a1b14'
  const hairShade = elder ? '#d3ccbf' : '#463026'
  const brow = elder ? '#cfc8bb' : '#2a1b14'
  const arms = ARMS[pose]
  const g = (name: string) => `${uid}-${name}`

  return (
    <g>
      <defs>
        <radialGradient id={g('halo')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbe9" />
          <stop offset="65%" stopColor="#ffeaa8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#f6c445" stopOpacity="0.15" />
        </radialGradient>
        <linearGradient id={g('robe')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f59a45" />
          <stop offset="100%" stopColor={ROBE} />
        </linearGradient>
        <linearGradient id={g('lap')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f39340" />
          <stop offset="100%" stopColor="#e2701c" />
        </linearGradient>
      </defs>

      {halo && (
        <g>
          <circle cx="200" cy="112" r="74" fill={`url(#${g('halo')})`} />
          <circle cx="200" cy="112" r="74" fill="none" stroke="#d4a017" strokeOpacity="0.6" strokeWidth="2" />
        </g>
      )}

      {/* mat or a soft shadow */}
      {mat ? (
        <g>
          <ellipse cx="200" cy="392" rx="184" ry="24" fill="#c9975a" stroke="#a5733a" strokeWidth="3" />
          <ellipse cx="200" cy="392" rx="166" ry="17" fill="none" stroke="#e5bf86" strokeWidth="2.5" strokeDasharray="5 5" />
          <ellipse cx="200" cy="392" rx="140" ry="12" fill="none" stroke="#a5733a" strokeOpacity="0.5" strokeWidth="1.5" />
        </g>
      ) : (
        <ellipse cx="200" cy="392" rx="160" ry="11" fill="#6b2020" fillOpacity="0.13" />
      )}

      {/* long hair, behind the shoulders */}
      <path d="M168 104 Q156 150 150 204 Q162 216 178 206 Q172 168 178 128 Z" fill={hair} />
      <path d="M232 104 Q244 150 250 204 Q238 216 222 206 Q228 168 222 128 Z" fill={hair} />

      {/* crossed legs under the dhoti */}
      <path
        d="M40 352 Q46 300 112 292 L200 298 L288 292 Q354 300 360 352 Q356 388 300 391 L200 385 L100 391 Q44 388 40 352 Z"
        fill={`url(#${g('lap')})`}
      />
      <g fill="none" stroke={ROBE_SHADE} strokeWidth="3" strokeLinecap="round" strokeOpacity="0.75">
        <path d="M72 342 Q122 322 182 334" />
        <path d="M328 342 Q278 322 218 334" />
        <path d="M92 372 Q150 360 194 370" />
        <path d="M308 372 Q250 360 206 370" />
      </g>
      {/* feet resting on the thighs */}
      <ellipse cx="156" cy="336" rx="24" ry="10" fill={SKIN} transform="rotate(10 156 336)" />
      <ellipse cx="244" cy="336" rx="24" ry="10" fill={SKIN} transform="rotate(-10 244 336)" />
      <ellipse cx="160" cy="338" rx="14" ry="5" fill={SKIN_LIGHT} transform="rotate(10 160 338)" />
      <ellipse cx="240" cy="338" rx="14" ry="5" fill={SKIN_LIGHT} transform="rotate(-10 240 338)" />

      {/* body */}
      <path
        d="M134 188 Q150 175 186 172 L214 172 Q250 175 266 188 Q277 198 275 216 L268 302 L132 302 L125 216 Q123 198 134 188 Z"
        fill={SKIN}
      />
      <path d="M150 226 Q166 234 182 226" fill="none" stroke={SKIN_SHADE} strokeWidth="2.2" strokeLinecap="round" />

      {/* mala round the neck, under the beard */}
      <Beads from={[176, 176]} via={[196, 296]} to={[224, 176]} n={24} r={4.3} />

      {/* the upper cloth over his left shoulder, with a gold border */}
      <path
        d="M214 172 Q250 173 268 187 Q281 199 279 222 L277 306 L128 306 Q140 286 160 264 Q187 233 204 201 Q210 187 214 172 Z"
        fill={`url(#${g('robe')})`}
      />
      <g fill="none" strokeLinecap="round">
        <path d="M214 172 Q210 187 204 201 Q187 233 160 264 Q140 286 128 306" stroke={ROBE_EDGE} strokeWidth="4" />
        <path d="M262 198 Q238 238 200 292" stroke={ROBE_SHADE} strokeWidth="3" strokeOpacity="0.6" />
        <path d="M248 186 Q224 226 182 294" stroke={ROBE_SHADE} strokeWidth="2.5" strokeOpacity="0.45" />
        <path d="M130 302 Q200 314 270 302" stroke={ROBE_SHADE} strokeWidth="3" strokeOpacity="0.6" />
      </g>

      {/* arms */}
      <Arm pts={arms.l} robe={false} />
      <Arm pts={arms.r} robe />
      <ArmBand from={arms.l[0]} to={arms.l[1]} />

      {/* neck and head */}
      <path d="M186 146 L186 180 Q200 186 214 180 L214 146 Z" fill={SKIN_SHADE} />
      <ellipse cx="168" cy="122" rx="6" ry="10" fill={SKIN_SHADE} />
      <ellipse cx="232" cy="122" rx="6" ry="10" fill={SKIN_SHADE} />
      <ellipse cx="200" cy="118" rx="31" ry="38" fill={SKIN} />

      {/* hair on top, tied in a knot */}
      <path d="M168 122 Q164 78 200 74 Q236 78 232 122 Q227 98 200 94 Q173 98 168 122 Z" fill={hair} />
      <circle cx="200" cy="60" r="17" fill={hair} />
      <path d="M190 52 Q200 46 210 52" fill="none" stroke={hairShade} strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="200" cy="75" rx="11" ry="3.2" fill={hairShade} />

      {/* calm face: closed eyes, a gentle smile */}
      <g fill="none" strokeLinecap="round">
        <path d="M178 108 Q186 104 194 108" stroke={brow} strokeWidth="2.8" />
        <path d="M206 108 Q214 104 222 108" stroke={brow} strokeWidth="2.8" />
        <path d={pose === 'reading' ? 'M179 121 Q186 125 193 121' : 'M179 119 Q186 124 193 119'} stroke="#3a2216" strokeWidth="2.3" />
        <path d={pose === 'reading' ? 'M207 121 Q214 125 221 121' : 'M207 119 Q214 124 221 119'} stroke="#3a2216" strokeWidth="2.3" />
        <path d="M200 118 Q197 131 200 135 Q203 136 205 134" stroke={SKIN_SHADE} strokeWidth="1.8" />
      </g>
      <ellipse cx="183" cy="134" rx="6" ry="3.5" fill="#e98f7a" fillOpacity="0.35" />
      <ellipse cx="217" cy="134" rx="6" ry="3.5" fill="#e98f7a" fillOpacity="0.35" />
      {!noTilak && (
        <g>
          <ellipse cx="200" cy="99" rx="3" ry="6" fill="#f2c14e" />
          <circle cx="200" cy="100" r="3.2" fill="#d9302c" />
        </g>
      )}

      {/* beard and moustache */}
      <path
        d="M168 122 Q166 152 176 178 Q188 206 200 210 Q212 206 224 178 Q234 152 232 122 Q228 140 220 147 Q210 155 200 155 Q190 155 180 147 Q172 140 168 122 Z"
        fill={hair}
      />
      <g fill="none" stroke={hairShade} strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.8">
        <path d="M186 164 Q190 184 198 198" />
        <path d="M214 164 Q210 184 202 198" />
        <path d="M178 150 Q180 166 186 178" />
        <path d="M222 150 Q220 166 214 178" />
      </g>
      <path d="M195 150 Q200 153 205 150" fill="none" stroke="#9a4a36" strokeWidth="2" strokeLinecap="round" />
      <path d="M183 145 Q192 138 200 141 Q208 138 217 145 Q208 150 200 147 Q192 150 183 145 Z" fill={hair} />

      {/* hands, in front of everything */}
      {pose === 'jnana' && (
        <g>
          <JnanaHand x={70} y={322} />
          <JnanaHand x={330} y={322} flip />
        </g>
      )}
      {pose === 'dhyana' && (
        <g>
          <ellipse cx="200" cy="308" rx="28" ry="11" fill={SKIN} />
          <ellipse cx="200" cy="302" rx="22" ry="8" fill={SKIN_LIGHT} />
          <path d="M184 298 Q200 290 216 298" fill="none" stroke={SKIN_SHADE} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {pose === 'namaste' && (
        <g>
          <path d="M200 182 Q213 194 213 228 Q211 252 200 255 Q189 252 187 228 Q187 194 200 182 Z" fill={SKIN} />
          <path d="M200 186 L200 252" stroke={SKIN_SHADE} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}
      {pose === 'reading' && (
        <g>
          <path d="M122 292 L200 300 L278 292 L281 324 L200 338 L119 324 Z" fill="#8a3b1e" />
          <path d="M128 290 L197 300 L197 330 L126 318 Z" fill="#fbf3dc" />
          <path d="M203 300 L272 290 L274 318 L203 330 Z" fill="#fbf3dc" />
          <g stroke="#c9b48a" strokeWidth="1.6" strokeLinecap="round">
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <line x1={136} y1={298 + i * 6.5} x2={188} y2={305 + i * 6.5} />
                <line x1={212} y1={305 + i * 6.5} x2={264} y2={298 + i * 6.5} />
              </g>
            ))}
          </g>
          <line x1="200" y1="300" x2="200" y2="334" stroke="#6b2a14" strokeWidth="2" />
          <ellipse cx="132" cy="308" rx="12" ry="9" fill={SKIN} />
          <ellipse cx="268" cy="308" rx="12" ry="9" fill={SKIN} />
        </g>
      )}
    </g>
  )
}

/** One sage on his own, with no card or background */
export function Rishi({ className = '', ...props }: RishiProps & { className?: string }) {
  return (
    <svg viewBox="0 0 400 420" className={className} aria-hidden="true" focusable="false">
      <RishiBody {...props} />
    </svg>
  )
}

/**
 * For the welcome banner: an elder sage in meditation, sitting in front of a large chakra
 * (rings, spokes and a ring of lotus petals that turns very slowly).
 */
export function RishiInChakra({ className = '', uid }: { className?: string; uid: string }) {
  const petals = Array.from({ length: 24 }, (_, i) => i * 15)
  const spokes = Array.from({ length: 32 }, (_, i) => (i * Math.PI) / 16)
  const C: P = [200, 168]
  return (
    <svg viewBox="0 0 400 420" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe08a" stopOpacity="0.7" />
          <stop offset="55%" stopColor="#f0b429" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#f0b429" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={C[0]} cy={C[1]} r="168" fill={`url(#${uid}-glow)`} />

      {/* lotus petals: one turn every 2 minutes; still when "reduce motion" is on */}
      <g
        className="motion-safe:animate-[spin_120s_linear_infinite]"
        style={{ transformOrigin: `${C[0]}px ${C[1]}px` }}
        fill="#f0b429"
        fillOpacity="0.14"
        stroke="#f6c445"
        strokeOpacity="0.6"
        strokeWidth="1.1"
      >
        {petals.map((deg) => (
          <path key={deg} d={`M200 30 Q212 16 200 2 Q188 16 200 30 Z`} transform={`rotate(${deg} ${C[0]} ${C[1]})`} />
        ))}
      </g>
      <g fill="none" stroke="#f6c445">
        <circle cx={C[0]} cy={C[1]} r="132" strokeOpacity="0.65" strokeWidth="1.4" />
        <circle cx={C[0]} cy={C[1]} r="114" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx={C[0]} cy={C[1]} r="96" strokeOpacity="0.55" strokeWidth="1.2" />
        {spokes.map((a, i) => (
          <line
            key={i}
            x1={(C[0] + 96 * Math.cos(a)).toFixed(1)}
            y1={(C[1] + 96 * Math.sin(a)).toFixed(1)}
            x2={(C[0] + 114 * Math.cos(a)).toFixed(1)}
            y2={(C[1] + 114 * Math.sin(a)).toFixed(1)}
            strokeOpacity="0.5"
            strokeWidth="1"
          />
        ))}
      </g>
      <circle cx="200" cy="112" r="62" fill="#fff4cf" fillOpacity="0.28" />
      <RishiBody pose="jnana" elder uid={uid} />
    </svg>
  )
}
