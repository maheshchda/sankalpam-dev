import { RishiBody } from './RishiArt'

/**
 * A sage in meditation with the seven chakras along the spine (owner, 7 Dec 2026:
 * "beech mein banda, jiske chakkar dikh rahe hain"). Names and places follow the
 * Ṣaṭ-cakra-nirūpaṇa; the colours are the ones commonly used today.
 * `y` is the point's height in the 400 x 420 drawing, so labels can line up with it.
 */
export const CHAKRAS = [
  { id: 'sahasrara', name: 'Sahasrara', sa: 'सहस्रार', place: 'Crown of the head', meaning: '“thousand-petalled”', color: '#8b5cf6', y: 34 },
  { id: 'ajna', name: 'Ajna', sa: 'आज्ञा', place: 'Between the eyebrows', meaning: '“command”', color: '#4f46e5', y: 100 },
  { id: 'vishuddha', name: 'Vishuddha', sa: 'विशुद्ध', place: 'Throat', meaning: '“very pure”', color: '#0ea5e9', y: 168 },
  { id: 'anahata', name: 'Anahata', sa: 'अनाहत', place: 'Heart', meaning: '“unstruck”', color: '#16a34a', y: 228 },
  { id: 'manipura', name: 'Manipura', sa: 'मणिपूर', place: 'Navel', meaning: '“city of jewels”', color: '#eab308', y: 266 },
  { id: 'svadhisthana', name: 'Svadhisthana', sa: 'स्वाधिष्ठान', place: 'Below the navel', meaning: '“one’s own seat”', color: '#f97316', y: 290 },
  { id: 'muladhara', name: 'Muladhara', sa: 'मूलाधार', place: 'Base of the spine', meaning: '“root support”', color: '#dc2626', y: 334 },
] as const

export const CHAKRA_BOX_HEIGHT = 420

export default function ChakraFigure({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 420" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="cf-aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe08a" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#f6c445" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#f6c445" stopOpacity="0" />
        </radialGradient>
        {CHAKRAS.map((c) => (
          <radialGradient key={c.id} id={`cf-${c.id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={c.color} stopOpacity="0.75" />
            <stop offset="100%" stopColor={c.color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>

      <circle cx="200" cy="200" r="200" fill="url(#cf-aura)" />
      <g fill="none" stroke="#d4a017" strokeOpacity="0.35">
        <circle cx="200" cy="190" r="180" strokeWidth="1" />
        <circle cx="200" cy="190" r="160" strokeWidth="0.8" strokeDasharray="3 6" />
      </g>

      <RishiBody pose="dhyana" mat noTilak uid="cf" />

      {/* the line of the spine, joining the seven points */}
      <line x1="200" y1="34" x2="200" y2="334" stroke="#fff4cf" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />
      {CHAKRAS.map((c) => (
        <g key={c.id}>
          <circle cx="200" cy={c.y} r="20" fill={`url(#cf-${c.id})`} />
          <circle cx="200" cy={c.y} r="8" fill={c.color} stroke="#ffffff" strokeWidth="2.5" />
        </g>
      ))}
    </svg>
  )
}
