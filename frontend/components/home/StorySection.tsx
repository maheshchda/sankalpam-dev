/* eslint-disable @next/next/no-img-element */
import GangaArt from '@/components/art/GangaArt'
import { SampleLabel } from '@/components/home/SevaSection'
import { STORIES, type StoryArt } from '@/lib/stories'

/**
 * A big picture first, then the story and a few facts (owner, 7 Dec 2026: jaise Maa Ganga).
 * The text and its source live in lib/stories.ts.
 * Picture: the owner's real photo if there is one, else a made-up photo with a "Sample image" label,
 * else the drawing.
 */

const ART: Record<StoryArt, (p: { className?: string }) => JSX.Element> = {
  ganga: GangaArt,
}

export default function StorySection() {
  return (
    <>
      {STORIES.map((s) => {
        const Art = ART[s.art]
        return (
          <section key={s.id} aria-labelledby={`story-${s.id}`} className="mt-16 sm:mt-20">
            <div className="relative overflow-hidden rounded-2xl bg-cream-200 shadow-lg ring-1 ring-gold-500/30">
              {s.photo ? (
                <img
                  src={s.photo}
                  alt={s.photoAlt || ''}
                  loading="lazy"
                  decoding="async"
                  className="aspect-video h-auto w-full object-cover"
                />
              ) : s.samplePhoto ? (
                <img
                  src={s.samplePhoto}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="aspect-video h-auto w-full object-cover"
                />
              ) : (
                <Art className="block aspect-video h-auto w-full" />
              )}
              {!s.photo && s.samplePhoto && <SampleLabel />}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3 lg:gap-10">
              <div className="lg:col-span-2">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-700">{s.eyebrow}</p>
                <h2 id={`story-${s.id}`} className="mt-2 font-display text-3xl font-bold text-sacred-800 sm:text-4xl">
                  {s.title}
                </h2>
                <div className="mt-4 space-y-4 text-lg leading-relaxed text-stone-700">
                  {s.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>
              <aside aria-label={`${s.title}: facts`} className="sacred-card self-start p-5 sm:p-6">
                <dl className="space-y-3">
                  {s.facts.map((f) => (
                    <div key={f.label} className="border-b border-cream-300 pb-3 last:border-0 last:pb-0">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">{f.label}</dt>
                      <dd className="mt-0.5 font-semibold leading-snug text-sacred-800">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </aside>
            </div>
            <p className="mt-4 text-sm text-stone-500">Source: {s.source}</p>
          </section>
        )
      })}
    </>
  )
}
