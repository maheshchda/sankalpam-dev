import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronDown, ChevronLeft, CircleDotDashed } from 'lucide-react'
import { ChantSync, ChantText } from '@/components/ChantText'
import MantraPlayer from '@/components/MantraPlayer'
import SiteHeader from '@/components/SiteHeader'
import { DEITY_LABEL, STATUS_TEXT, TYPE_LABEL, chantFor, findMantra, isLongText, textLang, visibleMantras } from '@/lib/mantras'

/**
 * One mantra: the original Sanskrit (never changed), Roman and Telugu script, the meaning,
 * when and how many times, the source, and whether a pandit has checked it.
 *
 * A chalisa, aarti or stotra (owner, 8 Dec 2026) uses the same page, a little differently: the
 * player comes before the text, the text is smaller because it is long, there is no mala button
 * (it is read, not counted), and the Roman and Telugu are folded away until opened.
 *
 * While the chant plays, the line being sung is highlighted (owner, 8 Dec 2026: "voice ke saath text
 * highlight hoga chlte huye"): the text and the player sit in one ChantSync.
 */

type Props = { params: { id: string } }

// Only the mantras we have; any other address shows "page not found"
export const dynamicParams = false

export function generateStaticParams() {
  return visibleMantras().map((m) => ({ id: m.id }))
}

export function generateMetadata({ params }: Props): Metadata {
  const m = findMantra(params.id)
  return m ? { title: `${m.name.en} · Pooja Sankalpam`, description: m.meaning.en } : {}
}

/** [11, 21, 108] -> "11, 21 or 108 times" */
function countText(counts: number[]): string {
  if (counts.length === 0) return ''
  if (counts.length === 1) return counts[0] === 1 ? 'once' : `${counts[0]} times`
  return `${counts.slice(0, -1).join(', ')} or ${counts[counts.length - 1]} times`
}

