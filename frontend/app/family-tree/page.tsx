'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { useAuth } from '@/lib/auth'
import SiteHeader from '@/components/SiteHeader'
import VanshavaliTree from '@/components/VanshavaliTree'
import type { TreeMember } from '@/lib/vanshavali'

/**
 * Family Tree (vanshavali): the whole family on one page, the way a pandit
 * writes the family line. The people come from the Family page, including
 * families joined by Unique ID (a spouse's or a brother's family).
 */
export default function FamilyTreePage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [members, setMembers] = useState<TreeMember[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const res = await api.get('/api/family/extended-tree')
      setMembers(Array.isArray(res.data) ? res.data : [])
    } catch (error) {
      console.error('Error loading the family tree:', error)
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Wait until the saved login has been checked, so a page refresh does not send a logged-in person to login
    if (authLoading) return
    if (!user) {
      router.push('/login?returnUrl=/family-tree')
    } else {
      load()
    }
  }, [user, authLoading, router, load])

  if (authLoading || !user) {
    return (
      <div className="page-bg flex items-center justify-center">
        <p className="font-display text-xl text-sacred-700">Loading...</p>
      </div>
    )
  }

  return (
    <div className="page-bg">
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-2 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="sacred-card mb-6 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="font-display text-3xl font-semibold text-sacred-800">
                Family Tree <span lang="sa" className="ml-1 font-sans text-xl font-normal text-gold-700">वंशावली</span>
              </h1>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-stone-600">
                Your family line, the way a pandit writes it: your father&apos;s side and mother&apos;s side, you, and
                the generations after you. Tap a name to see their details.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <Link href="/family-tree/questions" className="gold-btn">
                Fill in step by step
              </Link>
              <Link href="/family" className="outline-btn">
                Add or change family
              </Link>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-cream-300 pt-3 text-sm text-stone-600">
            {user.gotram && (
              <span>
                Gotra: <strong className="font-semibold text-sacred-800">{user.gotram}</strong>
              </span>
            )}
            {!loading && !failed && (
              <span>
                People in the tree: <strong className="font-semibold text-sacred-800">{members.length + 1}</strong>
              </span>
            )}
            <span>
              <span lang="sa" className="text-stone-500">स्व.</span> = has passed away
            </span>
          </div>
        </div>

        {loading ? (
          <div className="sacred-card p-8 text-center">
            <p className="font-display text-lg text-sacred-700">Loading your family...</p>
          </div>
        ) : failed ? (
          <div className="sacred-card p-8 text-center" role="alert">
            <p className="text-base text-stone-700">Your family tree could not be loaded. Please check your internet and try again.</p>
            <button type="button" onClick={load} className="gold-btn mt-4">
              Try again
            </button>
          </div>
        ) : (
          <div className="sacred-card p-2 sm:p-6">
            {members.length === 0 && (
              <p className="mb-5 rounded-xl bg-gold-500/10 px-4 py-3 text-center text-base text-stone-700">
                Nobody added yet.{' '}
                <Link href="/family-tree/questions" className="gold-link font-semibold">
                  Answer a few questions
                </Link>
                , one name at a time, or tap <strong>+ Add</strong> on any box.
              </p>
            )}
            <VanshavaliTree
              members={members}
              self={{
                first_name: user.first_name,
                last_name: user.last_name,
                unique_id: user.unique_id,
                gotram: user.gotram,
                birth_date: user.birth_date,
                birth_time: user.birth_time,
                birth_city: user.birth_city,
                birth_state: user.birth_state,
                birth_country: user.birth_country,
                birth_nakshatra: user.birth_nakshatra,
                birth_rashi: user.birth_rashi,
                birth_pada: user.birth_pada,
              }}
            />
          </div>
        )}
      </main>
    </div>
  )
}
