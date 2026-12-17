'use client'

import { ReactNode, useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/**
 * The sankalpam text, one line at a time, with the line being read highlighted.
 *
 * Calm on purpose: lines fade in once, one after another; the highlight moves by
 * changing colour only (no zoom, no size change, so the text never jumps); and while
 * it plays, the box scrolls gently so the line being read stays in view.
 * People who ask their phone for less motion get no fade and no smooth scroll.
 */

type Props = {
  lines: string[]
  currentLine: number
  /** Scroll along with the reading only while it plays, so it never fights someone reading at their own pace */
  isPlaying: boolean
  renderLine?: (line: string, index: number) => ReactNode
  className?: string
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const

export default function SankalpamLines({ lines, currentLine, isPlaying, renderLine, className = '' }: Props) {
  const boxRef = useRef<HTMLDivElement | null>(null)
  const lineRefs = useRef<(HTMLDivElement | null)[]>([])
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!isPlaying) return
    const box = boxRef.current
    const el = lineRefs.current[currentLine]
    if (!box || !el) return
    // Keep the line about a third of the way down the box
    const top = el.offsetTop - box.clientHeight / 3
    box.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [currentLine, isPlaying, reduceMotion])

  return (
    <div
      ref={boxRef}
      className={`relative rounded-xl border border-cream-300 bg-cream-50 p-4 sm:p-6 min-h-[300px] max-h-[600px] overflow-y-auto ${className}`}
    >
      {lines.map((line, index) => {
        const current = currentLine === index
        return (
          <motion.div
            key={index}
            ref={(el) => {
              lineRefs.current[index] = el
            }}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT, delay: Math.min(index, 14) * 0.035 }}
            aria-current={current ? 'true' : undefined}
            className={`mb-2 rounded-lg border-l-4 px-3 py-2 text-lg leading-relaxed transition-colors duration-500 ease-out ${
              current
                ? 'border-gold-500 bg-gold-500/15 text-sacred-900'
                : 'border-transparent text-stone-700'
            }`}
          >
            {renderLine ? renderLine(line, index) : line}
          </motion.div>
        )
      })}
    </div>
  )
}