export default function MantraPage({ params }: Props) {
  const m = findMantra(params.id)
  if (!m) notFound()

  const checked = m.status !== 'draft'
  const chant = chantFor(m)
  const long = isLongText(m)
  const deity = DEITY_LABEL[m.deity] || m.deity
  const lang = textLang(m)

  const player = chant && (
    <div className="flex justify-center">
      <MantraPlayer src={chant.src} name={m.name.en} checked={chant.checked} lineStarts={chant.lineStarts} />
    </div>
  )

  const scripts = (
    <dl className="mt-3 space-y-4">
      {m.transliteration.en && (
        <div>
          <dt className="text-sm font-semibold text-stone-600">Roman</dt>
          <dd lang={`${lang}-Latn`} className="mt-1 whitespace-pre-line text-lg text-stone-800">
            {m.transliteration.en}
          </dd>
        </div>
      )}
      {m.transliteration.te && (
        <div>
          <dt className="text-sm font-semibold text-stone-600">Telugu</dt>
          <dd lang={`${lang}-Telu`} className="mt-1 whitespace-pre-line text-lg leading-relaxed text-stone-800">
            {m.transliteration.te}
          </dd>
        </div>
      )}
    </dl>
  )

  let whenHeading = 'When and how many times'
  if (m.count.length === 0) whenHeading = m.type === 'aarti' ? 'When to sing it' : 'When to read it'

  return (
    <div className="page-bg">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        <Link
          href={long ? '/mantras#prayers' : '/mantras'}
          className="gold-link inline-flex min-h-[44px] items-center gap-1"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          {long ? 'Chalisa, Aarti and Stotra' : 'All mantras'}
        </Link>

        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-gold-700">
          {long ? `${TYPE_LABEL[m.type]} · ${deity}` : deity}
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-sacred-800 sm:text-4xl">{m.name.en}</h1>
        {m.name.hi && m.name.hi !== m.name.en && (
          <p lang="hi" className="mt-1 text-lg text-sacred-700">
            {m.name.hi}
          </p>
        )}
        <p
          className={`mt-3 inline-block rounded-full px-3 py-1 text-sm font-medium ring-1 ${
            checked ? 'bg-white text-sacred-700 ring-gold-500/60' : 'bg-cream-200 text-sacred-700 ring-gold-500/40'
          }`}
        >
          {STATUS_TEXT[m.status]}
          {checked && m.reviewed_by ? ` (${m.reviewed_by})` : ''}
        </p>

        <ChantSync>
          {long ? (
            <section aria-label="The text" className="sacred-card mt-6 px-5 py-7 text-center sm:px-8 sm:py-10">
              {/* A long text: the player first, so it can play while the reader follows along */}
              {player && <div className="mb-8">{player}</div>}
              <ChantText
                text={m.moolpath}
                lang={lang}
                className="whitespace-pre-line font-display text-xl leading-loose text-sacred-800 sm:text-2xl"
              />
            </section>
          ) : (
            <section aria-label="The mantra" className="sacred-card mt-6 px-5 py-7 text-center sm:px-8 sm:py-10">
              <ChantText
                text={m.moolpath}
                lang={lang}
                className="whitespace-pre-line font-display text-2xl leading-relaxed text-sacred-800 sm:text-3xl"
              />
              {/* Listen first (owner, 8 Dec 2026: "play button"), then the mala. With nothing to play,
                  the mala stays the main button. */}
              {player && <div className="mt-7">{player}</div>}
              <Link href={`/mala?mantra=${m.id}`} className={`${chant ? 'outline-btn' : 'gold-btn'} mt-7`}>
                <CircleDotDashed className="h-5 w-5" aria-hidden="true" />
                Chant with the mala
              </Link>
            </section>
          )}
        </ChantSync>

        {long ? (
          <details className="group sacred-card mt-6 p-5 sm:p-6">
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
              <h2 className="font-display text-xl font-semibold text-sacred-800">In Roman and Telugu script</h2>
              <ChevronDown
                className="h-5 w-5 shrink-0 text-gold-700 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </summary>
            {scripts}
          </details>
        ) : (
          <section aria-labelledby="scripts-h" className="sacred-card mt-6 p-5 sm:p-6">
            <h2 id="scripts-h" className="font-display text-xl font-semibold text-sacred-800">
              In other scripts
            </h2>
            {scripts}
          </section>
        )}

        <section aria-labelledby="meaning-h" className="sacred-card mt-6 p-5 sm:p-6">
          <h2 id="meaning-h" className="font-display text-xl font-semibold text-sacred-800">
            {long ? 'What it is about' : 'Meaning'}
          </h2>
          <p className="mt-2 leading-relaxed text-stone-800">{m.meaning.en}</p>
          {m.meaning.hi && (
            <p lang="hi" className="mt-3 leading-relaxed text-stone-800">
              {m.meaning.hi}
            </p>
          )}
        </section>

        <section aria-labelledby="when-h" className="sacred-card mt-6 p-5 sm:p-6">
          <h2 id="when-h" className="font-display text-xl font-semibold text-sacred-800">
            {whenHeading}
          </h2>
          <p className="mt-2 leading-relaxed text-stone-800">{m.when.en}</p>
          {m.when.hi && (
            <p lang="hi" className="mt-2 leading-relaxed text-stone-800">
              {m.when.hi}
            </p>
          )}
          {m.count.length > 0 && (
            <p className="mt-3 text-stone-800">
              <span className="font-semibold">{long ? 'Usually read:' : 'Usually chanted:'}</span>{' '}
              {countText(m.count)}
            </p>
          )}
          {m.note && (m.note.en || m.note.hi) && (
            <div className="mt-4 rounded-lg bg-cream-200 p-4">
              {m.note.en && <p className="leading-relaxed text-stone-800">{m.note.en}</p>}
              {m.note.hi && (
                <p lang="hi" className="mt-2 leading-relaxed text-stone-800">
                  {m.note.hi}
                </p>
              )}
            </div>
          )}
        </section>

        <p className="mt-6 text-sm leading-relaxed text-stone-600">
          <span className="font-semibold text-stone-700">Source:</span> {m.source}
        </p>
        {!checked && (
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            This text, its meaning and the other scripts are a draft. A pandit will check them before they go on the
            live website.
          </p>
        )}
      </main>
    </div>
  )
}
