'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { BookOpen, Minus, RotateCcw } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import RudrakshaMala from '@/components/RudrakshaMala'
import { Painting } from '@/components/art/Paintings'
import { STATUS_TEXT, findJapaMantra, japaMantras } from '@/lib/mantras'
import {
  DEFAULT_JAPA,
  TARGETS,
  addBead,
  dayKey,
  loadJapa,
  removeBead,
  saveJapa,
  streakDays,
  type JapaState,
} from '@/lib/japa'

/**
 * Digital rudraksha jap mala (owner, 7 Dec 2026: "digital rudrasks mala ... jisko count laga krr
 * meditation krrr ske"). Tap the mala for each mantra; a bell and a buzz mark a full mala.
 * No login: the count is kept in this browser only. Plan: docs/mantra-and-jap-mala-plan.md
 */

type WakeLockLike = { release: () => Promise<void>; addEventListener?: (type: 'release', fn: () => void) => void }
type NavigatorWithWakeLock = Navigator & { wakeLock?: { request: (type: 'screen') => Promise<WakeLockLike> } }

// ── Sounds, made in the browser (no audio files to download) ──────────────────────
let audioCtx: AudioContext | null = null

function getAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!audioCtx) audioCtx = new AC()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return audioCtx
}

/** A short, quiet tick for one bead */
function playTick() {
  const c = getAudio()
  if (!c) return
  const t = c.currentTime
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(900, t)
  o.frequency.exponentialRampToValueAtTime(500, t + 0.04)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.08, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06)
  o.connect(g)
  g.connect(c.destination)
  o.start(t)
  o.stop(t + 0.08)
}

/** A bell-like tone (a few sine partials fading out) for a full mala */
function playBell() {
  const c = getAudio()
  if (!c) return
  const t = c.currentTime
  const partials: Array<[number, number, number]> = [
    // [frequency ratio, loudness, seconds to fade]
    [1, 0.18, 3.2],
    [2, 0.08, 2.2],
    [2.76, 0.06, 1.6],
    [5.4, 0.03, 0.9],
  ]
  partials.forEach(([ratio, vol, dur]) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.value = 523.25 * ratio
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g)
    g.connect(c.destination)
    o.start(t)
    o.stop(t + dur + 0.05)
  })
}

function buzz(pattern: number | number[]) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  // Phones only vibrate after the person has touched the page; skip the call before that
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation
  if (activation && !activation.hasBeenActive) return
  navigator.vibrate(pattern)
}

