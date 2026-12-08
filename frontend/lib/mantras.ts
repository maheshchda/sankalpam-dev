import data from '@/data/mantras.json'

/**
 * Mantras for the Mantra section and the jap mala.
 * The text is kept in content/mantras/ (outside the code) and copied here by content/sync-to-site.py.
 *
 * RULEBOOK Section 4: only `published` mantras go on the live site. A local computer
 * (next dev) also shows drafts, marked "Draft", so they can be read and checked.
 */

type Langs = Partial<Record<'en' | 'hi' | 'te', string>>

/** The mantra's sound. Files live in audio/ and content/sync-to-site.py copies them to public/audio/. */
export interface MantraAudio {
  /** the chant, as a path inside audio/, e.g. "mantras/shiva/om-namah-shivaya.mp3" */
  chant?: string
  /** where the voice came from (an AI voice or a person) */
  chant_voice?: string
  /** who listened and checked the pronunciation; empty means not checked yet (RULEBOOK Section 6) */
  chant_reviewed_by?: string
  meaning?: Langs
  /** the second each line of the text starts in the chant, one per line that is not empty, for the
   *  highlight (audio/make-line-timings.py; content/sync-to-site.py checks they fit the chant) */
  line_starts?: number[]
  /** the chant file the times were measured on */
  line_starts_sha1?: string
}

export interface Mantra {
  id: string
  deity: string
  type: string
  order?: number
  name: Langs & { en: string }
  /** The original Sanskrit in Devanagari. Never translated or changed. */
  moolpath: string
  transliteration: Langs
  meaning: Langs
  when: Langs
  count: number[]
  note?: Langs
  source: string
  reviewed_by?: string
  status: 'draft' | 'reviewed' | 'published'
  audio?: MantraAudio
}

const ALL = data as Mantra[]

/** Drafts show on a local computer, or where NEXT_PUBLIC_SHOW_DRAFT_CONTENT=1 is set on purpose */
export const SHOW_DRAFTS = process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_SHOW_DRAFT_CONTENT === '1'

export function visibleMantras(): Mantra[] {
  return ALL.filter((m) => m.status === 'published' || SHOW_DRAFTS)
}

export function findMantra(id: string | null | undefined): Mantra | undefined {
  if (!id) return undefined
  return visibleMantras().find((m) => m.id === id)
}

/**
 * Longer prayers to read or sing: chalisa, aarti and stotra (owner, 8 Dec 2026: "ek section me
 * hanuman chalisa arti shiv tandev"). They get their own section, and are not counted on the mala.
 */
export const TYPE_LABEL: Record<string, string> = {
  chalisa: 'Chalisa',
  aarti: 'Aarti',
  stotra: 'Stotra',
}

export function isLongText(m: Mantra): boolean {
  return m.type in TYPE_LABEL
}

/** Language of the text, for screen readers: Hanuman Chalisa is Awadhi and the aartis Hindi */
export function textLang(m: Mantra): 'sa' | 'hi' {
  return m.type === 'chalisa' || m.type === 'aarti' ? 'hi' : 'sa'
}

/** The short mantras, to count on the jap mala */
export function japaMantras(): Mantra[] {
  return visibleMantras().filter((m) => !isLongText(m))
}

export function findJapaMantra(id: string | null | undefined): Mantra | undefined {
  const m = findMantra(id)
  return m && !isLongText(m) ? m : undefined
}

/**
 * The chant to play on a mantra's page, or nothing.
 * RULEBOOK Section 6: on the live site only after a person has listened and checked the
 * pronunciation. A local computer also plays the ones not checked yet, marked "Draft audio".
 */
export function chantFor(
  m: Mantra,
): { src: string; checked: boolean; reviewedBy?: string; lineStarts?: number[] } | null {
  const a = m.audio
  if (!a?.chant) return null
  const checked = Boolean(a.chant_reviewed_by)
  if (!checked && !SHOW_DRAFTS) return null
  return {
    src: `/audio/${a.chant}`,
    checked,
    reviewedBy: a.chant_reviewed_by || undefined,
    lineStarts: a.line_starts?.length ? a.line_starts : undefined,
  }
}

export const DEITY_LABEL: Record<string, string> = {
  om: 'Om',
  savitr: 'Savitr (Surya)',
  shiva: 'Shiva',
  ganesha: 'Ganesha',
  vishnu: 'Vishnu',
  krishna: 'Krishna',
  rama: 'Rama',
  hanuman: 'Hanuman',
  durga: 'Durga',
  lakshmi: 'Lakshmi',
}

export const STATUS_TEXT: Record<Mantra['status'], string> = {
  draft: 'Draft: not yet checked by a pandit',
  reviewed: 'Checked by a pandit',
  published: 'Checked by a pandit',
}
