import data from '@/data/mantras.json'

/**
 * Mantras for the Mantra section and the jap mala.
 * The text is kept in content/mantras/ (outside the code) and copied here by content/sync-to-site.py.
 *
 * RULEBOOK Section 4: only `published` mantras go on the live site. A local computer
 * (next dev) also shows drafts, marked "Draft", so they can be read and checked.
 */

type Langs = Partial<Record<'en' | 'hi' | 'te', string>>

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

export const DEITY_LABEL: Record<string, string> = {
  om: 'Om',
  savitr: 'Savitr (Surya)',
  shiva: 'Shiva',
  ganesha: 'Ganesha',
  vishnu: 'Vishnu',
  krishna: 'Krishna',
}

export const STATUS_TEXT: Record<Mantra['status'], string> = {
  draft: 'Draft: not yet checked by a pandit',
  reviewed: 'Checked by a pandit',
  published: 'Checked by a pandit',
}
