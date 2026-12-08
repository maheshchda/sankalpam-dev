import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronDown, ChevronRight, CircleDotDashed } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import { Painting } from '@/components/art/Paintings'
import { DEITY_LABEL, SHOW_DRAFTS, STATUS_TEXT, TYPE_LABEL, isLongText, textLang, visibleMantras } from '@/lib/mantras'
import type { Mantra } from '@/lib/mantras'

/**
 * The Mantra section (owner, 7 Dec 2026). Each mantra has its own page with the original
 * Sanskrit, Roman and Telugu script, the meaning, and when to chant it.
 * Live site: only mantras a pandit has checked (RULEBOOK Section 4).
 * Below them, a second section for longer prayers: chalisa, aarti and stotra (owner, 8 Dec 2026).
 */

export const metadata: Metadata = {
  title: 'Mantras · Pooja Sankalpam',
  description:
    'Mantras, Hanuman Chalisa, aartis and stotras in the original script, with Roman and Telugu script, the meaning, and when to chant them.',
}

/** First line of the mantra, for the card (without the full stops, verse numbers or a closing comma) */
function firstLine(text: string): string {
  return text
    .split('\n')[0]
    .replace(/[।॥०-९]/g, '')
    .trim()
    .replace(/,$/, '')
}

function MantraCard({ m }: { m: Mantra }) {
  const deity = DEITY_LABEL[m.deity] || m.deity
  return (
    <li>
      <Link
        href={`/mantras/${m.id}`}
        className="group flex h-full items-start gap-3 rounded-xl border border-cream-300 bg-white p-5 shadow-sm ring-1 ring-gold-500/20 transition duration-200 hover:border-gold-500/60 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-600"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold uppercase tracking-wide text-gold-700">
            {isLongText(m) ? `${TYPE_LABEL[m.type]} · ${deity}` : deity}
          </span>
          <span className="mt-1 block font-display text-xl font-semibold leading-snug text-sacred-800">{m.name.en}</span>
          <span lang={textLang(m)} className="mt-2 block truncate text-lg text-sacred-700">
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
  )
}

export default function MantrasPage() {
  const all = visibleMantras()
  const mantras = all.filter((m) => !isLongText(m))
  const prayers = all.filter(isLongText)
  const anyDraft = all.some((m) => m.status !== 'published')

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
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/mala" className="outline-btn">
                <CircleDotDashed className="h-5 w-5" aria-hidden="true" />
                Open the Jap Mala
              </Link>
              {prayers.length > 0 && (
                <a href="#prayers" className="gold-link inline-flex min-h-[44px] items-center gap-1">
                  Chalisa, Aarti and Stotra
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
          {/* Hanuman ji in meditation (owner's idea, 8 Dec 2026; made larger the same day: "bahut chhote
              dikh rahe hain"). Decoration, from tablet size up. */}
          <Painting
            name="hanumanDhyana"
            className="hidden h-48 w-48 shrink-0 sm:block lg:-mb-4 lg:-mt-8 lg:h-72 lg:w-72"
          />
        </div>

        {all.length === 0 ? (
          <div className="sacred-card mt-8 p-6 text-center">
            <p className="font-semibold text-sacred-800">Mantras are being checked by a pandit.</p>
            <p className="mt-1 text-stone-600">They will appear here soon. The Jap Mala works already.</p>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {mantras.map((m) => (
              <MantraCard key={m.id} m={m} />
            ))}
          </ul>
        )}

        {/* Longer prayers to read or sing (owner, 8 Dec 2026: "ek section me hanuman chalisa arti
            shiv tandev"). Not on the mala: they are read verse by verse, not counted. */}
        {prayers.length > 0 && (
          <section id="prayers" aria-labelledby="prayers-h" className="mt-14 scroll-mt-4">
            <h2 id="prayers-h" className="font-display text-2xl font-bold text-sacred-800 sm:text-3xl">
              Chalisa, Aarti and Stotra
            </h2>
            <p className="mt-2 max-w-2xl text-stone-600">
              Longer prayers to read or sing, verse by verse, with what they are about.
            </p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {prayers.map((m) => (
                <MantraCard key={m.id} m={m} />
              ))}
            </ul>
          </section>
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
