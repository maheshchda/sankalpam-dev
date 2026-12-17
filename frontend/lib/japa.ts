/**
 * Digital jap mala: what is counted, and where it is kept.
 *
 * Everything stays in this browser (localStorage). No login, nothing goes to the server.
 * RULEBOOK Section 10: take only the data that is needed.
 */

const KEY = 'sankalpam.japa.v1'

/** Mala sizes people commonly use. 108 is the full mala. */
export const TARGETS = [108, 54, 27, 21, 11] as const

/** How many days of history to keep (enough for a streak and a "this year" view later) */
const KEEP_DAYS = 400

export interface DayTotal {
  /** beads counted that day */
  b: number
  /** malas completed that day */
  m: number
}

export interface JapaState {
  target: number
  /** bell when a mala is complete */
  sound: boolean
  /** soft tick on every bead (off at first: many people chant in silence) */
  tick: boolean
  vibrate: boolean
  keepAwake: boolean
  /** '' means "no mantra, chant your own" */
  mantraId: string
  /** beads counted in the mala being chanted now (0..target) */
  count: number
  /** malas completed since the last "Start again" */
  rounds: number
  /** local date YYYY-MM-DD -> totals */
  days: Record<string, DayTotal>
}

export const DEFAULT_JAPA: JapaState = {
  target: 108,
  sound: true,
  tick: false,
  vibrate: true,
  keepAwake: false,
  mantraId: '',
  count: 0,
  rounds: 0,
  days: {},
}

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0

/** Reads the saved state. Anything missing or broken falls back to the default. */
export function loadJapa(): JapaState {
  if (typeof window === 'undefined') return { ...DEFAULT_JAPA }
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULT_JAPA }
    const s = JSON.parse(raw) as Partial<JapaState>
    const target = (TARGETS as readonly number[]).includes(s.target as number) ? (s.target as number) : DEFAULT_JAPA.target
    const days: Record<string, DayTotal> = {}
    if (s.days && typeof s.days === 'object') {
      Object.keys(s.days).forEach((k) => {
        const d = (s.days as Record<string, DayTotal>)[k]
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && d && isCount(d.b) && isCount(d.m)) days[k] = { b: d.b, m: d.m }
      })
    }
    return {
      target,
      sound: typeof s.sound === 'boolean' ? s.sound : DEFAULT_JAPA.sound,
      tick: typeof s.tick === 'boolean' ? s.tick : DEFAULT_JAPA.tick,
      vibrate: typeof s.vibrate === 'boolean' ? s.vibrate : DEFAULT_JAPA.vibrate,
      keepAwake: typeof s.keepAwake === 'boolean' ? s.keepAwake : DEFAULT_JAPA.keepAwake,
      mantraId: typeof s.mantraId === 'string' ? s.mantraId : '',
      count: isCount(s.count) ? Math.min(s.count, target) : 0,
      rounds: isCount(s.rounds) ? s.rounds : 0,
      days,
    }
  } catch {
    return { ...DEFAULT_JAPA }
  }
}

export function saveJapa(s: JapaState): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...s, days: pruneDays(s.days) }))
  } catch {
    // Private mode or storage full: the count still works, it just isn't remembered
  }
}

/** Local date as YYYY-MM-DD (not UTC, so the day changes at the person's own midnight) */
export function dayKey(d: Date = new Date()): string {
  const m = d.getMonth() + 1
  const day = d.getDate()
  return `${d.getFullYear()}-${m < 10 ? '0' : ''}${m}-${day < 10 ? '0' : ''}${day}`
}

function pruneDays(days: Record<string, DayTotal>): Record<string, DayTotal> {
  const keys = Object.keys(days).sort()
  if (keys.length <= KEEP_DAYS) return days
  const out: Record<string, DayTotal> = {}
  keys.slice(-KEEP_DAYS).forEach((k) => (out[k] = days[k]))
  return out
}

/**
 * Days in a row with some jaap. If today has none yet, the streak counted up to
 * yesterday still shows, so it doesn't look broken first thing in the morning.
 */
export function streakDays(days: Record<string, DayTotal>, now: Date = new Date()): number {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (!(days[dayKey(d)]?.b > 0)) d.setDate(d.getDate() - 1)
  let n = 0
  while (days[dayKey(d)]?.b > 0) {
    n += 1
    d.setDate(d.getDate() - 1)
  }
  return n
}

export type CountResult = { state: JapaState; completed: boolean }

/** One bead. When the mala fills up, it counts as one completed mala. */
export function addBead(s: JapaState, now: Date = new Date()): CountResult {
  const k = dayKey(now)
  const today = s.days[k] || { b: 0, m: 0 }
  // After a full mala the ring stays full until the next bead, which starts the new mala
  const start = s.count >= s.target ? 0 : s.count
  const count = start + 1
  const completed = count >= s.target
  return {
    completed,
    state: {
      ...s,
      count,
      rounds: completed ? s.rounds + 1 : s.rounds,
      days: { ...s.days, [k]: { b: today.b + 1, m: completed ? today.m + 1 : today.m } },
    },
  }
}

/** Takes back the last bead (for a tap by mistake). Also takes back a mala that bead had completed. */
export function removeBead(s: JapaState, now: Date = new Date()): JapaState {
  if (s.count <= 0) return s
  const k = dayKey(now)
  const today = s.days[k] || { b: 0, m: 0 }
  const wasComplete = s.count >= s.target
  return {
    ...s,
    count: s.count - 1,
    rounds: wasComplete ? Math.max(0, s.rounds - 1) : s.rounds,
    days: {
      ...s.days,
      [k]: { b: Math.max(0, today.b - 1), m: wasComplete ? Math.max(0, today.m - 1) : today.m },
    },
  }
}
