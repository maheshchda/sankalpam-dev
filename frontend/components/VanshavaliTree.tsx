'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import {
  Slot,
  TreeMember,
  buildVanshavali,
  formatDate,
  formatPlace,
  fullName,
  lifeYears,
  relationInfo,
} from '@/lib/vanshavali'

/**
 * The whole family on one page, laid out like a pandit's vanshavali:
 * father's side and mother's side at the top (oldest first), meeting at your
 * parents, then you and your spouse with your brothers and sisters, then your
 * children and their children. Your spouse's family and anyone else come after.
 *
 * Tap a name to see the details a pandit asks for: birth date, place, nakshatra,
 * and for those who have passed away, the date and tithi of death.
 */

export interface SelfInfo {
  first_name: string
  last_name?: string | null
  unique_id?: string | null
  gotram?: string | null
  birth_date?: string | null
  birth_time?: string | null
  birth_city?: string | null
  birth_state?: string | null
  birth_country?: string | null
  birth_nakshatra?: string | null
  birth_rashi?: string | null
  birth_pada?: string | null
}

type Selected = { kind: 'member'; member: TreeMember; label: string } | { kind: 'self' }

const ADD_HREF = '/family'
/** An empty box opens the step-by-step questions at that person (owner, 7 Dec 2026) */
const askHref = (relation: string) => `/family-tree/questions?ask=${encodeURIComponent(relation)}`

// ─── Small pieces ─────────────────────────────────────────────────────────────

function Sa({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span lang="sa" className={className}>
      {children}
    </span>
  )
}

function VLine({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`mx-auto h-5 w-px bg-gold-500/60 ${className}`} />
}

function PersonCard({
  member,
  label,
  sa,
  stack,
  onOpen,
}: {
  member: TreeMember
  label: string
  sa?: string
  /** Put the Sanskrit name on its own line (narrow columns) */
  stack?: boolean
  onOpen: (el: HTMLButtonElement) => void
}) {
  const spoken = relationInfo(member.relation).en
  const name = fullName(member)
  const years = lifeYears(member)
  const late = !!member.is_deceased
  return (
    <button
      type="button"
      onClick={(e) => onOpen(e.currentTarget)}
      aria-label={`${late ? 'Late ' : ''}${name}, ${spoken}. Show details`}
      className={`group w-full min-h-[44px] rounded-xl border px-2.5 py-2.5 text-left shadow-sm transition duration-200 ease-out touch-manipulation sm:px-3
        hover:border-gold-500 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50
        ${late ? 'border-stone-300 bg-stone-50' : 'border-cream-300 bg-white'}`}
    >
      <RelationLine label={label} sa={sa} stack={stack} />
      <span className={`mt-0.5 block text-base font-semibold leading-snug ${late ? 'text-stone-700' : 'text-sacred-900'}`}>
        {late && (
          <Sa className="mr-1 font-normal text-stone-500">स्व.</Sa>
        )}
        {name}
      </span>
      {(years || late) && (
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-stone-500">
          {years && <span>{years}</span>}
          {late && (
            <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[13px] leading-none text-stone-600">Late</span>
          )}
        </span>
      )}
    </button>
  )
}

function RelationLine({ label, sa, stack, muted }: { label: string; sa?: string; stack?: boolean; muted?: boolean }) {
  const saClass = muted ? '' : 'text-sacred-700'
  return (
    <span className={`block text-sm leading-snug ${muted ? 'text-stone-500' : 'text-stone-600'}`}>
      {label}
      {sa &&
        (stack ? (
          <Sa className={`block ${saClass}`}>{sa}</Sa>
        ) : (
          <>
            {' · '}
            <Sa className={saClass}>{sa}</Sa>
          </>
        ))}
    </span>
  )
}

function EmptySlot({
  label,
  spoken,
  sa,
  stack,
  relation,
}: {
  label: string
  spoken: string
  sa?: string
  stack?: boolean
  relation?: string
}) {
  return (
    <Link
      href={relation ? askHref(relation) : ADD_HREF}
      aria-label={`${spoken}: not added yet. Add the name`}
      className="block min-h-[44px] rounded-xl border-2 border-dashed border-cream-300 px-2.5 py-2.5 text-left sm:px-3 transition-colors duration-200 hover:border-gold-500 hover:bg-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
    >
      <RelationLine label={label} sa={sa} stack={stack} muted />
      <span className="mt-0.5 block text-sm font-medium text-gold-700">+ Add</span>
    </Link>
  )
}

