'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import { ArrowLeft, Check, CheckCircle2, MessageCircle } from 'lucide-react'
import api from '@/lib/api'
import { useAuth } from '@/lib/auth'
import SiteHeader from '@/components/SiteHeader'
import VoiceInputButton from '@/components/VoiceInputButton'
import { relationInfo } from '@/lib/vanshavali'
import {
  FAMILY_QUESTIONS,
  FamilyQuestion,
  KnownNames,
  questionTitle,
  suggestSurname,
  whatsAppAskText,
} from '@/lib/familyQuestions'

/**
 * Fill the family tree one question at a time, the way a pandit asks:
 * "What is your father's name?", then "What is the name of Ramesh's father?" and so on.
 * Only names are asked. Every answer is saved at once, so stopping halfway loses nothing.
 * Owner, 7 Dec 2026. Plan: docs/family-tree-easy-fill-plan.md
 */

const SIDE_LABEL: Record<FamilyQuestion['side'], { en: string; sa: string }> = {
  paternal: { en: "Father's side", sa: 'पितृ पक्ष' },
  maternal: { en: "Mother's side", sa: 'मातृ पक्ष' },
}

type Answer = { status: 'saved'; name: string } | { status: 'skipped' }

export default function FamilyQuestionsPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()

  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [known, setKnown] = useState<KnownNames>({})
  const [queue, setQueue] = useState<FamilyQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, Answer>>({})

  // The answer being typed
  const [name, setName] = useState('')
  const [lastName, setLastName] = useState('')
  const [deceased, setDeceased] = useState(false)
  const [deathDate, setDeathDate] = useState('')
  const [voiceError, setVoiceError] = useState('')
  const [saving, setSaving] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      // The whole tree, including families joined by Unique ID, so nobody is asked for twice
      const res = await api.get('/api/family/extended-tree')
      const names: KnownNames = {}
      for (const m of Array.isArray(res.data) ? res.data : []) {
        if (m?.relation && !names[m.relation]) names[m.relation] = { name: m.name, last_name: m.last_name }
      }
      const missing = FAMILY_QUESTIONS.filter((q) => !names[q.relation])
      // Coming from an empty box on the tree ("+ Add"): start with that person
      const ask = new URLSearchParams(window.location.search).get('ask')
      const first = missing.find((q) => q.relation === ask)
      setKnown(names)
      setQueue(first ? [first, ...missing.filter((q) => q !== first)] : missing)
      setIndex(0)
      setAnswers({})
    } catch (error) {
      console.error('Error loading the family tree:', error)
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (!user) router.push('/login?returnUrl=/family-tree/questions')
    else load()
  }, [user, authLoading, router, load])

  const current = index < queue.length ? queue[index] : null
  const currentAnswer = current ? answers[current.relation] : undefined

  // A fresh, empty answer for every new question, with the surname suggested from the family line
  useEffect(() => {
    if (!current) return
    setName('')
    setLastName(suggestSurname(current, known, user?.last_name))
    setDeceased(false)
    setDeathDate('')
    setVoiceError('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.relation])

  const savedCount = Object.values(answers).filter((a) => a.status === 'saved').length
  const skipped = useMemo(() => queue.filter((q) => answers[q.relation]?.status === 'skipped'), [queue, answers])

  const next = () => setIndex((i) => i + 1)

  const handleSpoken = (text: string) => {
    // "Ramesh Sharma" spoken while the surname box already says Sharma: keep only "Ramesh"
    const words = text.split(' ')
    const sur = lastName.trim().toLowerCase()
    if (words.length > 1 && sur && words[words.length - 1].toLowerCase() === sur) words.pop()
    setName(words.join(' '))
    nameRef.current?.focus()
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!current || !name.trim() || saving) return
    setSaving(true)
    try {
      await api.post('/api/family/members', {
        name: name.trim(),
        last_name: lastName.trim() || null,
        relation: current.relation,
        gender: current.gender,
        is_married: false,
        is_deceased: deceased,
        date_of_death: deceased && deathDate ? deathDate : null,
        birth_city: '',
        birth_state: '',
        birth_country: '',
      })
      setKnown((k) => ({ ...k, [current.relation]: { name: name.trim(), last_name: lastName.trim() || null } }))
      setAnswers((a) => ({ ...a, [current.relation]: { status: 'saved', name: [name.trim(), lastName.trim()].filter(Boolean).join(' ') } }))
      next()
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Could not save. Please check your internet and try again.')
    } finally {
      setSaving(false)
    }
  }

  const skip = () => {
    if (!current) return
    setAnswers((a) => ({ ...a, [current.relation]: { status: 'skipped' } }))
    next()
  }

  if (authLoading || !user) {
    return (
      <div className="page-bg flex items-center justify-center">
        <p className="font-display text-xl text-sacred-700">Loading...</p>
      </div>
    )
  }

  const relationLabel = (r: string) => relationInfo(r).en
  const whatsAppHref = `https://wa.me/?text=${encodeURIComponent(whatsAppAskText(skipped, known, relationLabel))}`

  return (
    <div className="page-bg">
      <SiteHeader />

      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Link href="/family-tree" className="gold-link inline-flex min-h-[44px] items-center gap-1.5 font-semibold">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Family Tree
          </Link>
          {current && (
            <Link href="/family-tree" className="inline-flex min-h-[44px] items-center text-base text-stone-600 underline-offset-4 hover:underline">
              Done for now
            </Link>
          )}
        </div>

        {loading ? (
          <div className="sacred-card p-8 text-center" role="status">
            <p className="font-display text-lg text-sacred-700">Loading your family...</p>
          </div>
        ) : failed ? (
          <div className="sacred-card p-8 text-center" role="alert">
            <p className="text-base text-stone-700">Your family could not be loaded. Please check your internet and try again.</p>
            <button type="button" onClick={load} className="gold-btn mt-4">
              Try again
            </button>
          </div>
        ) : current ? (
          <div className="sacred-card overflow-hidden">
            {/* Progress */}
            <div className="border-b border-cream-300 bg-cream-100 px-5 py-3 sm:px-7">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-sacred-700">
                  {SIDE_LABEL[current.side].en} · <span lang="sa">{SIDE_LABEL[current.side].sa}</span>
                </span>
                <span className="text-stone-600">
                  Question {index + 1} of {queue.length}
                </span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-cream-300"
                role="progressbar"
                aria-label="Questions answered"
                aria-valuemin={0}
                aria-valuemax={queue.length}
                aria-valuenow={index}
              >
                <div
                  className="h-full rounded-full bg-gold-500 motion-safe:transition-[width] motion-safe:duration-300"
                  style={{ width: `${(index / queue.length) * 100}%` }}
                />
              </div>
            </div>

            {currentAnswer?.status === 'saved' ? (
              // Came back with "Back" to a question already answered
              <div className="px-5 py-6 sm:px-7 sm:py-8">
                <h1 className="font-display text-2xl font-bold leading-snug text-sacred-800 sm:text-3xl">{questionTitle(current, known)}</h1>
                <p className="mt-1 text-base text-stone-600">
                  {relationInfo(current.relation).en} · <span lang="sa" className="text-gold-700">{relationInfo(current.relation).sa}</span>
                </p>
                <p className="mt-4 flex items-center gap-2 font-display text-2xl font-semibold text-sacred-800">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-green-700" aria-hidden="true" /> {currentAnswer.name}
                </p>
                <p className="mt-2 text-stone-600">
                  Saved. To change it, use the{' '}
                  <Link href="/family" className="gold-link">
                    Family page
                  </Link>
                  .
                </p>
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                  <button type="button" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0} className="outline-btn disabled:opacity-40">
                    Back
                  </button>
                  <button type="button" onClick={next} className="gold-btn">
                    Next question
                  </button>
                </div>
              </div>
            ) : (
              <form key={current.relation} onSubmit={save} className="px-5 py-6 sm:px-7 sm:py-8">
                <h1 id="question" className="font-display text-2xl font-bold leading-snug text-sacred-800 sm:text-3xl">
                  {questionTitle(current, known)}
                </h1>
                <p className="mt-1 text-base text-stone-600">
                  {relationInfo(current.relation).en} · <span lang="sa" className="text-gold-700">{relationInfo(current.relation).sa}</span>
                </p>

                <div className="mt-6">
                  <label htmlFor="q-name" className="mb-1 block text-sm font-medium text-stone-700">
                    Name
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="q-name"
                      ref={nameRef}
                      type="text"
                      autoFocus
                      autoComplete="off"
                      aria-describedby="question"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="sacred-input flex-1 text-lg"
                      placeholder="First name"
                      maxLength={100}
                    />
                    <VoiceInputButton
                      onText={handleSpoken}
                      onError={setVoiceError}
                      label={`Speak the name: ${relationInfo(current.relation).en}`}
                    />
                  </div>
                  {voiceError && (
                    <p className="mt-2 text-sm text-red-700" role="alert">
                      {voiceError}
                    </p>
                  )}
                </div>

                <div className="mt-4">
                  <label htmlFor="q-surname" className="mb-1 block text-sm font-medium text-stone-700">
                    Surname <span className="font-normal text-stone-500">(optional)</span>
                  </label>
                  <input
                    id="q-surname"
                    type="text"
                    autoComplete="off"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="sacred-input"
                    placeholder="e.g. Sharma, Reddy, Iyer"
                    maxLength={100}
                  />
                  {lastName && lastName === suggestSurname(current, known, user.last_name) && (
                    <p className="mt-1 text-sm text-stone-500">Filled in from the family. Change it if it is different.</p>
                  )}
                </div>

                <label className="mt-5 flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border border-cream-300 bg-white px-4 py-2">
                  <input
                    type="checkbox"
                    checked={deceased}
                    onChange={(e) => {
                      setDeceased(e.target.checked)
                      if (!e.target.checked) setDeathDate('')
                    }}
                    className="h-5 w-5 shrink-0 rounded border-stone-400 accent-amber-600"
                  />
                  <span className="text-base text-sacred-800">
                    {current.gender === 'male' ? 'He' : 'She'} has passed away <span lang="sa" className="text-stone-500">(स्व.)</span>
                  </span>
                </label>

                {deceased && (
                  <div className="mt-3 rounded-xl bg-cream-100 px-4 py-3">
                    <label htmlFor="q-death" className="mb-1 block text-sm font-medium text-stone-700">
                      Date of passing <span className="font-normal text-stone-500">(only if you know it)</span>
                    </label>
                    <input
                      id="q-death"
                      type="date"
                      value={deathDate}
                      max={new Date().toISOString().slice(0, 10)}
                      onChange={(e) => setDeathDate(e.target.value)}
                      className="sacred-input"
                    />
                    <p className="mt-1 text-sm text-stone-600">The tithi for shraddha is worked out from it.</p>
                  </div>
                )}

                <div className="mt-7 flex flex-col gap-3 sm:flex-row-reverse sm:items-center">
                  <button type="submit" disabled={!name.trim() || saving} className="gold-btn sm:flex-1 disabled:opacity-50">
                    <Check className="h-5 w-5" aria-hidden="true" /> {saving ? 'Saving…' : 'Save and next'}
                  </button>
                  <button type="button" onClick={skip} disabled={saving} className="outline-btn sm:flex-1">
                    I don&apos;t know, skip
                  </button>
                </div>
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => setIndex((i) => Math.max(0, i - 1))}
                    className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-base text-stone-600 underline-offset-4 hover:underline"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                  </button>
                )}
              </form>
            )}
          </div>
        ) : (
          // All questions done (or nothing was missing)
          <div className="sacred-card p-6 text-center sm:p-8">
            <CheckCircle2 className="mx-auto h-12 w-12 text-green-700" aria-hidden="true" />
            <h1 className="mt-3 font-display text-2xl font-bold text-sacred-800 sm:text-3xl">
              {queue.length === 0 ? 'Your family line is complete' : 'Thank you'}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-base text-stone-600">
              {queue.length === 0
                ? 'Your father’s side and mother’s side, three generations each, are already in your tree.'
                : savedCount === 0
                  ? 'Nothing was added this time. You can come back any time.'
                  : `${savedCount} ${savedCount === 1 ? 'name was' : 'names were'} added to your family tree.`}
            </p>

            {skipped.length > 0 && (
              <div className="mx-auto mt-6 max-w-md rounded-xl border border-gold-500/40 bg-gold-500/10 p-4 text-left">
                <p className="font-semibold text-sacred-800">
                  {skipped.length} {skipped.length === 1 ? 'name is' : 'names are'} still missing
                </p>
                <p className="mt-1 text-stone-700">
                  An elder in the family may know. Send them the questions on WhatsApp, then come back here to fill them in.
                </p>
                <ul className="mt-2 list-disc space-y-0.5 pl-5 text-stone-700">
                  {skipped.map((q) => (
                    <li key={q.relation}>{relationInfo(q.relation).en}</li>
                  ))}
                </ul>
                <a href={whatsAppHref} target="_blank" rel="noopener noreferrer" className="gold-btn mt-4 w-full">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" /> Ask family on WhatsApp
                </a>
                <button type="button" onClick={load} className="outline-btn mt-3 w-full">
                  Answer the missing ones now
                </button>
              </div>
            )}

            <div className="mx-auto mt-6 flex max-w-md flex-col gap-3">
              <Link href="/family-tree" className="gold-btn">
                See your family tree
              </Link>
              <Link href="/family" className="outline-btn">
                Add wife, children, brothers and sisters
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