export default function MalaPage() {
  const [s, setS] = useState<JapaState>(DEFAULT_JAPA)
  const [ready, setReady] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [canVibrate, setCanVibrate] = useState(false)
  const [canWakeLock, setCanWakeLock] = useState(false)
  const [screenHeld, setScreenHeld] = useState(false)

  // The latest state, so fast taps never count from an old value
  const sRef = useRef(s)
  sRef.current = s
  const malaRef = useRef<HTMLButtonElement>(null)
  const resetRef = useRef<HTMLButtonElement>(null)
  const noRef = useRef<HTMLButtonElement>(null)
  const wakeRef = useRef<WakeLockLike | null>(null)

  // Only the short mantras: a chalisa or aarti is read, not counted bead by bead
  const mantras = japaMantras()
  const mantra = findJapaMantra(s.mantraId)

  // Load what this browser remembers. ?mantra=<id> (from a mantra page) picks the mantra.
  useEffect(() => {
    const loaded = loadJapa()
    const fromUrl = new URLSearchParams(window.location.search).get('mantra')
    if (fromUrl && findJapaMantra(fromUrl)) loaded.mantraId = fromUrl
    else if (loaded.mantraId && !findJapaMantra(loaded.mantraId)) loaded.mantraId = ''
    sRef.current = loaded
    setS(loaded)
    setCanVibrate(typeof navigator.vibrate === 'function')
    setCanWakeLock('wakeLock' in navigator)
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) saveJapa(s)
  }, [s, ready])

  const commit = (next: JapaState) => {
    sRef.current = next
    setS(next)
  }

  const countBead = useCallback(() => {
    if (!ready) return
    const { state, completed } = addBead(sRef.current)
    sRef.current = state
    setS(state)
    setConfirmReset(false)
    if (completed) {
      if (state.sound) playBell()
      if (state.vibrate) buzz([90, 60, 90, 60, 220])
      setAnnounce(`Mala ${state.rounds} complete.`)
    } else {
      if (state.tick) playTick()
      if (state.vibrate) buzz(15)
      setAnnounce(String(state.count))
    }
  }, [ready])

  // Space or Enter counts when nothing else on the page has focus
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return
      if (document.activeElement && document.activeElement !== document.body) return
      e.preventDefault()
      countBead()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [countBead])

  // Two-step "Start again": move focus into the question, and back when it closes
  const askedReset = useRef(false)
  useEffect(() => {
    if (confirmReset) {
      askedReset.current = true
      noRef.current?.focus()
    } else if (askedReset.current) {
      askedReset.current = false
      if (document.activeElement === document.body) (resetRef.current || malaRef.current)?.focus()
    }
  }, [confirmReset])

  // Keep the screen on while this page is open (where the browser allows it).
  // The browser lets go when the tab is hidden, so take it again when the tab comes back.
  useEffect(() => {
    if (!ready || !s.keepAwake || !canWakeLock) return
    let stopped = false
    const nav = navigator as NavigatorWithWakeLock
    const take = async () => {
      if (stopped || wakeRef.current || document.visibilityState !== 'visible' || !nav.wakeLock) return
      try {
        const lock = await nav.wakeLock.request('screen')
        if (stopped) {
          void lock.release()
          return
        }
        wakeRef.current = lock
        setScreenHeld(true)
        lock.addEventListener?.('release', () => {
          if (wakeRef.current === lock) wakeRef.current = null
          setScreenHeld(false)
        })
      } catch {
        setScreenHeld(false)
      }
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') void take()
    }
    void take()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', onVisible)
      const lock = wakeRef.current
      wakeRef.current = null
      setScreenHeld(false)
      if (lock) void lock.release()
    }
  }, [ready, s.keepAwake, canWakeLock])

  const undo = () => {
    const next = removeBead(sRef.current)
    commit(next)
    setAnnounce(`${next.count} of ${next.target}.`)
  }

  const startAgain = () => {
    commit({ ...sRef.current, count: 0, rounds: 0 })
    setConfirmReset(false)
    setAnnounce('Count cleared.')
    askedReset.current = false
    malaRef.current?.focus()
  }

  const update = (patch: Partial<JapaState>) => commit({ ...sRef.current, ...patch })

  const complete = s.count >= s.target
  // The size can change between malas, not in the middle of one (that would lose the count)
  const midMala = s.count > 0 && !complete
  const today = s.days[dayKey()] || { b: 0, m: 0 }
  const streak = streakDays(s.days)

  return (
    <div className="page-bg">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        <h1 className="font-display text-3xl font-bold text-sacred-800 sm:text-4xl">Jap Mala</h1>
        <p className="mt-1 text-stone-600">
          Tap the mala once for each mantra you chant.
          {mantras.length > 0 && !mantra && (
            <>
              {' '}
              <a href="#mala-mantra" className="gold-link">
                Choose a mantra
              </a>{' '}
              or chant your own.
            </>
          )}
        </p>

        {mantra && (
          <section aria-label="Mantra" className="sacred-card mt-5 px-4 py-4 text-center sm:p-5">
            <p lang="sa" className="whitespace-pre-line font-display text-xl leading-relaxed text-sacred-800 sm:text-2xl">
              {mantra.moolpath}
            </p>
            {mantra.transliteration.en && mantra.transliteration.en !== mantra.moolpath && (
              <p className="mt-1 whitespace-pre-line text-stone-600">{mantra.transliteration.en}</p>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
              {mantra.status !== 'published' && (
                <span className="rounded-full bg-cream-200 px-3 py-1 font-medium text-sacred-700 ring-1 ring-gold-500/40">
                  {STATUS_TEXT[mantra.status]}
                </span>
              )}
              <Link href={`/mantras/${mantra.id}`} className="gold-link inline-flex min-h-[44px] items-center gap-1.5">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Meaning and when to chant
              </Link>
              <a href="#mala-mantra" className="gold-link inline-flex min-h-[44px] items-center">
                Change mantra
              </a>
            </div>
          </section>
        )}

        <div className="relative mt-6 flex flex-col items-center">
          {/* Hanuman ji dancing in bhakti (owner's idea, 8 Dec 2026; made larger the same day: "bahut
              chhote dikh rahe hain"), to the right of the mala and level with its bottom (the mala is
              442px tall here). He reaches out past the column into the page's side margin. Placed
              absolutely, so nothing moves; large screens only. */}
          <Painting
            name="hanumanBhaktiDance"
            className="absolute -right-24 top-[13.5rem] hidden h-56 w-56 lg:block xl:-right-40 xl:top-[9.5rem] xl:h-72 xl:w-72"
          />
          <button
            ref={malaRef}
            type="button"
            onClick={countBead}
            onKeyDown={(e) => {
              // Holding Enter down should not count many beads
              if (e.repeat) e.preventDefault()
            }}
            aria-label={`Count one bead. ${s.count} of ${s.target} counted.`}
            aria-describedby="mala-hint"
            className="relative w-full max-w-[23rem] select-none rounded-[2rem] touch-manipulation [-webkit-tap-highlight-color:transparent] focus:outline-none focus-visible:ring-4 focus-visible:ring-gold-500 focus-visible:ring-offset-4 focus-visible:ring-offset-cream-100 sm:max-w-[26rem]"
          >
            <RudrakshaMala total={s.target} count={s.count} />
            {/* the count, in the middle of the ring (the ring's centre sits a little above the middle of the drawing) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-[7%]"
            >
              <span className="font-display text-6xl font-bold tabular-nums text-sacred-800 sm:text-7xl">{s.count}</span>
              <span className="text-lg text-stone-600">of {s.target}</span>
              <span className={`mt-2 text-sm font-semibold ${complete ? 'text-gold-700' : 'text-stone-600'}`}>
                {complete ? `Mala ${s.rounds} complete` : `Mala ${s.rounds + 1}`}
              </span>
            </span>
          </button>
          <p id="mala-hint" className="mt-2 text-center text-sm text-stone-600">
            Tap anywhere on the mala. On a keyboard, press Space.
          </p>
          <p role="status" aria-live="polite" className="sr-only">
            {announce}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={undo} disabled={s.count === 0} className="outline-btn">
              <Minus className="h-4 w-4" aria-hidden="true" />
              Undo one bead
            </button>
            {!confirmReset ? (
              <button
                ref={resetRef}
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={s.count === 0 && s.rounds === 0}
                className="outline-btn"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Start again
              </button>
            ) : (
              <div
                role="group"
                aria-labelledby="reset-q"
                className="flex flex-wrap items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-sacred-500/30"
              >
                <span id="reset-q" className="px-1 text-sm text-stone-700">
                  Clear this count? Today&apos;s total stays.
                </span>
                <button type="button" onClick={startAgain} className="sacred-btn">
                  Yes, start again
                </button>
                <button ref={noRef} type="button" onClick={() => setConfirmReset(false)} className="outline-btn">
                  No
                </button>
              </div>
            )}
          </div>
        </div>

        <section aria-labelledby="today-h" className="sacred-card mt-8 p-4 sm:p-5">
          <h2 id="today-h" className="font-display text-lg font-semibold text-sacred-800">
            Today
          </h2>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-cream-100 px-2 py-3">
              <dt className="text-xs text-stone-600 sm:text-sm">Beads</dt>
              <dd className="font-display text-2xl font-bold tabular-nums text-sacred-800">{ready ? today.b : '–'}</dd>
            </div>
            <div className="rounded-lg bg-cream-100 px-2 py-3">
              <dt className="text-xs text-stone-600 sm:text-sm">Malas</dt>
              <dd className="font-display text-2xl font-bold tabular-nums text-sacred-800">{ready ? today.m : '–'}</dd>
            </div>
            <div className="rounded-lg bg-cream-100 px-2 py-3">
              <dt className="text-xs text-stone-600 sm:text-sm">Days in a row</dt>
              <dd className="font-display text-2xl font-bold tabular-nums text-sacred-800">{ready ? streak : '–'}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-stone-600 sm:text-sm">
            Kept only on this phone or computer. Nothing is sent to us, and no login is needed.
          </p>
        </section>

        <section aria-labelledby="settings-h" className="sacred-card mt-6 p-4 sm:p-5">
          <h2 id="settings-h" className="font-display text-lg font-semibold text-sacred-800">
            Settings
          </h2>

          {mantras.length > 0 && (
            <>
              <label htmlFor="mala-mantra" className="mt-3 block text-sm font-semibold text-sacred-700">
                Mantra
              </label>
              <select
                id="mala-mantra"
                className="sacred-input mt-1"
                value={s.mantraId}
                onChange={(e) => update({ mantraId: e.target.value })}
              >
                <option value="">No mantra (chant your own)</option>
                {mantras.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name.en}
                  </option>
                ))}
              </select>
            </>
          )}

          <label htmlFor="mala-size" className="mt-4 block text-sm font-semibold text-sacred-700">
            Beads in one mala
          </label>
          <select
            id="mala-size"
            className="sacred-input mt-1 max-w-[12rem]"
            value={s.target}
            disabled={midMala}
            aria-describedby={midMala ? 'mala-size-hint' : undefined}
            onChange={(e) => update({ target: Number(e.target.value), count: 0 })}
          >
            {TARGETS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {midMala && (
            <p id="mala-size-hint" className="mt-1 text-sm text-stone-600">
              To change this, finish the mala or start again.
            </p>
          )}

          <div className="mt-4 space-y-1">
            <Toggle id="mala-sound" checked={s.sound} onChange={(v) => update({ sound: v })}>
              Bell when a mala is complete
            </Toggle>
            <Toggle id="mala-tick" checked={s.tick} onChange={(v) => update({ tick: v })}>
              Soft tick on every bead
            </Toggle>
            {canVibrate && (
              <Toggle id="mala-vibrate" checked={s.vibrate} onChange={(v) => update({ vibrate: v })}>
                Vibrate on every bead
              </Toggle>
            )}
            {canWakeLock && (
              <Toggle id="mala-awake" checked={s.keepAwake} onChange={(v) => update({ keepAwake: v })}>
                Keep the screen on
                {s.keepAwake && (
                  <span className="block text-sm font-normal text-stone-600">
                    {screenHeld ? 'On while this page is open.' : 'This browser did not allow it just now.'}
                  </span>
                )}
              </Toggle>
            )}
          </div>
        </section>

        <p className="mt-8 text-sm leading-relaxed text-stone-600">
          Sit comfortably and breathe normally. Jaap is for prayer and a calm mind. This is not medical advice: if
          you have an illness or an injury, or are pregnant, ask your doctor before long sitting or breathing
          practices.
        </p>
      </main>
    </div>
  )
}

function Toggle({
  id,
  checked,
  onChange,
  children,
}: {
  id: string
  checked: boolean
  onChange: (v: boolean) => void
  children: ReactNode
}) {
  return (
    <label htmlFor={id} className="flex min-h-[44px] cursor-pointer items-start gap-3 py-2 text-base font-medium text-stone-800">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 rounded border-stone-400 text-gold-600 focus:ring-gold-500"
      />
      <span>{children}</span>
    </label>
  )
}
