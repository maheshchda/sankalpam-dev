/**
 * Sounds of the jap mala, and the jap that plays by itself.
 *
 * The bell and the tick are made in the browser: no sound file to download, and nothing taken from the
 * internet (RULEBOOK Section 12). The mantra is the chant on its own page (audio.chant in mantras.json).
 *
 * The jap (owner, 8 Dec 2026): "jap start hone pe bell ki awaaz aayegi fir mantra chlega jo bhi select
 * hoga, complete hone pr 2 bell ki awaaz, second beat pe jayega mala ki ... 11 ka krra hoga toh 11 baar,
 * 108 ka kiya hoga toh 108 baar". So: one bell, the mantra, two bells, and on the second bell the mala
 * moves on one bead; then the mantra again, until the mala is full.
 *
 * Everything plays through one AudioContext, so the bells and the mantra keep time on its clock, and
 * after the first tap no browser stops the next mantra from starting. The bells are a sound of their
 * own, beside the mantra (RULEBOOK Section 6: "ghanti/shankh alag track pe").
 */

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } }

let audioCtx: AudioContext | null = null

export function getAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!audioCtx) audioCtx = new AC()
  // Phones pause it when the page is hidden or a call comes; take it up again
  if (audioCtx.state !== 'running' && audioCtx.state !== 'closed') void audioCtx.resume().catch(() => undefined)
  return audioCtx
}

/**
 * iPhone: play even with the ring/silent switch on, as a music app does (Safari 17 and later).
 * Only for the jap, which is listened to: a tick while tapping should not stop other sound on the phone.
 */
function playEvenOnSilent() {
  const session = typeof navigator === 'undefined' ? undefined : (navigator as AudioSessionNavigator).audioSession
  if (!session) return
  try {
    session.type = 'playback'
  } catch {
    // not allowed here: the jap still plays, the switch decides
  }
}