/** All the people in one fixed place, or an empty box inviting to add them */
function SlotView({
  slot,
  onOpen,
}: {
  slot: Slot
  onOpen: (m: TreeMember, label: string, el: HTMLButtonElement) => void
}) {
  // These sit in the narrow "Father's side" / "Mother's side" columns: short label, Sanskrit on its own line
  const info = relationInfo(slot.relation)
  const label = info.short || info.en
  if (slot.people.length === 0) return <EmptySlot label={label} spoken={info.en} sa={info.sa} stack relation={slot.relation} />
  return (
    <div className="flex flex-col gap-2">
      {slot.people.map((m) => (
        <PersonCard key={`${m.source}-${m.id}`} member={m} label={label} sa={info.sa} stack onOpen={(el) => onOpen(m, info.en, el)} />
      ))}
    </div>
  )
}

/** A husband and wife of one generation, kept together in one box */
function CoupleBox({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-2 rounded-2xl border border-cream-300 bg-cream-100/60 p-1.5 sm:grid-cols-2 sm:p-2">{children}</div>
}

function SideColumn({
  id,
  title,
  sa,
  side,
  onOpen,
}: {
  id: string
  title: string
  sa: string
  side: ReturnType<typeof buildVanshavali>['paternal']
  onOpen: (m: TreeMember, label: string, el: HTMLButtonElement) => void
}) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col">
      <h2 id={id} className="mb-3 text-center leading-tight">
        <span className="block font-display text-lg font-semibold text-sacred-800 sm:text-xl">{title}</span>
        <Sa className="block text-sm text-gold-700">{sa}</Sa>
      </h2>
      <CoupleBox>
        <SlotView slot={side.greatGrandparents[0]} onOpen={onOpen} />
        <SlotView slot={side.greatGrandparents[1]} onOpen={onOpen} />
      </CoupleBox>
      <VLine />
      <CoupleBox>
        <SlotView slot={side.grandparents[0]} onOpen={onOpen} />
        <SlotView slot={side.grandparents[1]} onOpen={onOpen} />
      </CoupleBox>
      {/* Grows, so the father and the mother sit at the same height in both columns */}
      <div aria-hidden className="mx-auto min-h-[1.25rem] w-px flex-1 bg-gold-500/60" />
      <div className="w-full sm:mx-auto sm:max-w-[60%]">
        <SlotView slot={side.parent} onOpen={onOpen} />
      </div>
    </section>
  )
}

/** Lines from the father (left column) and mother (right column) meeting above you */
function JoinLines() {
  return (
    <div aria-hidden className="relative h-10">
      <div className="absolute left-1/4 top-0 h-5 w-px bg-gold-500/60" />
      <div className="absolute left-3/4 top-0 h-5 w-px bg-gold-500/60" />
      <div className="absolute left-1/4 right-1/4 top-5 h-px bg-gold-500/60" />
      <div className="absolute left-1/2 top-5 h-5 w-px bg-gold-500/60" />
    </div>
  )
}

function GenerationBand({
  title,
  sa,
  children,
}: {
  title: string
  sa?: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-cream-300 bg-cream-100/50 p-3 sm:p-4">
      <h2 className="mb-3 text-center leading-tight">
        <span className="font-display text-lg font-semibold text-sacred-800">{title}</span>
        {sa && (
          <>
            <span className="text-stone-400"> · </span>
            <Sa className="text-sm text-gold-700">{sa}</Sa>
          </>
        )}
      </h2>
      {children}
    </section>
  )
}

function PeopleGrid({
  people,
  onOpen,
}: {
  people: TreeMember[]
  onOpen: (m: TreeMember, label: string, el: HTMLButtonElement) => void
}) {
  return (
    // Centred, like a row in a family tree (two across on a phone, three on a computer)
    <div className="flex flex-wrap justify-center gap-2">
      {people.map((m) => {
        const info = relationInfo(m.relation)
        return (
          <div key={`${m.source}-${m.id}`} className="w-full min-[400px]:w-[calc(50%-0.25rem)] lg:w-[calc((100%-1rem)/3)]">
            <PersonCard member={m} label={info.en} sa={info.sa} onOpen={(el) => onOpen(m, info.en, el)} />
          </div>
        )
      })}
    </div>
  )
}

// ─── Details panel ────────────────────────────────────────────────────────────

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null
  return (
    <div className="grid grid-cols-[minmax(0,9rem)_1fr] gap-3 border-b border-cream-200 py-2 last:border-b-0">
      <dt className="text-sm text-stone-500">{label}</dt>
      <dd className="text-base text-stone-900">{value}</dd>
    </div>
  )
}

