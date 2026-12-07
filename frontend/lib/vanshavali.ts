/**
 * Family tree (vanshavali) helpers: what each relation is called, and where it
 * sits in the tree.
 *
 * The family data has no parent links, only a relation name per person
 * ("Father", "Grand Paternal Mother", ...). That is enough for the line a
 * pandit writes down: the father's side (pitā, pitāmaha, prapitāmaha), the
 * mother's side (mātā, mātāmaha, pramātāmaha), you, and your descendants.
 * Relations that do not fit a fixed place (an uncle, a cousin) are still shown,
 * under "Other relatives", so nobody is left out.
 */

export interface TreeMember {
  id: number
  unique_id?: string | null
  name: string
  last_name?: string | null
  relation: string
  gender: string
  date_of_birth?: string | null
  birth_time?: string | null
  birth_city?: string | null
  birth_state?: string | null
  birth_country?: string | null
  birth_nakshatra?: string | null
  birth_rashi?: string | null
  birth_pada?: string | null
  is_married?: boolean
  is_deceased?: boolean
  date_of_death?: string | null
  time_of_death?: string | null
  death_city?: string | null
  death_state?: string | null
  death_country?: string | null
  death_tithi?: string | null
  death_paksha?: string | null
  death_nakshatra?: string | null
  death_vara?: string | null
  /** "own" = added by you, "linked" = comes from a family joined by Unique ID */
  source?: string
  /** For linked people: the relation through which they were joined (e.g. "Wife") */
  linked_via?: string | null
}

export interface RelationInfo {
  /** Plain English, as an elder would say it */
  en: string
  /** Traditional (Sanskrit) name, as used in sankalpam and shraddha. Left out where there is no single standard word. */
  sa?: string
  /** Shorter English, for cards that already sit under "Father's side" / "Mother's side" */
  short?: string
}

// Sanskrit names: the standard terms of the pitṛ and mātṛ lines used in tarpana
// and shraddha (pitā, pitāmaha, prapitāmaha; mātāmaha, pramātāmaha, ...).
export const RELATIONS: Record<string, RelationInfo> = {
  'Great Grand Paternal Father': { en: "Great-grandfather (father's side)", sa: 'प्रपितामह', short: 'Great-grandfather' },
  'Great Grand Paternal Mother': { en: "Great-grandmother (father's side)", sa: 'प्रपितामही', short: 'Great-grandmother' },
  'Grand Paternal Father': { en: "Grandfather (father's side)", sa: 'पितामह', short: 'Grandfather' },
  'Grand Paternal Mother': { en: "Grandmother (father's side)", sa: 'पितामही', short: 'Grandmother' },
  Father: { en: 'Father', sa: 'पिता' },
  Mother: { en: 'Mother', sa: 'माता' },
  'Great Grand Maternal Father': { en: "Great-grandfather (mother's side)", sa: 'प्रमातामह', short: 'Great-grandfather' },
  'Great Grand Maternal Mother': { en: "Great-grandmother (mother's side)", sa: 'प्रमातामही', short: 'Great-grandmother' },
  'Grand Maternal Father': { en: "Grandfather (mother's side)", sa: 'मातामह', short: 'Grandfather' },
  'Grand Maternal Mother': { en: "Grandmother (mother's side)", sa: 'मातामही', short: 'Grandmother' },

  Wife: { en: 'Wife', sa: 'पत्नी' },
  Brother: { en: 'Brother', sa: 'भ्राता' },
  Sister: { en: 'Sister', sa: 'भगिनी' },
  'Married Brother': { en: 'Brother (married)', sa: 'भ्राता' },
  'Married Sister': { en: 'Sister (married)', sa: 'भगिनी' },

  Son: { en: 'Son', sa: 'पुत्र' },
  Daughter: { en: 'Daughter', sa: 'पुत्री' },
  "Spouse's Son": { en: "Spouse's son" },
  "Spouse's Daughter": { en: "Spouse's daughter" },
  // A grandson is pautra (son's son) or dauhitra (daughter's son); the data does not say which
  'Grand Son': { en: 'Grandson', sa: 'पौत्र / दौहित्र' },
  'Grand Daughter': { en: 'Granddaughter', sa: 'पौत्री / दौहित्री' },
  "Spouse's Grand Son": { en: "Spouse's grandson" },
  "Spouse's Grand Daughter": { en: "Spouse's granddaughter" },
  'Great Grand Son': { en: 'Great-grandson', sa: 'प्रपौत्र' },
  'Great Grand Daughter': { en: 'Great-granddaughter', sa: 'प्रपौत्री' },
  "Spouse's Great Grand Son": { en: "Spouse's great-grandson" },
  "Spouse's Great Grand Daughter": { en: "Spouse's great-granddaughter" },

  'Father-in-law': { en: 'Father-in-law', sa: 'श्वशुर' },
  'Mother-in-law': { en: 'Mother-in-law', sa: 'श्वश्रू' },
  'Grand Paternal Father-in-law': { en: "Spouse's grandfather (father's side)" },
  'Grand Paternal Mother-in-law': { en: "Spouse's grandmother (father's side)" },
  'Grand Maternal Father-in-law': { en: "Spouse's grandfather (mother's side)" },
  'Grand Maternal Mother-in-law': { en: "Spouse's grandmother (mother's side)" },
  'Great Grand Paternal Father-in-law': { en: "Spouse's great-grandfather (father's side)" },
  'Great Grand Paternal Mother-in-law': { en: "Spouse's great-grandmother (father's side)" },
  'Great Grand Maternal Father-in-law': { en: "Spouse's great-grandfather (mother's side)" },
  'Great Grand Maternal Mother-in-law': { en: "Spouse's great-grandmother (mother's side)" },
  'Brother-in-law': { en: "Brother-in-law (spouse's brother)" },
  'Sister-in-law': { en: "Sister-in-law (spouse's sister)" },
}

