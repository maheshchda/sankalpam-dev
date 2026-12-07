import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight, CircleDotDashed } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import { Painting } from '@/components/art/Paintings'
import { DEITY_LABEL, SHOW_DRAFTS, STATUS_TEXT, visibleMantras } from '@/lib/mantras'

/**
 * The Mantra section (owner, 7 Dec 2026). Each mantra has its own page with the original
 * Sanskrit, Roman and Telugu script, the meaning, and when to chant it.
 * Live site: only mantras a pandit has checked (RULEBOOK Section 4).
 */

export const metadata: Metadata = {
  title: 'Mantras · Pooja Sankalpam',
  description: 'Mantras in the original Sanskrit, with Roman and Telugu script, the meaning, and when to chant them.',
}

/** First line of the mantra, for the card */
function firstLine(text: string): string {
  const line = text.split('\n')[0].replace(/[।॥]/g, '').trim()
  return line
}

export default function MantrasPage() {
  const mantras = visibleMantras()
  const anyDraft = mantras.some((m) => m.status !== 'published')

  return (
    <div className="page-bg">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        <div className="flex items-center justify-between gap-6">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-bold text-sacred-800 sm:text-4xl">Mantras</h1>
            <p className="mt-2 max-w-2xl text-stone-600">
              Each mantra in its original Sanskrit, with Roman and Telugu script, what it means, and when to chant it.
            </p>
            <Link href="/mala" className="outline-btn mt-4">
              <CircleDotDashed className="h-5 w-5" aria-hidden="true" />
              Open the Jap Mala
            </Link>
          </div>
          {/* Hanuman ji in meditation (owner's idea, 8 Dec 2026; made larger the same day: "bahut chhote
              dikh rahe hain"). Decoration, from tablet size up. */}
          <Painting
            name="hanumanDhyana"
            className="hidden h-48 w-48 shrink-0 sm:block lg:-mb-4 lg:-mt-8 lg:h-72 lg:w-72"
          />
        </div>

        {mantras.length === 0 ? (
          <div className="sacred-card mt-8 p-6 text-center">
            <p className="font-semibold text-sacred-800">Mantras are being checked by a pandit.</p>
            <p className="mt-1 text-stone-600">They will appear here soon. The Jap Mala works already.</p>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {mantras.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/mantras/${m.id}`}
                  className="group flex h-full items-start gap-3 rounded-xl border border-cream-300 bg-white p-5 shadow-sm ring-1 ring-gold-500/20 transition duration-200 hover:border-gold-500/60 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-600"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-gold-700">
                      {DEITY_LABEL[m.deity] || m.deity}
                    </span>
                    <span className="mt-1 block font-display text-xl font-semibold leading-snug text-sacred-800">
                      {m.name.en}
                    </span>
                    <span lang="sa" className="mt-2 block truncate text-lg text-sacred-700">
                      {firstLine(m.moolpath)}
                    </span>
                    {m.status !== 'published' && (
                      <span className="mt-3 inline-block rounded-full bg-cream-200 px-2.5 py-0.5 text-xs font-medium text-sacred-700 ring-1 ring-gold-500/40">
                        {STATUS_TEXT[m.status]}
                      </span>
                    )}
                  </span>
                  <ChevronRight
                    className="mt-6 h-5 w-5 shrink-0 text-gold-700 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {SHOW_DRAFTS && anyDraft && (
          <p className="mt-8 rounded-lg bg-cream-200 p-4 text-sm text-stone-700">
            Drafts show here because this is a test computer. The live website shows only mantras a pandit has checked.
          </p>
        )}
      </main>
    </div>
  )
}
