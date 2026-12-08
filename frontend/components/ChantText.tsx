'use client'

import { Fragment, ReactNode, createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'

/**
 * A mantra's text with the line being sung highlighted (owner, 8 Dec 2026: "voice ke saath text
 * highlight hoga chlte huye"). MantraPlayer says which line is playing; ChantText lights it up.
 *
 * Calm, like the Sankalpam lines: only the colour changes (no zoom, so the text never moves), and the
 * page follows the voice only while the reader is following too. Someone who has scrolled away to read
 * the meaning is left where they are; people who ask their phone for less motion get no smooth scroll.
 *
 * The times come from audio/make-line-timings.py (audio.line_starts, one per line of the text that is
 * not empty). Without them nothing lights up, and the text looks exactly as before.
 */

const LineContext = createContext(-1)
const SetLineContext = createContext<((line: number) => void) | null>(null)

/** Put the player and the text inside this, so the player can tell the text which line is playing */
export function ChantSync({ children }: { children: ReactNode }) {
  const [line, setLine] = useState(-1)
  return (
    <SetLineContext.Provider value={setLine}>
      <LineContext.Provider value={line}>{children}</LineContext.Provider>
    </SetLineContext.Provider>
  )
}

/** For MantraPlayer: tells the text which line is playing (-1: none). Null outside ChantSync. */
export function useSetChantLine(): ((line: number) => void) | null {
  return useContext(SetLineContext)
}

interface ChantTextProps {
  /** the text as the page shows it: lines, with an empty line between verses */
  text: string
  lang: string
  className?: string
}

export function ChantText({ text, lang, className = '' }: ChantTextProps) {
  const line = useContext(LineContext)
  const rootRef = useRef<HTMLParagraphElement>(null)
  const lastLine = useRef(-1)

  // Each row of the text and, for the rows that are not empty, their number among the lines
  const rows = useMemo(() => {
    let n = 0
    return text.split('\n').map((row) => ({ row, line: row.trim() ? n++ : -1 }))
  }, [text])

  // Keep the line being sung in view, but only if the reader was looking at the one before it
  useEffect(() => {
    const prev = lastLine.current
    lastLine.current = line
    const root = rootRef.current
    if (!root || line < 0 || prev < 0 || prev === line) return // just started: leave the page where it is
    const lineEl = (i: number) => root.querySelector<HTMLElement>(`[data-line="${i}"]`)
    const before = lineEl(prev)?.getBoundingClientRect()
    const el = lineEl(line)
    if (!before || !el) return
    const height = window.innerHeight
    if (before.bottom < 0 || before.top > height) return // scrolled away to read something else
    const now = el.getBoundingClientRect()
    if (now.top >= height * 0.2 && now.bottom <= height * 0.75) return // already well in view
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [line])

  // The same text, row for row (whitespace-pre-line keeps the breaks), each line in its own span
  return (
    <p ref={rootRef} lang={lang} className={className}>
      {rows.map(({ row, line: i }, k) => (
        <Fragment key={k}>
          {k > 0 && '\n'}
          {i < 0 ? (
            row
          ) : (
            <span
              data-line={i}
              aria-current={i === line ? 'true' : undefined}
              className={`-mx-1.5 box-decoration-clone rounded-md px-1.5 py-0.5 transition-colors duration-500 ease-out motion-reduce:transition-none ${
                i === line ? 'bg-gold-500/20 text-sacred-900' : ''
              }`}
            >
              {row}
            </span>
          )}
        </Fragment>
      ))}
    </p>
  )
}