function DetailsDialog({
  selected,
  self,
  onClose,
}: {
  selected: Selected | null
  self: SelfInfo
  onClose: () => void
}) {
  const panelRef = useRef<HTMLDivElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!selected) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      // Keep keyboard focus inside the panel while it is open
      if (e.key === 'Tab' && panelRef.current) {
        const items = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [selected, onClose])

  let content: React.ReactNode = null
  if (selected?.kind === 'self') {
    content = (
      <>
        <p className="pr-10 text-sm text-stone-600">
          You · <Sa className="text-sacred-700">स्वयं</Sa>
        </p>
        <h2 id="person-details-title" className="mt-1 pr-10 font-display text-2xl font-semibold text-sacred-900">
          {fullName({ name: self.first_name, last_name: self.last_name })}
        </h2>
        <dl className="mt-4">
          <Row label="Gotra" value={self.gotram} />
          <Row label="Date of birth" value={formatDate(self.birth_date)} />
          <Row label="Time of birth" value={self.birth_time} />
          <Row label="Place of birth" value={formatPlace(self.birth_city, self.birth_state, self.birth_country)} />
          <Row label="Nakshatra" value={self.birth_nakshatra} />
          <Row label="Rashi" value={self.birth_rashi} />
          <Row label="Pada" value={self.birth_pada} />
          <Row label="Your ID" value={self.unique_id} />
        </dl>
        <Link href="/profile?edit=1" className="outline-btn mt-5 w-full">
          Edit in your profile
        </Link>
      </>
    )
  } else if (selected?.kind === 'member') {
    const m = selected.member
    const info = relationInfo(m.relation)
    const late = !!m.is_deceased
    const tithi = [m.death_paksha, m.death_tithi].filter(Boolean).join(', ')
    content = (
      <>
        <p className="pr-10 text-sm text-stone-600">
          {info.en}
          {info.sa && (
            <>
              {' · '}
              <Sa className="text-sacred-700">{info.sa}</Sa>
            </>
          )}
        </p>
        <h2 id="person-details-title" className="mt-1 pr-10 font-display text-2xl font-semibold text-sacred-900">
          {late && <Sa className="mr-1.5 font-sans text-xl font-normal text-stone-500">स्व.</Sa>}
          {fullName(m)}
        </h2>
        {late && <p className="mt-1 text-sm text-stone-500">Has passed away</p>}
        {m.source === 'linked' && m.linked_via && (
          <p className="mt-2 rounded-lg bg-cream-100 px-3 py-2 text-sm text-stone-600">
            From your {relationInfo(m.linked_via).en.toLowerCase()}&apos;s family (joined by Unique ID). Only they can change these details.
          </p>
        )}

        <h3 className="mt-5 text-sm font-semibold uppercase tracking-wider text-gold-700">Birth</h3>
        <dl className="mt-1">
          <Row label="Date of birth" value={formatDate(m.date_of_birth)} />
          <Row label="Time of birth" value={m.birth_time} />
          <Row label="Place of birth" value={formatPlace(m.birth_city, m.birth_state, m.birth_country)} />
          <Row label="Nakshatra" value={m.birth_nakshatra} />
          <Row label="Rashi" value={m.birth_rashi} />
          <Row label="Pada" value={m.birth_pada} />
        </dl>
        {!m.date_of_birth && !m.birth_nakshatra && !formatPlace(m.birth_city, m.birth_state, m.birth_country) && (
          <p className="text-sm text-stone-500">No birth details added yet.</p>
        )}

        {late && (
          <>
            <h3 className="mt-5 text-sm font-semibold uppercase tracking-wider text-gold-700">Passing away</h3>
            <dl className="mt-1">
              <Row label="Date" value={formatDate(m.date_of_death)} />
              <Row label="Time" value={m.time_of_death} />
              <Row label="Place" value={formatPlace(m.death_city, m.death_state, m.death_country)} />
              <Row label="Tithi" value={tithi} />
              <Row label="Nakshatra" value={m.death_nakshatra} />
              <Row label="Day" value={m.death_vara} />
            </dl>
            {tithi ? (
              <p className="mt-2 rounded-lg bg-gold-500/10 px-3 py-2 text-sm text-stone-700">
                The yearly shraddha is done on this tithi. Ask your pandit for the exact date each year.
              </p>
            ) : (
              <p className="mt-1 text-sm text-stone-500">
                Add the date of passing on the Family page and the tithi is worked out for you.
              </p>
            )}
          </>
        )}

        {m.unique_id && (
          <dl className="mt-4">
            <Row label="Family ID" value={m.unique_id} />
          </dl>
        )}
        {m.source !== 'linked' && (
          <Link href={ADD_HREF} className="outline-btn mt-5 w-full">
            Edit on the Family page
          </Link>
        )}
      </>
    )
  }

  return createPortal(
    <AnimatePresence>
      {selected && (
        <motion.div
          key="details"
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="person-details-title"
            className="relative max-h-[88vh] w-full overflow-y-auto rounded-t-2xl bg-cream-50 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full text-stone-500 transition-colors hover:bg-cream-200 hover:text-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <X className="h-6 w-6" aria-hidden />
            </button>
            {content}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

// ─── The tree ─────────────────────────────────────────────────────────────────

export default function VanshavaliTree({ members, self }: { members: TreeMember[]; self: SelfInfo }) {
  const tree = useMemo(() => buildVanshavali(members), [members])
  const [selected, setSelected] = useState<Selected | null>(null)
  const [mounted, setMounted] = useState(false)
  const returnFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => setMounted(true), [])

  const open = (next: Selected, el: HTMLElement) => {
    returnFocusRef.current = el
    setSelected(next)
  }
  const openMember = (member: TreeMember, label: string, el: HTMLButtonElement) => open({ kind: 'member', member, label }, el)
  const close = useCallback(() => {
    setSelected(null)
    // Put keyboard focus back on the name that was tapped
    window.setTimeout(() => returnFocusRef.current?.focus(), 0)
  }, [])

  const selfName = fullName({ name: self.first_name, last_name: self.last_name })
  const spouseInfo = relationInfo('Wife')

  return (
    <div>
      {/* Father's side and mother's side, side by side even on a phone */}
      <div className="grid grid-cols-2 gap-2 sm:gap-6">
        <SideColumn id="paternal-side" title="Father's side" sa="पितृ पक्ष" side={tree.paternal} onOpen={openMember} />
        <SideColumn id="maternal-side" title="Mother's side" sa="मातृ पक्ष" side={tree.maternal} onOpen={openMember} />
      </div>

      <JoinLines />

      {/* You, your spouse, your brothers and sisters */}
      <GenerationBand title="Your generation">
        <div className={`mx-auto grid gap-2 ${tree.spouse.length > 0 ? 'max-w-xl grid-cols-2' : 'max-w-[16rem] grid-cols-1'}`}>
          <button
            type="button"
            onClick={(e) => open({ kind: 'self' }, e.currentTarget)}
            aria-label={`${selfName}, you. Show details`}
            className="min-h-[44px] w-full rounded-xl border-2 border-gold-500 bg-sacred-800 px-3 py-2.5 text-left shadow-md transition duration-200 ease-out hover:bg-sacred-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50"
          >
            <span className="block text-sm leading-snug text-gold-300">
              You · <Sa>स्वयं</Sa>
            </span>
            <span className="mt-0.5 block text-base font-semibold leading-snug text-cream-50">{selfName}</span>
            {self.gotram && <span className="mt-1 block text-sm text-cream-200">Gotra: {self.gotram}</span>}
          </button>
          {tree.spouse.map((m) => (
            <PersonCard
              key={`${m.source}-${m.id}`}
              member={m}
              label={spouseInfo.en}
              sa={spouseInfo.sa}
              onOpen={(el) => openMember(m, spouseInfo.en, el)}
            />
          ))}
        </div>

        {tree.siblings.length > 0 && (
          <div className="mt-4 border-t border-cream-300 pt-3">
            <p className="mb-2 text-center text-sm font-medium text-stone-600">
              Brothers and sisters · <Sa className="text-gold-700">भ्राता · भगिनी</Sa>
            </p>
            <PeopleGrid people={tree.siblings} onOpen={openMember} />
          </div>
        )}
      </GenerationBand>

      {/* Children, grandchildren, great-grandchildren */}
      {tree.descendants.map((row) => (
        <div key={row.title}>
          <VLine />
          <GenerationBand title={row.title} sa={row.sa}>
            <PeopleGrid people={row.people} onOpen={openMember} />
          </GenerationBand>
        </div>
      ))}

      {/* Spouse's family (joined by Unique ID) */}
      {tree.inLaws.length > 0 && (
        <section aria-labelledby="in-laws" className="mt-8">
          <h2 id="in-laws" className="text-center leading-tight">
            <span className="block font-display text-xl font-semibold text-sacred-800">Spouse&apos;s family</span>
            <Sa className="block text-sm text-gold-700">ससुराल</Sa>
          </h2>
          <p className="mx-auto mt-1 mb-3 max-w-md text-center text-sm text-stone-500">
            These come from your spouse&apos;s own family list, joined by their Unique ID.
          </p>
          <div className="flex flex-col">
            {tree.inLaws.map((row, i) => (
              <div key={row.title}>
                {i > 0 && <VLine />}
                <GenerationBand title={row.title} sa={row.sa}>
                  <PeopleGrid people={row.people} onOpen={openMember} />
                </GenerationBand>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Anyone without a fixed place in the tree */}
      {tree.others.length > 0 && (
        <section aria-labelledby="other-relatives" className="mt-8">
          <h2 id="other-relatives" className="mb-3 text-center font-display text-xl font-semibold text-sacred-800">
            Other relatives
          </h2>
          <PeopleGrid people={tree.others} onOpen={openMember} />
        </section>
      )}

      {mounted && <DetailsDialog selected={selected} self={self} onClose={close} />}
    </div>
  )
}
