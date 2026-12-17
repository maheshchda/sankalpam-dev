'use client'

import { useEffect, useState, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import api from '@/lib/api'
import { toast } from 'react-toastify'
import SiteHeader from '@/components/SiteHeader'
import Select from 'react-select'
import { Country, State, City } from 'country-state-city'
import FamilyTree from '@/components/FamilyTree'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { relationInfo } from '@/lib/vanshavali'
import { genderForRelation, usuallySharesSurname } from '@/lib/familyQuestions'

const NAKSHATRAS = [
  'Ashwini',
  'Bharani',
  'Krittika',
  'Rohini',
  'Mrigashira',
  'Ardra',
  'Punarvasu',
  'Pushya',
  'Ashlesha',
  'Magha',
  'Purva Phalguni',
  'Uttara Phalguni',
  'Hasta',
  'Chitra',
  'Swati',
  'Vishakha',
  'Anuradha',
  'Jyeshtha',
  'Mula',
  'Purva Ashadha',
  'Uttara Ashadha',
  'Shravana',
  'Dhanishta',
  'Shatabhisha',
  'Purva Bhadrapada',
  'Uttara Bhadrapada',
  'Revati',
]

const RAASIS = [
  'Mesha',
  'Vrishabha',
  'Mithuna',
  'Karka',
  'Simha',
  'Kanya',
  'Tula',
  'Vrischika',
  'Dhanu',
  'Makara',
  'Kumbha',
  'Meena',
]

const PADAS = ['1', '2', '3', '4']

const UNIQUE_RELATIONS = new Set([
  'Wife', 'Father', 'Mother',
  'Grand Paternal Father', 'Grand Paternal Mother',
  'Great Grand Paternal Father', 'Great Grand Paternal Mother',
  'Grand Maternal Father', 'Grand Maternal Mother',
  'Great Grand Maternal Father', 'Great Grand Maternal Mother',
])

const RELATIONS = [
  'Wife',
  'Son',
  'Daughter',
  'Grand Son',
  'Grand Daughter',
  'Great Grand Son',
  'Great Grand Daughter',
  'Father',
  'Mother',
  'Brother',
  'Sister',
  'Grand Paternal Father',
  'Grand Paternal Mother',
  'Great Grand Paternal Father',
  'Great Grand Paternal Mother',
  'Grand Maternal Father',
  'Grand Maternal Mother',
  'Great Grand Maternal Father',
  'Great Grand Maternal Mother',
]

interface FamilyMember {
  id: number
  unique_id?: string
  linked_user_id?: string
  source_unique_id?: string
  name: string
  last_name?: string
  relation: string
  gender: string
  date_of_birth: string | null
  birth_time: string | null
  birth_city: string
  birth_state: string
  birth_country: string
  birth_nakshatra?: string
  birth_rashi?: string
  birth_pada?: string
  is_married?: boolean
  is_deceased: boolean
  date_of_death: string | null
  time_of_death: string | null
  death_city: string | null
  death_state: string | null
  death_country: string | null
  death_tithi: string | null
  death_paksha: string | null
  death_nakshatra: string | null
  death_vara: string | null
  death_yoga: string | null
  death_karana: string | null
}

export default function FamilyPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [members, setMembers] = useState<FamilyMember[]>([])
  const [extendedMembers, setExtendedMembers] = useState<FamilyMember[]>([])
  const [loading, setLoading] = useState(true)
  const [lookupLoading, setLookupLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  // Light form (owner, 7 Dec 2026): birth details and the Unique ID box stay folded until wanted
  const [showMore, setShowMore] = useState(false)
  const [showLink, setShowLink] = useState(false)
  // True while the surname box holds the suggestion (your surname), so changing the relation can update it
  const [surnameAuto, setSurnameAuto] = useState(false)

  // Death location cascading dropdown codes
  const [deathCountryCode, setDeathCountryCode] = useState('')
  const [deathStateCode, setDeathStateCode]     = useState('')

  const formRef = useRef<HTMLFormElement | null>(null)
  const deathStates = useMemo(
    () => deathCountryCode ? State.getStatesOfCountry(deathCountryCode) : [],
    [deathCountryCode]
  )
  const deathCities = useMemo(
    () => deathCountryCode && deathStateCode
      ? City.getCitiesOfState(deathCountryCode, deathStateCode)
      : deathCountryCode
        ? City.getCitiesOfCountry(deathCountryCode) ?? []
        : [],
    [deathCountryCode, deathStateCode]
  )

  const [formData, setFormData] = useState({
    name: '',
    last_name: '',
    unique_id: '',
    linked_user_id: '',
    source_unique_id: '',
    relation: '',
    gender: 'male',
    date_of_birth: '',
    birth_time: '',
    birth_nakshatra: '',
    birth_rashi: '',
    birth_pada: '',
    birth_city: '',
    birth_state: '',
    birth_country: '',
    is_married: false,
    is_deceased: false,
    date_of_death: '',
    time_of_death: '',
    death_city: '',
    death_state: '',
    death_country: '',
    death_tithi: '',
    death_paksha: '',
    death_nakshatra: '',
    death_vara: '',
    death_yoga: '',
    death_karana: '',
  })

  // Relations already in use (excluding the member currently being edited)
  const usedUniqueRelations = useMemo(() => {
    const used = new Set<string>()
    members.forEach(m => {
      if (UNIQUE_RELATIONS.has(m.relation) && m.id !== editingId) {
        used.add(m.relation)
      }
    })
    return used
  }, [members, editingId])

  useEffect(() => {
    // Wait until the saved login has been checked, otherwise a page refresh
    // would send a logged-in person to the login page.
    if (authLoading) return
    if (!user) {
      router.push('/login?returnUrl=/family')
    } else {
      fetchMembers()
    }
  }, [user, authLoading, router])

  const fetchMembers = async () => {
    try {
      const [membersRes, extendedRes] = await Promise.all([
        api.get('/api/family/members'),
        api.get('/api/family/extended-tree'),
      ])
      setMembers(membersRes.data)
      setExtendedMembers(extendedRes.data)
    } catch (error) {
      console.error('Error fetching family members:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLookup = async () => {
    const uid = (formData.unique_id || '').trim().toUpperCase()
    if (!uid) return
    setLookupLoading(true)
    try {
      const res = await api.get(`/api/family/lookup/${uid}`)
      const u = res.data
      setFormData(prev => ({
        ...prev,
        name: u.first_name,
        last_name: u.last_name || '',
        birth_city: u.birth_city || '',
        birth_state: u.birth_state || '',
        birth_country: u.birth_country || '',
        date_of_birth: u.birth_date ? u.birth_date.slice(0, 10) : '',
        birth_time: u.birth_time || '',
        birth_nakshatra: u.birth_nakshatra || '',
        birth_rashi: u.birth_rashi || '',
        birth_pada: u.birth_pada || '',
        linked_user_id: u.linked_user_id || '',
        source_unique_id: u.source_unique_id || '',
      }))
      const typeLabel = u.type === 'family_member' ? 'family member' : 'account'
      toast.success(`Found ${typeLabel}: ${u.first_name} ${u.last_name}. Their whole family will be added to your tree.`)
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'No account or family member found with that Unique ID.')
    } finally {
      setLookupLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // Prepare data - convert empty strings to null for optional fields
      const hasLink = !!(formData.linked_user_id || formData.source_unique_id)
      const submitData = {
        ...formData,
        unique_id: hasLink ? '' : formData.unique_id,
        linked_user_id: formData.linked_user_id || undefined,
        source_unique_id: formData.source_unique_id || undefined,
        date_of_birth: formData.date_of_birth || null,
        birth_time: formData.birth_time || null,
        birth_nakshatra: formData.birth_nakshatra || null,
        birth_rashi: formData.birth_rashi || null,
        birth_pada: formData.birth_pada || null,
        date_of_death:   formData.is_deceased ? (formData.date_of_death   || null) : null,
        time_of_death:   formData.is_deceased ? (formData.time_of_death   || null) : null,
        death_city:      formData.is_deceased ? (formData.death_city      || null) : null,
        death_state:     formData.is_deceased ? (formData.death_state     || null) : null,
        death_country:   formData.is_deceased ? (formData.death_country   || null) : null,
        death_tithi:     formData.is_deceased ? (formData.death_tithi     || null) : null,
        death_paksha:    formData.is_deceased ? (formData.death_paksha    || null) : null,
        death_nakshatra: formData.is_deceased ? (formData.death_nakshatra || null) : null,
        death_vara:      formData.is_deceased ? (formData.death_vara      || null) : null,
        death_yoga:      formData.is_deceased ? (formData.death_yoga      || null) : null,
        death_karana:    formData.is_deceased ? (formData.death_karana    || null) : null,
        is_married: formData.is_married,
      }
      
      if (editingId) {
        await api.put(`/api/family/members/${editingId}`, submitData)
        toast.success('Family member updated successfully!')
      } else {
        await api.post('/api/family/members', submitData)
        toast.success('Family member added successfully!')
      }
      setShowForm(false)
      setEditingId(null)
      setDeathCountryCode('')
      setDeathStateCode('')
      setShowMore(false)
      setShowLink(false)
      setSurnameAuto(false)
      setFormData({
        name: '',
        last_name: '',
        unique_id: '',
        linked_user_id: '',
        source_unique_id: '',
        relation: '',
        gender: 'male',
        date_of_birth: '',
        birth_time: '',
        birth_nakshatra: '',
        birth_rashi: '',
        birth_pada: '',
        birth_city: '',
        birth_state: '',
        birth_country: '',
        is_married: false,
        is_deceased: false,
        date_of_death: '',
        time_of_death: '',
        death_city: '',
        death_state: '',
        death_country: '',
        death_tithi: '',
        death_paksha: '',
        death_nakshatra: '',
        death_vara: '',
        death_yoga: '',
        death_karana: '',
      })
      fetchMembers()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to add family member')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this family member?')) return
    
    try {
      await api.delete(`/api/family/members/${id}`)
      toast.success('Family member deleted successfully!')
      fetchMembers()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to delete family member')
    }
  }

  const startEdit = (member: FamilyMember) => {
    setEditingId(member.id)
    setShowForm(true)
    setSurnameAuto(false)
    const place = [member.birth_city, member.birth_state, member.birth_country].some((p) => p && p !== '—')
    setShowMore(!!(member.date_of_birth || member.birth_time || member.birth_nakshatra || member.birth_rashi || member.birth_pada || place))
    // Scroll form into view after React has rendered it
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 50)

    // Restore death location dropdown codes from stored country/state names
    const dCountry = member.death_country || ''
    const dState   = member.death_state   || ''
    const countryObj = dCountry
      ? Country.getAllCountries().find(c => c.name.toLowerCase() === dCountry.toLowerCase())
      : null
    const countryCode = countryObj?.isoCode ?? ''
    const stateObj = countryCode && dState
      ? State.getStatesOfCountry(countryCode).find(s => s.name.toLowerCase() === dState.toLowerCase())
      : null
    const stateCode = stateObj?.isoCode ?? ''
    setDeathCountryCode(countryCode)
    setDeathStateCode(stateCode)

    setFormData({
      name: member.name,
      last_name: member.last_name || '',
      unique_id: member.unique_id || '',
      linked_user_id: member.linked_user_id || '',
      source_unique_id: (member as any).source_unique_id || '',
      relation: member.relation,
      gender: member.gender,
      date_of_birth: member.date_of_birth ? member.date_of_birth.slice(0, 10) : '',
      birth_time: member.birth_time || '',
      birth_nakshatra: member.birth_nakshatra || '',
      birth_rashi: member.birth_rashi || '',
      birth_pada: member.birth_pada || '',
      birth_city: member.birth_city,
      birth_state: member.birth_state,
      birth_country: member.birth_country,
      is_married: member.is_married ?? false,
      is_deceased: member.is_deceased || false,
      date_of_death: member.date_of_death ? member.date_of_death.slice(0, 10) : '',
      time_of_death: member.time_of_death || '',
      death_city: member.death_city || '',
      death_state: member.death_state || '',
      death_country: member.death_country || '',
      death_tithi: member.death_tithi || '',
      death_paksha: member.death_paksha || '',
      death_nakshatra: member.death_nakshatra || '',
      death_vara: member.death_vara || '',
      death_yoga: member.death_yoga || '',
      death_karana: member.death_karana || '',
    })
  }

  // Picking the relation fills in what it already tells us: the gender, and (when adding) a surname suggestion
  const onRelationChange = (relation: string) => {
    const own = ((user as any)?.last_name || '').trim()
    const surnameIsOurs = formData.last_name === '' || (surnameAuto && formData.last_name === own)
    const suggest = !editingId && own && surnameIsOurs
    const nextLast = suggest ? (usuallySharesSurname(relation) ? own : '') : formData.last_name
    setFormData({
      ...formData,
      relation,
      gender: genderForRelation(relation) ?? formData.gender,
      last_name: nextLast,
    })
    setSurnameAuto(!!suggest && nextLast === own && nextLast !== '')
  }

  if (loading) {
    return <div className="page-bg flex items-center justify-center">
      <p className="font-display text-sacred-700 text-xl">Loading...</p>
    </div>
  }

  return (
    <div className="page-bg">
      <SiteHeader />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Family Tree */}
        {user && (
          <FamilyTree
            members={extendedMembers}
            currentUser={{
              first_name: user.first_name,
              last_name: (user as any).last_name,
              unique_id: (user as any).unique_id,
            }}
          />
        )}

        <div className="sacred-card p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-display text-2xl font-bold text-sacred-800">Family Members</h2>
            <button
              onClick={() => setShowForm(!showForm)}
              className="gold-btn"
            >
              {showForm ? 'Cancel' : 'Add Family Member'}
            </button>
          </div>

          <Link
            href="/family-tree/questions"
            className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-gold-500/40 bg-gold-500/10 px-4 py-3 text-base text-sacred-800 transition-colors hover:bg-gold-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            <span>
              <strong className="font-semibold">Don&apos;t know all the names?</strong> Answer a few questions, one name at a time:
              your father, grandfather, great-grandfather, and your mother&apos;s side.
            </span>
            <span aria-hidden="true" className="text-xl text-gold-700">→</span>
          </Link>

          {showForm && (
            <form ref={formRef} onSubmit={handleSubmit} className="mb-6 border-b pb-6 space-y-4">

              <p className="rounded-lg bg-cream-100 px-4 py-3 text-base text-stone-700">
                Only the <strong>name</strong> and <strong>relation</strong> are needed. Add the rest only if you know it.
              </p>

              {/* ── Unique ID section (folded when adding, so the form starts simple) ── */}
              {editingId || showLink || formData.unique_id ? (
              <div className="bg-gold-500/10 border border-gold-500/30 rounded-lg p-4 space-y-2">
                <p className="text-sm font-semibold text-sacred-700">Unique ID</p>

                {editingId ? (
                  /* Edit mode: show ID read-only with copy button */
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-bold text-sacred-800 tracking-widest bg-white border border-gold-400 px-3 py-1.5 rounded-md flex-1">
                      {formData.unique_id || '—'}
                    </span>
                    {formData.unique_id && (
                      <button type="button" onClick={() => { navigator.clipboard.writeText(formData.unique_id); toast.info('Copied!') }}
                        className="sacred-btn text-sm px-3 py-1.5 shrink-0">Copy</button>
                    )}
                    {(formData.linked_user_id || formData.source_unique_id) && (
                      <span className="text-xs font-mono bg-green-100 border border-green-300 text-green-700 px-2 py-1 rounded shrink-0">
                        🔗 {formData.linked_user_id || formData.source_unique_id}
                      </span>
                    )}
                  </div>
                ) : (
                  /* Add mode: editable ID + lookup button */
                  <>
                    <p className="text-xs text-stone-500">
                      Enter <span className="font-mono">PS-XXXXXXXX</span> (account) or <span className="font-mono">FM-XXXXXXXX</span> (family member) to auto-fill and link their whole family into your tree.
                      Otherwise leave blank — a new ID will be created automatically.
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        aria-label="Unique ID"
                        placeholder="PS-XXXXXXXX  or  leave blank to auto-generate"
                        value={formData.unique_id}
                        onChange={e => setFormData({ ...formData, unique_id: e.target.value.toUpperCase() })}
                        className="sacred-input flex-1 font-mono uppercase text-sm"
                        maxLength={15}
                      />
                      <button type="button" onClick={handleLookup}
                        disabled={lookupLoading || !formData.unique_id.trim()}
                        className="sacred-btn text-sm px-4 shrink-0 disabled:opacity-50">
                        {lookupLoading ? 'Searching…' : 'Lookup & Fill'}
                      </button>
                    </div>
                    {(formData.linked_user_id || formData.source_unique_id) && (
                      <p className="text-xs text-green-700 font-medium">
                        ✓ Linked — their whole family will appear in your tree
                        <span className="font-mono ml-1">{formData.linked_user_id || formData.source_unique_id}</span>
                        <button type="button" onClick={() => setFormData({ ...formData, unique_id: '', linked_user_id: '', source_unique_id: '' })}
                          className="ml-2 text-red-500 underline">Clear</button>
                      </p>
                    )}
                  </>
                )}
              </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowLink(true)}
                  className="gold-link inline-flex min-h-[44px] items-center text-left text-base font-medium"
                >
                  Already on Sankalpam? Link them with their Unique ID
                </button>
              )}

              {/* ── Name row ── */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700" htmlFor="fm-name">First Name *</label>
                  <input
                    id="fm-name"
                    type="text"
                    required
                    className="sacred-input mt-1"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700" htmlFor="fm-last-name">Last Name / Family Name</label>
                  <input
                    id="fm-last-name"
                    type="text"
                    className="sacred-input mt-1"
                    value={formData.last_name}
                    onChange={(e) => {
                      setFormData({ ...formData, last_name: e.target.value })
                      setSurnameAuto(false)
                    }}
                    placeholder="e.g. Sharma, Reddy, Iyer"
                  />
                  {surnameAuto && formData.last_name && (
                    <p className="mt-1 text-sm text-stone-500">Your surname, filled in. Change it if it is different.</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700" htmlFor="fm-relation">Relation *</label>
                  <select
                    id="fm-relation"
                    required
                    className="sacred-input mt-1"
                    value={formData.relation}
                    onChange={(e) => onRelationChange(e.target.value)}
                  >
                    <option value="">— Select Relation —</option>
                    {RELATIONS.map((r) => {
                      const isDisabled = UNIQUE_RELATIONS.has(r) && usedUniqueRelations.has(r)
                      return (
                        <option key={r} value={r} disabled={isDisabled}>
                          {relationInfo(r).en}{isDisabled ? ' (already added)' : ''}
                        </option>
                      )
                    })}
                  </select>
                </div>
                {/* The relation already says the gender (Father = male), so it is only asked when it does not */}
                {formData.relation && !genderForRelation(formData.relation) && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700" htmlFor="fm-gender">Gender *</label>
                    <select
                      id="fm-gender"
                      className="sacred-input mt-1"
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Birth details are optional (owner, 7 Dec 2026): most people do not know them for grandparents */}
              <div className="rounded-lg border border-cream-300 bg-white">
                <button
                  type="button"
                  onClick={() => setShowMore((v) => !v)}
                  aria-expanded={showMore}
                  aria-controls="member-more-details"
                  className="flex w-full min-h-[48px] items-center justify-between gap-3 rounded-lg px-4 py-2 text-left hover:bg-cream-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                >
                  <span className="text-base font-medium text-sacred-700">
                    More details <span className="font-normal text-stone-500">(optional): birth date, time, place, nakshatra</span>
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-stone-500 transition-transform duration-200 ${showMore ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {showMore && (
                  <div id="member-more-details" className="grid grid-cols-1 gap-4 border-t border-cream-300 p-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700" htmlFor="fm-dob">Date of Birth</label>
                      <input
                        id="fm-dob"
                        type="date"
                        className="sacred-input mt-1"
                        value={formData.date_of_birth}
                        max={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700" htmlFor="fm-birth-time">Time of Birth (24hr)</label>
                      <input
                        id="fm-birth-time"
                        type="time"
                        className="sacred-input mt-1"
                        value={formData.birth_time}
                        onChange={(e) => setFormData({ ...formData, birth_time: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700" htmlFor="fm-nakshatra">Janma Nakshatra (Birth Star)</label>
                      <select
                        id="fm-nakshatra"
                        className="sacred-input mt-1"
                        value={formData.birth_nakshatra}
                        onChange={(e) => setFormData({ ...formData, birth_nakshatra: e.target.value })}
                      >
                        <option value="">Select Nakshatra</option>
                        {NAKSHATRAS.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700" htmlFor="fm-rashi">Janma Raasi (Birth Zodiac Sign)</label>
                      <select
                        id="fm-rashi"
                        className="sacred-input mt-1"
                        value={formData.birth_rashi}
                        onChange={(e) => setFormData({ ...formData, birth_rashi: e.target.value })}
                      >
                        <option value="">Select Raasi</option>
                        {RAASIS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700" htmlFor="fm-pada">Janma Pada (1–4)</label>
                      <select
                        id="fm-pada"
                        className="sacred-input mt-1"
                        value={formData.birth_pada}
                        onChange={(e) => setFormData({ ...formData, birth_pada: e.target.value })}
                      >
                        <option value="">Select Pada</option>
                        {PADAS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700" htmlFor="fm-birth-city">Birth City</label>
                      <input
                        id="fm-birth-city"
                        type="text"
                        className="sacred-input mt-1"
                        value={formData.birth_city}
                        onChange={(e) => setFormData({ ...formData, birth_city: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700" htmlFor="fm-birth-state">Birth State</label>
                      <input
                        id="fm-birth-state"
                        type="text"
                        className="sacred-input mt-1"
                        value={formData.birth_state}
                        onChange={(e) => setFormData({ ...formData, birth_state: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700" htmlFor="fm-birth-country">Birth Country</label>
                      <input
                        id="fm-birth-country"
                        type="text"
                        className="sacred-input mt-1"
                        value={formData.birth_country}
                        onChange={(e) => setFormData({ ...formData, birth_country: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Married & Deceased */}
              <div className="border-t pt-4 mt-2 space-y-4">
                <label className="flex items-center gap-3 cursor-pointer select-none w-fit">
                  <input
                    type="checkbox"
                    checked={formData.is_married}
                    onChange={(e) => setFormData({ ...formData, is_married: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 accent-amber-600"
                  />
                  <span className="text-sm font-medium text-gray-700">Married</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer select-none w-fit">
                  <input
                    type="checkbox"
                    checked={formData.is_deceased}
                    onChange={(e) => {
                      if (!e.target.checked) {
                        setDeathCountryCode('')
                        setDeathStateCode('')
                      }
                      setFormData({
                        ...formData,
                        is_deceased: e.target.checked,
                        date_of_death: '',
                        time_of_death: '',
                        death_city: '',
                        death_state: '',
                        death_country: '',
                      })
                    }}
                    className="h-4 w-4 rounded border-gray-300 accent-amber-600"
                  />
                  <span className="text-sm font-medium text-gray-700">Deceased</span>
                </label>

                {formData.is_deceased && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-4">
                    <p className="text-xs text-gray-500 italic">
                      These details are used to calculate the Nakshatra, Tithi and Vaara of the day of passage for Shraaddha and other rituals.
                    </p>

                    {/* Date & Time of Death */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Date of Death
                          <span className="ml-1 text-xs text-gray-400 font-normal">(optional)</span>
                        </label>
                        <input
                          type="date"
                          className="sacred-input mt-1"
                          value={formData.date_of_death}
                          max={new Date().toISOString().split('T')[0]}
                          onChange={(e) => setFormData({ ...formData, date_of_death: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Time of Death (24hr)
                          <span className="ml-1 text-xs text-gray-400 font-normal">(optional)</span>
                        </label>
                        <input
                          type="time"
                          className="sacred-input mt-1"
                          value={formData.time_of_death}
                          onChange={(e) => setFormData({ ...formData, time_of_death: e.target.value })}
                        />
                      </div>
                    </div>

                    {/* Place of Death — cascading dropdowns */}
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Place of Death</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                        {/* Country */}
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Country</label>
                          <Select
                            options={Country.getAllCountries().map(c => ({ value: c.isoCode, label: c.name }))}
                            value={deathCountryCode ? { value: deathCountryCode, label: formData.death_country } : null}
                            onChange={(opt) => {
                              const code = opt?.value ?? ''
                              const name = opt?.label ?? ''
                              setDeathCountryCode(code)
                              setDeathStateCode('')
                              setFormData(prev => ({ ...prev, death_country: name, death_state: '', death_city: '' }))
                            }}
                            placeholder="Select Country"
                            isClearable
                            isSearchable
                            classNamePrefix="react-select"
                            styles={{ control: (b) => ({ ...b, fontSize: '0.875rem', minHeight: '36px' }) }}
                          />
                        </div>

                        {/* State */}
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">State / Province</label>
                          <Select
                            options={deathStates.map(s => ({ value: s.isoCode, label: s.name }))}
                            value={deathStateCode ? { value: deathStateCode, label: formData.death_state } : null}
                            onChange={(opt) => {
                              const code = opt?.value ?? ''
                              const name = opt?.label ?? ''
                              setDeathStateCode(code)
                              setFormData(prev => ({ ...prev, death_state: name, death_city: '' }))
                            }}
                            placeholder={deathCountryCode ? 'Select State' : 'Select Country first'}
                            isClearable
                            isSearchable
                            isDisabled={!deathCountryCode}
                            classNamePrefix="react-select"
                            styles={{ control: (b) => ({ ...b, fontSize: '0.875rem', minHeight: '36px' }) }}
                          />
                        </div>

                        {/* City */}
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">City</label>
                          <Select
                            options={deathCities.map(c => ({ value: c.name, label: c.name }))}
                            value={formData.death_city ? { value: formData.death_city, label: formData.death_city } : null}
                            onChange={(opt) => {
                              setFormData(prev => ({ ...prev, death_city: opt?.value ?? '' }))
                            }}
                            placeholder={deathCountryCode ? 'Select City' : 'Select Country first'}
                            isClearable
                            isSearchable
                            isDisabled={!deathCountryCode}
                            classNamePrefix="react-select"
                            styles={{ control: (b) => ({ ...b, fontSize: '0.875rem', minHeight: '36px' }) }}
                          />
                        </div>

                  </div>

                    {/* Vaaram & Moon Calendar Day */}
                    <div className="mt-4">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="text-sm font-medium text-gray-700">Day of Passing (Hindu Calendar)</p>
                        <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                          Auto-filled · editable
                        </span>
                      </div>
                      {!formData.death_vara && !formData.death_tithi && (
                        <p className="text-xs text-gray-400 italic mb-2">
                          Save with a date of death to auto-fill. You can also enter manually.
                        </p>
                      )}
                      <div className="grid grid-cols-2 gap-3 max-w-sm">
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">Vaaram (Weekday)</label>
                          <input
                            type="text"
                            placeholder="e.g. Monday"
                            className="block w-full rounded-md border-gray-300 bg-white shadow-sm focus:border-amber-500 focus:ring-amber-500 text-sm"
                            value={formData.death_vara}
                            onChange={(e) => setFormData(prev => ({ ...prev, death_vara: e.target.value }))}
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">Moon Calendar Day</label>
                          <input
                            type="text"
                            placeholder="e.g. Ekadashi"
                            className="block w-full rounded-md border-gray-300 bg-white shadow-sm focus:border-amber-500 focus:ring-amber-500 text-sm"
                            value={formData.death_tithi}
                            onChange={(e) => setFormData(prev => ({ ...prev, death_tithi: e.target.value }))}
                          />
                        </div>
                      </div>
                    </div>

                </div>
              </div>
            )}
          </div>

              <button type="submit" className="gold-btn">
                {editingId ? 'Update Member' : 'Add Member'}
              </button>
            </form>
          )}

          <div className="space-y-4">
            {members.length === 0 ? (
              <p className="text-stone-500 text-center py-8">No family members added yet.</p>
            ) : (
              members.map((member) => (
                <div key={member.id} className="border border-cream-300 rounded-lg p-4 flex justify-between items-center bg-cream-50">
                  <div>
                    <div className="flex items-center flex-wrap gap-2">
                      <h3 className="font-display font-bold text-lg text-sacred-700">
                        {member.name}{member.last_name ? ` ${member.last_name}` : ''}
                      </h3>
                      {member.is_married && (
                        <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">Married</span>
                      )}
                      {member.is_deceased && (
                        <span className="text-xs bg-stone-200 text-stone-600 px-2 py-0.5 rounded-full font-medium">Deceased</span>
                      )}
                      {member.unique_id && (
                        <span
                          title="Click to copy Unique ID"
                          onClick={() => { navigator.clipboard.writeText(member.unique_id!); toast.info(`Copied ${member.unique_id}`) }}
                          className="cursor-pointer font-mono text-xs bg-gold-500/15 border border-gold-500/40 text-sacred-700 px-2 py-0.5 rounded hover:bg-gold-500/25 transition-colors"
                        >
                          {member.unique_id}
                        </span>
                      )}
                      {(member.linked_user_id || member.source_unique_id) && (
                        <span className="font-mono text-xs bg-green-100 border border-green-300 text-green-700 px-2 py-0.5 rounded" title="Linked — their family appears in your tree">
                          🔗 {member.linked_user_id || member.source_unique_id}
                        </span>
                      )}
                    </div>
                    <p className="text-stone-600 text-sm">{relationInfo(member.relation).en}</p>
                    {member.date_of_birth && (
                      <p className="text-sm text-stone-500">
                        Born: {new Date(member.date_of_birth).toLocaleDateString()}
                        {[member.birth_city, member.birth_state].some((p) => p && p !== '—') &&
                          ` in ${[member.birth_city, member.birth_state].filter((p) => p && p !== '—').join(', ')}`}
                      </p>
                    )}
                    {member.is_deceased && (
                      <div className="mt-1 space-y-0.5">
                        <p className="text-sm text-stone-400">
                          {member.date_of_death
                            ? <>Died: {new Date(member.date_of_death).toLocaleDateString()}
                                {member.time_of_death && <> at {member.time_of_death}</>}
                                {member.death_city && <> · {[member.death_city, member.death_state, member.death_country].filter(Boolean).join(', ')}</>}
                              </>
                            : member.death_city
                              ? <>Place of death: {[member.death_city, member.death_state, member.death_country].filter(Boolean).join(', ')}</>
                              : null
                          }
                        </p>
                        {(member.death_vara || member.death_tithi) && (
                          <div className="flex gap-x-4 text-xs text-sacred-700 bg-gold-500/10 border border-gold-500/30 rounded px-2 py-1 w-fit mt-1">
                            {member.death_vara  && <span>Vaaram: <b>{member.death_vara}</b></span>}
                            {member.death_tithi && <span>Moon Day: <b>{member.death_tithi}</b></span>}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="space-x-2 shrink-0">
                    <button type="button" onClick={() => startEdit(member)} className="px-3 py-1 bg-cream-200 text-sacred-700 rounded hover:bg-cream-300 text-sm border border-cream-300">Edit</button>
                    <button type="button" onClick={() => handleDelete(member.id)} className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm">Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

