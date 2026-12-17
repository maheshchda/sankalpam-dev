import { CalendarDays, Check, MapPin, Play, ScrollText } from 'lucide-react'

/**
 * Small pictures of the site's own pages, drawn in code, for the banner slides (owner, 15 Dec 2026:
 * the site's own work first). They show what a page looks like, not anybody's data: no names,
 * no dates of real festivals, no counts. Decoration only, so hidden from screen readers; the slide's
 * own words say the same thing.
 *
 * Sizes are in rem, so they grow with the site's text size setting (RULEBOOK Section 7).
 */

const CARD =
  'w-[17rem] sm:w-[19rem] lg:w-[21rem] rounded-2xl bg-cream-50 text-left shadow-2xl shadow-black/40 ring-1 ring-gold-400/60'

/** A Sankalpam being read: the first lines (as the site writes them), the line being read lit up,
 *  what gets filled in for you, and the Listen bar. */
export function SankalpPreview({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`${CARD} p-5 ${className}`}>
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">
        <ScrollText className="h-4 w-4" /> Your Sankalpam
      </p>
      <div lang="sa" className="mt-3 space-y-1 font-display text-lg leading-snug">
        <p className="text-stone-500">शुभे शोभने मुहूर्ते</p>
        <p className="-mx-2 rounded-md bg-gold-500/20 px-2 py-0.5 text-sacred-900 ring-1 ring-gold-500/50">
          श्री महाविष्णोराज्ञया प्रवर्तमानस्य
        </p>
        <p className="text-stone-500">अद्य ब्रह्मणः द्वितीय परार्धे</p>
      </div>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {['Your name', 'Your gotra', "Today's tithi", 'Your city'].map((chip) => (
          <li key={chip} className="rounded-full bg-sacred-700/10 px-2.5 py-1 text-xs font-medium text-sacred-700">
            {chip}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500 text-sacred-900">
          <Play className="h-4 w-4 translate-x-px" />
        </span>
        <span className="h-1.5 flex-1 rounded-full bg-cream-300">
          <span className="block h-full w-2/5 rounded-full bg-gold-500" />
        </span>
        <span className="text-xs font-medium text-stone-500">Listen</span>
      </div>
    </div>
  )
}

// A month that starts on a Tuesday, with a few days marked. Only a picture of the calendar page:
// the days are not real festival dates.
const LEADING_BLANKS = 2
const MARKED_DAYS = new Set([4, 11, 18, 25, 29])

/** A month of the Pooja Calendar, with pooja and festival days marked */
export function CalendarPreview({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`${CARD} overflow-hidden ${className}`}>
      <div className="flex items-center justify-between bg-sacred-700 px-5 py-3 text-cream-100">
        <span className="font-display text-lg font-semibold">Pooja Calendar</span>
        <CalendarDays className="h-5 w-5 text-gold-300" />
      </div>
      <div className="px-4 pb-4 pt-3">
        <div className="grid grid-cols-7 text-center text-xs font-semibold text-stone-500">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <span key={i} className="py-1">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center text-sm text-stone-700">
          {Array.from({ length: LEADING_BLANKS }, (_, i) => (
            <span key={`b${i}`} />
          ))}
          {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => (
            <span key={day} className="flex items-center justify-center">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full ${
                  MARKED_DAYS.has(day) ? 'bg-gold-500 font-bold text-sacred-900' : ''
                }`}
              >
                {day}
              </span>
            </span>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 border-t border-cream-300 pt-3 text-xs text-stone-600">
          <span className="h-2.5 w-2.5 rounded-full bg-gold-500" /> Pooja and festival days
        </p>
      </div>
    </div>
  )
}

/** An invitation as a guest sees it, with the answer buttons */
export function InvitePreview({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`${CARD} p-5 text-center ${className}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">You are invited</p>
      <p className="mt-1 font-display text-2xl font-bold text-sacred-800">Satyanarayana Pooja</p>
      <div className="mx-auto my-3 max-w-[8rem] border-t border-gold-500/50" />
      <ul className="mx-auto inline-flex flex-col gap-1.5 text-left text-sm text-stone-700">
        <li className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-gold-700" /> Sunday, 10:00 AM
        </li>
        <li className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-gold-700" /> At our home
        </li>
      </ul>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <span className="flex items-center justify-center gap-1 rounded-lg bg-gold-500 py-2 text-sm font-bold text-sacred-900">
          <Check className="h-4 w-4" /> Coming
        </span>
        <span className="flex items-center justify-center rounded-lg border-2 border-sacred-500/40 py-2 text-sm font-semibold text-sacred-700">
          Can&apos;t come
        </span>
      </div>
    </div>
  )
}