/** A short, quiet tick for one bead */
export function playTick() {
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

// ── The ghanti: a small brass bell ────────────────────────────────────────────────
// Its partials are not in tune with each other, as on a real bell, and the strong ones come in close
// pairs that beat against each other: the shimmer of a bell ringing out. Tried by ear against other
// settings (8 Dec 2026); this one sounded most like a small temple bell. About as loud as the chants.
const GHANTI_HZ = 660
/** [frequency ratio, loudness, seconds to fade out] */
const GHANTI_PARTIALS: Array<[number, number, number]> = [
  [1, 0.13, 4.5],
  [1.004, 0.09, 4.2],
  [2.4, 0.09, 3.2],
  [2.42, 0.05, 3.0],
  [4.1, 0.07, 2.2],
  [4.13, 0.04, 2.0],
  [6.2, 0.05, 1.4],
  [8.6, 0.035, 0.9],
  [11.3, 0.02, 0.5],
]
/** the clapper's knock: a burst of noise this bright, this loud, this short */
const KNOCK = { hz: 4000, q: 0.8, vol: 0.12, fade: 0.03 }
const ATTACK = 0.004

let knockNoise: AudioBuffer | null = null

/** One strike of the ghanti at `at` (seconds on the context's clock), into `out` */
export function ghanti(c: AudioContext, out: AudioNode, at: number) {
  GHANTI_PARTIALS.forEach(([ratio, vol, fade]) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.value = GHANTI_HZ * ratio
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(vol, at + ATTACK)
    g.gain.exponentialRampToValueAtTime(0.0001, at + fade)
    o.connect(g)
    g.connect(out)
    o.start(at)
    o.stop(at + fade + 0.05)
  })
  if (!knockNoise || knockNoise.sampleRate !== c.sampleRate) {
    knockNoise = c.createBuffer(1, Math.ceil(c.sampleRate * (KNOCK.fade + 0.02)), c.sampleRate)
    const d = knockNoise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const n = c.createBufferSource()
  n.buffer = knockNoise
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = KNOCK.hz
  f.Q.value = KNOCK.q
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(KNOCK.vol, at + ATTACK)
  g.gain.exponentialRampToValueAtTime(0.0001, at + KNOCK.fade)
  n.connect(f)
  f.connect(g)
  g.connect(out)
  n.start(at)
}

/** One strike of the ghanti now (a full mala, counted by hand) */
export function playGhanti() {
  const c = getAudio()
  if (c) ghanti(c, c.destination, c.currentTime + 0.01)
}

// ── The mantra's sound ─────────────────────────────────────────────────────────────
const fetched = new Map<string, Promise<ArrayBuffer>>()
const decoded = new Map<string, Promise<AudioBuffer>>()

async function download(src: string): Promise<ArrayBuffer> {
  let r = await fetch(src)
  // The browser can hand back only a piece of the file from its cache (status 206): a player that
  // stopped loading partway left it there. Seen 8 Dec 2026: Om played as its first 0.6 s. Then fetch
  // the whole file from the server.
  if (r.status === 206) r = await fetch(src, { cache: 'reload' })
  if (!r.ok) throw new Error(`${src}: ${r.status}`)
  return r.arrayBuffer()
}

/** Start downloading a chant, so the jap starts without waiting */
export function prefetchChant(src: string) {
  if (fetched.has(src)) return
  const p = download(src)
  fetched.set(src, p)
  p.catch(() => fetched.delete(src)) // try again next time
}

function chantBuffer(c: AudioContext, src: string): Promise<AudioBuffer> {
  let p = decoded.get(src)
  if (!p) {
    prefetchChant(src)
    p = (fetched.get(src) as Promise<ArrayBuffer>).then((data) => c.decodeAudioData(data.slice(0)))
    decoded.set(src, p)
    p.catch(() => decoded.delete(src))
  }
  return p
}

// ── The jap that plays by itself ───────────────────────────────────────────────────
export type JapPhase = 'off' | 'starting' | 'chanting' | 'bells'

/** seconds from the first bell to the mantra (the bell rings out a little first) */
const BELL_TO_MANTRA = 1.8
/** seconds between the two bells after each mantra */
const BELL_GAP = 0.7
/** seconds from the second bell to the next mantra */
const BELLS_TO_MANTRA = 1.6

export interface AutoJapEvents {
  /** The mantra was chanted through and the second bell rang: count one bead. True if that filled the mala. */
  bead: () => boolean
  phase: (p: JapPhase) => void
  /** the chant could not be loaded or played */
  failed: () => void
}

export class AutoJap {
  private c: AudioContext | null = null
  private out: GainNode | null = null
  private chant: AudioBuffer | null = null
  private voice: AudioBufferSourceNode | null = null
  private timers: Array<ReturnType<typeof setTimeout>> = []
  private over = false
  /** a mantra was chanted through, and its bead is not counted yet */
  private beadDue = false

  constructor(
    private readonly src: string,
    private readonly on: AutoJapEvents,
  ) {}

  /** Call it from the tap or click that starts the jap: browsers let sound start only from one */
  start() {
    playEvenOnSilent()
    const c = getAudio()
    if (!c) {
      this.fail()
      return
    }
    this.c = c
    this.out = c.createGain()
    this.out.connect(c.destination)
    const t0 = c.currentTime + 0.05
    ghanti(c, this.out, t0)
    this.on.phase('starting')
    chantBuffer(c, this.src).then(
      (buf) => {
        if (this.over) return
        this.chant = buf
        this.sing(Math.max(t0 + BELL_TO_MANTRA, c.currentTime + 0.05))
      },
      () => this.fail(),
    )
  }

  /** Pause: the mantra stops at once. A mantra already chanted through still gets its bead. */
  stop() {
    if (this.over) return
    if (this.beadDue) {
      this.beadDue = false
      this.on.bead()
    }
    this.end(true)
  }

  /** Leaving the page: stop, and count nothing more */
  dispose() {
    this.beadDue = false
    this.end(true)
  }

  private sing(at: number) {
    const c = this.c as AudioContext
    const v = c.createBufferSource()
    v.buffer = this.chant
    v.connect(this.out as GainNode)
    v.onended = () => {
      if (!this.over && this.voice === v) this.chanted()
    }
    v.start(at)
    this.voice = v
    this.when(at, () => this.on.phase('chanting'))
  }

  private chanted() {
    const c = this.c as AudioContext
    const out = this.out as GainNode
    const t = c.currentTime + 0.02
    ghanti(c, out, t)
    ghanti(c, out, t + BELL_GAP)
    this.voice = null
    this.beadDue = true
    this.on.phase('bells')
    this.when(t + BELL_GAP, () => {
      this.beadDue = false
      if (this.on.bead()) this.end(false)
      else this.sing(c.currentTime + BELLS_TO_MANTRA)
    })
  }

  /** cut: stop the sound now (pause); otherwise let the last two bells ring out (the mala is full) */
  private end(cut: boolean) {
    if (this.over) return
    this.over = true
    this.timers.forEach(clearTimeout)
    this.timers = []
    const c = this.c
    const out = this.out
    if (c && out) {
      if (cut) {
        out.gain.setValueAtTime(out.gain.value, c.currentTime)
        out.gain.linearRampToValueAtTime(0, c.currentTime + 0.15)
        try {
          this.voice?.stop(c.currentTime + 0.2)
        } catch {
          // already stopped
        }
      }
      setTimeout(() => out.disconnect(), cut ? 400 : 6000)
    }
    this.voice = null
    this.on.phase('off')
  }

  private fail() {
    if (this.over) return
    this.end(true)
    this.on.failed()
  }

  /** run fn when the context's clock reaches `at` (unless the jap has stopped by then) */
  private when(at: number, fn: () => void) {
    const c = this.c as AudioContext
    const ms = Math.max(0, (at - c.currentTime) * 1000)
    this.timers.push(
      setTimeout(() => {
        if (!this.over) fn()
      }, ms),
    )
  }
}