export function relationInfo(relation: string): RelationInfo {
  return RELATIONS[relation] ?? { en: relation }
}

/** A fixed place in the tree, filled by zero or more people */
export interface Slot {
  relation: string
  people: TreeMember[]
}

/** One generation of one side: usually a couple (husband and wife) */
export type CoupleRow = [Slot, Slot]

export interface Vanshavali {
  /** Father's side, oldest first: prapitāmaha pair, pitāmaha pair, father */
  paternal: { greatGrandparents: CoupleRow; grandparents: CoupleRow; parent: Slot }
  /** Mother's side, oldest first: pramātāmaha pair, mātāmaha pair, mother */
  maternal: { greatGrandparents: CoupleRow; grandparents: CoupleRow; parent: Slot }
  spouse: TreeMember[]
  siblings: TreeMember[]
  /** Children, grandchildren, great-grandchildren (rows with nobody are left out) */
  descendants: { title: string; sa?: string; people: TreeMember[] }[]
  /** Spouse's family, by generation, oldest first (rows with nobody are left out) */
  inLaws: { title: string; sa?: string; people: TreeMember[] }[]
  /** Anyone whose relation has no fixed place */
  others: TreeMember[]
  /** How many people are in the tree (not counting you) */
  total: number
}

const DESCENDANT_ROWS: { title: string; sa?: string; relations: string[] }[] = [
  { title: 'Children', sa: 'सन्तान', relations: ['Son', 'Daughter', "Spouse's Son", "Spouse's Daughter"] },
  { title: 'Grandchildren', sa: 'पौत्र / दौहित्र', relations: ['Grand Son', 'Grand Daughter', "Spouse's Grand Son", "Spouse's Grand Daughter"] },
  {
    title: 'Great-grandchildren',
    sa: 'प्रपौत्र',
    relations: ['Great Grand Son', 'Great Grand Daughter', "Spouse's Great Grand Son", "Spouse's Great Grand Daughter"],
  },
]

