/**
 * Keeps what someone typed on a long form (place, language, family members, ...)
 * so that going Back, or reloading a page that got stuck while the sankalpam was
 * being made, does not make them fill everything in again.
 *
 * It uses sessionStorage: the details stay while this browser tab is open and are
 * gone when the tab is closed. Logging out removes them too (see lib/auth.tsx),
 * so the next person on a shared phone does not see them.
 */

const PREFIX = 'ps-draft:'

export function readDraft<T extends object>(key: string): Partial<T> | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(PREFIX + key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Partial<T>) : null
  } catch {
    return null
  }
}

export function saveDraft<T extends object>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Storage full or blocked (private mode): the form still works, it just is not kept
  }
}

/** Removes every saved form draft (used on logout). */
export function clearAllDrafts(): void {
  if (typeof window === 'undefined') return
  try {
    const keys: string[] = []
    for (let i = 0; i < window.sessionStorage.length; i++) {
      const k = window.sessionStorage.key(i)
      if (k && k.startsWith(PREFIX)) keys.push(k)
    }
    keys.forEach((k) => window.sessionStorage.removeItem(k))
  } catch {
    // ignore
  }
}

export function isString(v: unknown): v is string {
  return typeof v === 'string'
}

export function isIdList(v: unknown): v is number[] {
  return Array.isArray(v) && v.every((x) => typeof x === 'number' && Number.isFinite(x))
}
