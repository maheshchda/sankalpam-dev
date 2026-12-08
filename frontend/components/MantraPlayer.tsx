'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, Repeat } from 'lucide-react'
import { useSetChantLine } from '@/components/ChantText'

/**
 * Listen to a mantra (owner, 8 Dec 2026: "mantra me muje ek play button chahiye jisko play krke
 * mantra play ho audio me"). A big Listen / Pause button, how far it has got, and Repeat, so it
 * can keep playing for jaap.
 *
 * The file loads only when Listen is pressed, so a slow connection loses nothing (RULEBOOK
 * Section 7). A chant nobody has checked yet says so under the button (RULEBOOK Section 6);
 * the page only passes one in on a local computer.
 *
 * With the time each line starts (lineStarts) and the text in a ChantSync, the line being sung is
 * highlighted as it plays (owner, 8 Dec 2026: "voice ke saath text highlight hoga chlte huye").
 */

interface MantraPlayerProps {
  src: string
  /** the mantra's name, for screen readers */
  name: string
  /** a person has listened and checked the pronunciation */
  checked: boolean
  /** the second each line of the text starts (audio.line_starts), for the highlight */
  lineStarts?: number[]
}

/** The highlight moves this much before the voice, so the eye is on the line as it begins */
const LEAD_SECONDS = 0.15

/** 75 -> "1:15" */
function clock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const s = Math.floor(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** The line being sung at this moment: the last one that has started (the first, before any has) */
function lineAt(starts: number[], seconds: number): number {
  let i = 0
  while (i + 1 < starts.length && starts[i + 1] <= seconds) i++
  return i
}

export default function MantraPlayer({ src, name, checked, lineStarts }: MantraPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [failed, setFailed] = useState(false)
  const setLine = useSetChantLine()
  const shownLine = useRef(-1)

  useEffect(() => {
    if (audioRef.current) audioRef.current.loop = repeat
  }, [repeat])

  /** Tell the text which line is being sung at this moment, if that changed */
  const showLine = useCallback(
    (seconds: number) => {
      if (!setLine || !lineStarts?.length) return
      const line = lineAt(lineStarts, seconds + LEAD_SECONDS)
      if (line !== shownLine.current) {
        shownLine.current = line
        setLine(line)
      }
    },
    [setLine, lineStarts],
  )

  // While it plays, follow the voice every frame: timeupdate alone comes only about 4 times a second.
  // (A page the browser is not drawing gets no frames; timeupdate below still keeps the line right.)
  // On pause the line stays lit, to show where it stopped.
  useEffect(() => {
    if (!playing || !setLine || !lineStarts?.length) return
    let frame = 0
    const follow = () => {
      if (audioRef.current) showLine(audioRef.current.currentTime)
      frame = requestAnimationFrame(follow)
    }
    frame = requestAnimationFrame(follow)
    return () => cancelAnimationFrame(frame)
  }, [playing, setLine, lineStarts, showLine])

  async function toggle() {
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      return
    }
    try {
      setFailed(false)
      await audio.play()
    } catch {
      setFailed(true)
      setPlaying(false)
    }
  }

  const share = duration > 0 ? Math.min(1, time / duration) : 0

  return (
    <div className="w-full max-w-sm">
      <audio
        ref={audioRef}
        src={src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false)
          setTime(0)
          shownLine.current = -1
          setLine?.(-1)
        }}
        onTimeUpdate={(e) => {
          setTime(e.currentTarget.currentTime)
          if (!e.currentTarget.paused) showLine(e.currentTarget.currentTime)
        }}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onError={() => {
          setFailed(true)
          setPlaying(false)
        }}
      />

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={toggle}
          className="gold-btn min-w-[9.5rem] text-lg"
          aria-label={playing ? `Pause ${name}` : `Listen to ${name}`}
        >
          {playing ? (
            <Pause className="h-5 w-5" aria-hidden="true" fill="currentColor" />
          ) : (
            <Play className="h-5 w-5" aria-hidden="true" fill="currentColor" />
          )}
          {playing ? 'Pause' : 'Listen'}
        </button>
        <button
          type="button"
          onClick={() => setRepeat((r) => !r)}
          aria-pressed={repeat}
          className={`outline-btn ${repeat ? '!border-gold-600 !bg-gold-400/20 text-sacred-800' : ''}`}
        >
          <Repeat className="h-5 w-5" aria-hidden="true" />
          {repeat ? 'Repeat on' : 'Repeat'}
        </button>
      </div>

      {/* How far it has got (for the eye only: the buttons already say what is happening) */}
      <div aria-hidden="true" className="mt-4 flex items-center gap-3 text-sm tabular-nums text-stone-600">
        <span className="w-9 text-right">{clock(time)}</span>
        <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-cream-300">
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-gold-500"
            style={{ width: `${share * 100}%` }}
          />
        </span>
        <span className="w-9">{clock(duration)}</span>
      </div>

      {failed && (
        <p role="status" className="mt-3 text-sm text-sacred-700">
          The sound could not be played. Please check your connection and try again.
        </p>
      )}
      {!checked && (
        <p className="mt-3 text-sm leading-relaxed text-stone-600">
          Draft audio: an AI voice. A pandit has not yet checked the pronunciation, so it is not on the live website.
        </p>
      )}
    </div>
  )
}
