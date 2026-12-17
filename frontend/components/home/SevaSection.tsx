/* eslint-disable @next/next/no-img-element */
import { HeartHandshake } from 'lucide-react'
import { AnnaSevaArt, SatsangArt, SwachhtaArt } from '@/components/art/SevaArt'
import { SEVA, type SevaArt } from '@/lib/seva'

/**
 * Our seva and what donations will do (owner, 7 Dec 2026: "achievement dikha sakte hain,
 * kyunki ye donation ke liye hai"). Only real numbers are ever shown (see lib/seva.ts).
 * No donate button yet: money is taken only after the trust is registered (RULEBOOK Section 11).
 * Picture: our real photo if there is one, else a made-up photo with a "Sample image" label, else the
 * drawing.
 */

const ART: Record<SevaArt, (p: { className?: string }) => JSX.Element> = {
  anna: AnnaSevaArt,
  swachhta: SwachhtaArt,
  satsang: SatsangArt,
}

/** On a made-up photo, so nobody takes it for a real one (RULEBOOK Section 11) */
export function SampleLabel() {
  return (
    <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-0.5 text-xs font-medium text-white">
      Sample image
    </span>
  )
}

export default function SevaSection() {
  return (
    <section id="seva" aria-labelledby="seva-title" className="mt-16 scroll-mt-4 sm:mt-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-700">Seva</p>
        <h2 id="seva-title" className="mt-2 font-display text-3xl font-bold text-sacred-800 sm:text-4xl">
          Our seva, and what your support will do
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-stone-700">
          Sankalpam is free for everyone. With your support we want to do more: feed people, keep our ghats and temples
          clean, and help people build good daily habits, understand life and find peace.
        </p>
      </div>

      <ul className="mt-8 grid gap-6 md:grid-cols-3">
        {SEVA.map((s) => {
          const Art = ART[s.art]
          return (
            <li key={s.id} className="sacred-card flex flex-col overflow-hidden">
              <div className="relative aspect-[4/3] w-full bg-cream-200">
                {s.photo || s.samplePhoto ? (
                  <img
                    src={s.photo || s.samplePhoto}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Art className="h-full w-full" />
                )}
                {!s.photo && s.samplePhoto && <SampleLabel />}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-gold-700">{s.name}</p>
                <h3 className="mt-1 font-display text-xl font-bold text-sacred-800">{s.title}</h3>
                <p className="mt-2 flex-1 leading-relaxed text-stone-700">{s.text}</p>
                {s.done ? (
                  <p className="mt-4 border-t border-cream-300 pt-3">
                    <span className="block font-display text-2xl font-bold text-sacred-800">
                      {s.done.figure} <span className="text-base font-semibold text-stone-700">{s.done.unit}</span>
                    </span>
                    {(s.done.where || s.done.when) && (
                      <span className="block text-sm text-stone-600">
                        {[s.done.where, s.done.when].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </p>
                ) : (
                  <p className="mt-4">
                    <span className="inline-block rounded-full bg-cream-200 px-3 py-1 text-sm font-medium text-sacred-700 ring-1 ring-gold-500/40">
                      Starting soon
                    </span>
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      <div className="mt-6 flex flex-col items-start gap-4 rounded-2xl bg-gradient-to-br from-sacred-800 to-sacred-600 p-6 text-cream-100 shadow-lg ring-1 ring-gold-500/30 sm:flex-row sm:items-center sm:p-8">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gold-500/20 text-gold-400 ring-1 ring-gold-400/50">
          <HeartHandshake className="h-7 w-7" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-display text-2xl font-bold text-gold-400">Donations open soon</h3>
          <p className="mt-1 leading-relaxed text-cream-200">
            We will start taking donations once our trust is registered. Every donation will get a receipt, and we will
            show here where each rupee goes.
          </p>
        </div>
      </div>
    </section>
  )
}
