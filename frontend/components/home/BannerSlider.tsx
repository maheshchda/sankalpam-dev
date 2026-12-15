'use client'

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Pause, Play } from 'lucide-react'

export type BannerSlide = {
  /** Short name on the tab above the slides, e.g. "Sankalpam" */
  label: string
  content: ReactNode
}

const SECONDS_PER_SLIDE = 8

/**
 * The banner on the home page and the welcome screen: one slide for each main thing the site does
 * (owner, 15 Dec 2026: the site's own work first, "banner me bhi", with 2 or 3 more slides beside
 * the Hanuman ji one).
 *
 * The slides sit on top of each other in one grid cell, so the banner is as tall as the tallest
 * slide and does not jump when they change. They change with a soft fade (RULEBOOK Section 7),
 * every 8 seconds. The tabs above say what each slide is about, so people see the main things at
 * once and can open one without waiting. The slides stop changing on their own when someone picks
 * a tab, presses the pause button, points at or tabs into the banner, or has asked their phone for
 * less motion.
 */
export default function BannerSlider({ slides, label }: { slides: BannerSlide[]; label: string }) {
  const baseId = useId()
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [held, setHeld] = useState(false) // pointer over the banner, or focus inside it
  const [reduceMotion, setReduceMotion] = useState(false)
  const [twoRows, setTwoRows] = useState(false)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const controlsRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef<number | null>(null)
  const count = slides.length

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduceMotion(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // When the tabs do not fit on one line (a phone, a narrow box, or bigger text from the text size
  // setting), they go in two even rows instead of breaking up anyhow. Measured from the words on the
  // tabs, which are the same width either way, so it does not flip back and forth.
  useEffect(() => {
    const row = controlsRef.current
    if (!row || count < 2) return
    const measure = () => {
      const tabs = tabRefs.current.filter((t): t is HTMLButtonElement => t !== null)
      if (tabs.length === 0) return
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0
      let need = 0
      for (const tab of tabs) {
        const words = tab.firstElementChild as HTMLElement | null
        const style = getComputedStyle(tab)
        need += (words?.offsetWidth ?? 0) + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + gap
      }
      const pause = row.lastElementChild as HTMLElement | null
      if (pause && pause.getAttribute('role') !== 'tablist') need += pause.offsetWidth + gap
      setTwoRows(need > row.clientWidth)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(row)
    tabRefs.current.forEach((t) => t?.firstElementChild && ro.observe(t.firstElementChild))
    return () => ro.disconnect()
  }, [count, reduceMotion])

  const autoPlay = playing && !held && !reduceMotion && count > 1

  // A timeout per slide (not an interval), so picking a slide by hand gives it its full time
  useEffect(() => {
    if (!autoPlay) return
    const t = window.setTimeout(() => setActive((i) => (i + 1) % count), SECONDS_PER_SLIDE * 1000)
    return () => window.clearTimeout(t)
  }, [autoPlay, active, count])

  /** A slide picked by hand: show it, and stop changing on our own */
  const choose = useCallback(
    (i: number, focusTab = false) => {
      const next = (i + count) % count
      setActive(next)
      setPlaying(false)
      if (focusTab) tabRefs.current[next]?.focus()
    },
    [count],
  )

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const moves: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: count - 1 }
    if (e.key in moves) {
      e.preventDefault()
      choose(moves[e.key], true)
    }
  }

  if (count === 0) return null

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false)
      }}
    >
      {count > 1 && (
        <div ref={controlsRef} className="flex items-center justify-center gap-1.5 sm:gap-2 lg:justify-start">
          <div
            role="tablist"
            aria-label={label}
            className={twoRows ? 'grid flex-1 grid-cols-2 gap-1.5' : 'flex flex-wrap justify-center gap-1 sm:gap-2'}
          >
            {slides.map((s, i) => {
              const selected = i === active
              return (
                <button
                  key={s.label}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  id={`${baseId}-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`${baseId}-slide-${i}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => choose(i)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`min-h-[40px] rounded-full px-2.5 text-sm font-semibold transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-sacred-800 sm:px-4 sm:text-base ${
                    selected
                      ? 'bg-gold-500 text-sacred-900 shadow-sm'
                      : 'bg-white/10 text-cream-100 ring-1 ring-gold-400/40 hover:bg-white/20'
                  }`}
                >
                  <span className="whitespace-nowrap">{s.label}</span>
                </button>
              )
            })}
          </div>
          {!reduceMotion && (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Stop the slides changing' : 'Let the slides change on their own'}
              title={playing ? 'Pause' : 'Play'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-cream-200 ring-1 ring-gold-400/40 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
            >
              {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            </button>
          )}
        </div>
      )}

      <div
        className="grid"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null
        }}
        onTouchEnd={(e) => {
          const start = touchStartX.current
          touchStartX.current = null
          const end = e.changedTouches[0]?.clientX
          if (start == null || end == null) return
          const dx = end - start
          if (Math.abs(dx) > 60) choose(active + (dx < 0 ? 1 : -1))
        }}
      >
        {slides.map((s, i) => {
          const shown = i === active
          return (
            <div
              key={s.label}
              id={`${baseId}-slide-${i}`}
              role="tabpanel"
              aria-roledescription="slide"
              aria-labelledby={`${baseId}-tab-${i}`}
              aria-hidden={!shown}
              className={`[grid-area:1/1] transition-[opacity,visibility] duration-700 ease-out motion-reduce:duration-0 ${
                shown ? 'visible opacity-100' : 'invisible opacity-0'
              }`}
            >
              {s.content}
            </div>
          )
        })}
      </div>
    </div>
  )
}
