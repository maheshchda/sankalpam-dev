/**
 * Filling the family tree the way a pandit asks for it: one name at a time,
 * using the last answer in the next question ("What is the name of Ramesh's father?").
 * Plus small helpers that fill in what is already known: the gender from the relation,
 * and a surname suggestion.
 *
 * Owner, 7 Dec 2026: people will not sit and type the whole tree themselves.
 * Plan: docs/family-tree-easy-fill-plan.md
 */

export type Gender = 'male' | 'female'

export interface FamilyQuestion {
  /** The relation as saved in the database */
  relation: string
  gender: Gender
  side: 'paternal' | 'maternal'
  /** This person is the father or mother of whoever answers this question (null = of you) */
  parentOf: string | null
  parentWord: 'father' | 'mother'
  /** Plain words when that person's name is not known yet */
  plain: string
  /** Where the surname suggestion comes from: your surname, another answer, or nothing */
  surnameFrom: 'self' | string | null
}

// The pitṛ and mātṛ lines used in shraddha and tarpana: three generations on each side.
export const FAMILY_QUESTIONS: FamilyQuestion[] = [
  { relation: 'Father', gender: 'male', side: 'paternal', parentOf: null, parentWord: 'father', plain: 'your father', surnameFrom: 'self' },
  {
    relation: 'Grand Paternal Father',
    gender: 'male',
    side: 'paternal',
    parentOf: 'Father',
    parentWord: 'father',
    plain: "your father's father",
    surnameFrom: 'Father',
  },
  {
    relation: 'Great Grand Paternal Father',
    gender: 'male',
    side: 'paternal',
    parentOf: 'Grand Paternal Father',
    parentWord: 'father',
    plain: "your grandfather's father",
    surnameFrom: 'Grand Paternal Father',
  },
  {
    relation: 'Grand Paternal Mother',
    gender: 'female',
    side: 'paternal',
    parentOf: 'Father',
    parentWord: 'mother',
    plain: "your father's mother",
    surnameFrom: 'Grand Paternal Father',
  },
  {
    relation: 'Great Grand Paternal Mother',
    gender: 'female',
    side: 'paternal',
    parentOf: 'Grand Paternal Father',
    parentWord: 'mother',
    plain: "your grandfather's mother",
    surnameFrom: 'Great Grand Paternal Father',
  },
  { relation: 'Mother', gender: 'female', side: 'maternal', parentOf: null, parentWord: 'mother', plain: 'your mother', surnameFrom: 'Father' },
  {
    relation: 'Grand Maternal Father',
    gender: 'male',
    side: 'maternal',
    parentOf: 'Mother',
    parentWord: 'father',
    plain: "your mother's father",
    surnameFrom: null,
  },
  {
    relation: 'Great Grand Maternal Father',
    gender: 'male',
    side: 'maternal',
    parentOf: 'Grand Maternal Father',
    parentWord: 'father',
    plain: "your mother's father's father",
    surnameFrom: 'Grand Maternal Father',
  },
  {
    relation: 'Grand Maternal Mother',
    gender: 'female',
    side: 'maternal',
    parentOf: 'Mother',
    parentWord: 'mother',
    plain: "your mother's mother",
    surnameFrom: 'Grand Maternal Father',
  },
  {
    relation: 'Great Grand Maternal Mother',
    gender: 'female',
    side: 'maternal',
    parentOf: 'Grand Maternal Father',
    parentWord: 'mother',
    plain: "your mother's father's mother",
    surnameFrom: 'Great Grand Maternal Father',
  },
]

/** Names already known, by relation (from the tree, or answered on this page) */
export type KnownNames = Record<string, { name: string; last_name?: string | null }>

const QUESTION_BY_RELATION = new Map(FAMILY_QUESTIONS.map((q) => [q.relation, q]))

function firstName(known: KnownNames, relation: string | null): string {
  if (!relation) return ''
  const n = (known[relation]?.name || '').trim()
  return n && n !== '—' ? n : ''
}

/** "What is your father's name?" / "What is the name of Ramesh's father?" */
export function questionTitle(q: FamilyQuestion, known: KnownNames): string {
  if (!q.parentOf) return `What is ${q.plain}'s name?`
  const child = firstName(known, q.parentOf)
  return child ? `What is the name of ${child}'s ${q.parentWord}?` : `What is the name of ${q.plain}?`
}

/** For a message to an elder: "Ramesh's father" / "my father's father" */
export function askLine(q: FamilyQuestion, known: KnownNames): string {
  const child = firstName(known, q.parentOf)
  if (q.parentOf && child) return `${child}'s ${q.parentWord}`
  return q.plain.replace(/^your /, 'my ')
}

/** Surname suggestion for a question, following the family line; '' when there is none */
export function suggestSurname(q: FamilyQuestion, known: KnownNames, selfLastName?: string | null): string {
  let from = q.surnameFrom
  for (let guard = 0; from && guard < 6; guard++) {
    if (from === 'self') return (selfLastName || '').trim()
    const answer = (known[from]?.last_name || '').trim()
    if (answer && answer !== '—') return answer
    from = QUESTION_BY_RELATION.get(from)?.surnameFrom ?? null
  }
  return ''
}

const MALE = new Set(['Son', 'Brother', 'Married Brother', 'Grand Son', 'Great Grand Son', 'Husband'])
const FEMALE = new Set(['Wife', 'Daughter', 'Sister', 'Married Sister', 'Grand Daughter', 'Great Grand Daughter'])

/** Every relation in the list says the gender (Father = male), so nobody has to pick it */
export function genderForRelation(relation: string): Gender | null {
  if (relation.endsWith('Father') || MALE.has(relation)) return 'male'
  if (relation.endsWith('Mother') || FEMALE.has(relation)) return 'female'
  return null
}

// Usually share your surname. Left out: your mother's side, a married sister, grandchildren (it depends).
const SAME_SURNAME = new Set([
  'Father',
  'Mother',
  'Wife',
  'Son',
  'Daughter',
  'Brother',
  'Married Brother',
  'Sister',
  'Grand Paternal Father',
  'Grand Paternal Mother',
  'Great Grand Paternal Father',
  'Great Grand Paternal Mother',
])

export function usuallySharesSurname(relation: string): boolean {
  return SAME_SURNAME.has(relation)
}

/** Text for WhatsApp, asking an elder for the names that were skipped */
export function whatsAppAskText(questions: FamilyQuestion[], known: KnownNames, relationLabel: (r: string) => string): string {
  const lines = questions.map((q, i) => `${i + 1}. Name of ${askLine(q, known)}: ${relationLabel(q.relation)}`)
  return [
    'Namaste! I am writing down our family line (vanshavali) for poojas. Could you please tell me these names?',
    '',
    ...lines,
    '',
    'Thank you!',
  ].join('\n')
}
