import type { CSSProperties } from 'react'

/**
 * A soft, living background behind a figure (owner, 8 Dec 2026: "peeche… floating animation type,
 * jisse still bhi na lage aur achha bhi lage"). A warm glow that slowly brightens and dims, and small
 * motes of light that drift upwards and fade.
 *
 * Only opacity and a slow drift: nothing bounces, zooms or spins (RULEBOOK Section 7). With "reduce
 * motion" on, the glow stays still and the motes are not shown. The styles are in globals.css.
 * Decoration only: hidden from screen readers.
 */

/** Where each mote starts (share of the box), its size in px, and its timing in seconds. Fixed, so
 *  the server and the browser draw the same thing. */
const MOTES: { left: number; top: number; size: number; dur: number; delay: number }[] = [
  { left: 14, top: 72, size: 7, dur: 9, delay: 0 },
  { left: 24, top: 40, size: 5, dur: 11, delay: 2.5 },
  { left: 33, top: 82, size: 6, dur: 10, delay: 5 },
  { left: 41, top: 22, size: 5, dur: 12, delay: 1.2 },
  { left: 52, top: 88, size: 7, dur: 9.5, delay: 3.6 },
  { left: 60, top: 35, size: 5, dur: 11.5, delay: 6.4 },
  { left: 68, top: 66, size: 6, dur: 10.5, delay: 0.8 },
  { left: 77, top: 18, size: 5, dur: 12.5, delay: 4.2 },
  { left: 85, top: 58, size: 7, dur: 9, delay: 7 },
  { left: 19, top: 12, size: 5, dur: 13, delay: 8.2 },
  { left: 47, top: 55, size: 6, dur: 10, delay: 9 },
  { left: 90, top: 84, size: 5, dur: 11, delay: 2 },
  { left: 8, top: 46, size: 6, dur: 12, delay: 5.8 },
  { left: 72, top: 92, size: 5, dur: 10, delay: 10.5 },
]

export default function FloatingAura({
  className = '',
  /** where the glow is brightest, as a CSS position (e.g. "50% 45%") */
  glowAt = '50% 50%',
}: {
  className?: string
  glowAt?: string
}) {
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      <div className="aura-glow absolute inset-0" style={{ '--glow-at': glowAt } as CSSProperties} />
      {MOTES.map((m, i) => (
        <span
          key={i}
          className="aura-mote"
          style={{
            left: `${m.left}%`,
            top: `${m.top}%`,
            width: m.size,
            height: m.size,
            animationDuration: `${m.dur}s`,
            // a negative delay starts each mote part-way through, so they never move together
            animationDelay: `-${m.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