const IN_LAW_ROWS: { title: string; sa?: string; relations: string[] }[] = [
  {
    title: "Spouse's great-grandparents",
    relations: [
      'Great Grand Paternal Father-in-law',
      'Great Grand Paternal Mother-in-law',
      'Great Grand Maternal Father-in-law',
      'Great Grand Maternal Mother-in-law',
    ],
  },
  {
    title: "Spouse's grandparents",
    relations: [
      'Grand Paternal Father-in-law',
      'Grand Paternal Mother-in-law',
      'Grand Maternal Father-in-law',
      'Grand Maternal Mother-in-law',
    ],
  },
  { title: "Spouse's parents", sa: 'श्वशुर · श्वश्रू', relations: ['Father-in-law', 'Mother-in-law'] },
  { title: "Spouse's brothers and sisters", relations: ['Brother-in-law', 'Sister-in-law'] },
]

const SIBLING_RELATIONS = ['Brother', 'Sister', 'Married Brother', 'Married Sister']

export function buildVanshavali(members: TreeMember[]): Vanshavali {
  const byRelation = new Map<string, TreeMember[]>()
  for (const m of members) {
    const list = byRelation.get(m.relation) ?? []
    list.push(m)
    byRelation.set(m.relation, list)
  }
  const placed = new Set<string>()
  const take = (relation: string): TreeMember[] => {
    placed.add(relation)
    return byRelation.get(relation) ?? []
  }
  const slot = (relation: string): Slot => ({ relation, people: take(relation) })
  const takeAll = (relations: string[]) => relations.flatMap((r) => take(r))

  const paternal = {
    greatGrandparents: [slot('Great Grand Paternal Father'), slot('Great Grand Paternal Mother')] as CoupleRow,
    grandparents: [slot('Grand Paternal Father'), slot('Grand Paternal Mother')] as CoupleRow,
    parent: slot('Father'),
  }
  const maternal = {
    greatGrandparents: [slot('Great Grand Maternal Father'), slot('Great Grand Maternal Mother')] as CoupleRow,
    grandparents: [slot('Grand Maternal Father'), slot('Grand Maternal Mother')] as CoupleRow,
    parent: slot('Mother'),
  }
  const spouse = take('Wife')
  const siblings = takeAll(SIBLING_RELATIONS)
  const descendants = DESCENDANT_ROWS.map((row) => ({ title: row.title, sa: row.sa, people: takeAll(row.relations) })).filter(
    (row) => row.people.length > 0,
  )
  const inLaws = IN_LAW_ROWS.map((row) => ({ title: row.title, sa: row.sa, people: takeAll(row.relations) })).filter(
    (row) => row.people.length > 0,
  )
  const others = members.filter((m) => !placed.has(m.relation))

  return { paternal, maternal, spouse, siblings, descendants, inLaws, others, total: members.length }
}

export function fullName(m: { name?: string | null; last_name?: string | null }): string {
  return [m.name, m.last_name].filter(Boolean).join(' ')
}

/** "1960-03-14T00:00:00" -> "14 March 1960" (read as a calendar date, so it never shifts a day) */
export function formatDate(value?: string | null): string {
  if (!value) return ''
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!m) return value
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function formatPlace(...parts: (string | null | undefined)[]): string {
  return parts.map((p) => (p || '').trim()).filter(Boolean).join(', ')
}

/** The year only, for the small line under a name ("1960" or "1932 – 2010") */
export function lifeYears(m: TreeMember): string {
  const born = m.date_of_birth?.slice(0, 4) || ''
  const died = m.date_of_death?.slice(0, 4) || ''
  if (m.is_deceased) {
    if (born && died) return `${born} – ${died}`
    if (died) return `Died ${died}`
    return born ? `Born ${born}` : ''
  }
  return born ? `Born ${born}` : ''
}
