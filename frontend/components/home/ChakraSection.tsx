import type { CSSProperties } from 'react'
import Link from 'next/link'
import { CircleDotDashed } from 'lucide-react'
import { CHAKRAS } from '@/components/art/ChakraFigure'
import FloatingAura from '@/components/art/FloatingAura'
import { CHAKRA_POINT_TOP, Painting } from '@/components/art/Paintings'

/** The light rises from the lowest point to the highest */
const RISE_ORDER = Object.keys(CHAKRA_POINT_TOP).sort((a, b) => CHAKRA_POINT_TOP[b] - CHAKRA_POINT_TOP[a])

/**
 * A sage in the middle with his seven chakras, and their names beside him (owner, 7 Dec 2026).
 * Wide screens: names on both sides, each at the height of its point, joined by a dotted line.
 * Phones: the figure, then the list. One list for both, so it is read once.
 * No healing claims (RULEBOOK Sections 3 and 9).
 * The sage is a ChatGPT painting (owner, 7 Dec 2026); the names sit at the heights of its points.
 */
export default function ChakraSection() {
  return (
    <section aria-labelledby="chakra-title" className="mt-16 sm:mt-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-700">Inner peace</p>
        <h2 id="chakra-title" className="mt-2 font-display text-3xl font-bold text-sacred-800 sm:text-4xl">
          The seven chakras
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-stone-700">
          In yoga, the body is described as having seven main chakras, one above the other along the spine, from its
          base to the crown of the head. In meditation, attention can rest on each one in turn.
        </p>
      </div>

      <div className="relative mt-8 lg:h-[30rem]">
        {/* The sage, with a living background (owner, 8 Dec 2026: "chakra mein khaaskar"): a warm
            glow and drifting motes behind him, and a soft light that rises through his seven points,
            from the base of the spine to the crown. The points sit in the middle of the painting. */}
        <div className="relative mx-auto aspect-square w-full max-w-[19rem] sm:max-w-sm lg:absolute lg:left-1/2 lg:top-0 lg:w-[30rem] lg:max-w-none lg:-translate-x-1/2">
          <FloatingAura className="absolute -inset-[6%]" glowAt="50% 46%" />
          <Painting name="sageSevenChakras" className="relative h-full w-full" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0">
            {CHAKRAS.map((c) => (
              <span
                key={c.id}
                className="chakra-glow"
                style={
                  {
                    left: '50%',
                    top: `${CHAKRA_POINT_TOP[c.id]}%`,
                    '--chakra': c.color,
                    animationDelay: `${RISE_ORDER.indexOf(c.id) * 0.55}s`,
                  } as CSSProperties
                }
              />
            ))}
          </span>
        </div>
        <ol className="mx-auto mt-6 grid max-w-3xl gap-3 sm:grid-cols-2 lg:mt-0 lg:block lg:max-w-none">
          {CHAKRAS.map((c, i) => {
            const left = i % 2 === 0
            return (
              <li
                key={c.id}
                // `top` only matters on wide screens, where the item is placed beside its point
                style={{ top: `${CHAKRA_POINT_TOP[c.id]}%` }}
                className={`flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-gold-500/25 lg:absolute lg:w-[13rem] lg:-translate-y-1/2 lg:bg-transparent lg:p-0 lg:shadow-none lg:ring-0 ${
                  left ? 'lg:right-[calc(50%+15rem)] lg:flex-row-reverse lg:text-right' : 'lg:left-[calc(50%+15rem)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`hidden lg:block absolute top-1/2 w-[14.3rem] border-t border-dashed border-gold-600/50 ${
                    left ? 'left-full' : 'right-full'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-full shadow ring-2 ring-white"
                  style={{ backgroundColor: c.color }}
                />
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug text-sacred-800">
                    {c.name}{' '}
                    <span lang="sa" className="font-normal text-sacred-700">
                      {c.sa}
                    </span>
                  </span>
                  <span className="block text-sm leading-snug text-stone-600">
                    {c.place} · {c.meaning}
                  </span>
                </span>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="mt-8 flex flex-col items-center gap-3 text-center">
        <Link href="/mala" className="outline-btn">
          <CircleDotDashed className="h-5 w-5" aria-hidden="true" />
          Sit for a few minutes with the Jap Mala
        </Link>
        <p className="max-w-2xl text-sm leading-relaxed text-stone-500">
          Names and places as in the Ṣaṭ-cakra-nirūpaṇa; colours as they are commonly shown today. This is for
          reflection, not medical advice.
        </p>
      </div>
    </section>
  )
}
