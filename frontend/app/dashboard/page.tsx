'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import api from '@/lib/api'
import Link from 'next/link'
import SiteHeader from '@/components/SiteHeader'
import { CheckCircle2, ShieldCheck } from 'lucide-react'
import { isFullyVerified } from '@/lib/verification'

interface FamilyMember {
  id: number
  name: string
  relation: string
  gender: string
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    } else if (!authLoading && user?.is_admin) {
      // Redirect admins to admin portal instead of regular dashboard
      router.push('/admin')
      return
    }
  }, [user, authLoading, router])

  useEffect(() => {
    // Only fetch family members if user is not an admin
    if (user && !user.is_admin) {
      fetchFamilyMembers()
    }
  }, [user])

  const fetchFamilyMembers = async () => {
    try {
      const response = await api.get('/api/family/members')
      setFamilyMembers(response.data)
    } catch (error) {
      console.error('Error fetching family members:', error)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return <div className="page-bg flex items-center justify-center">
      <p className="font-display text-sacred-700 text-xl">Loading...</p>
    </div>
  }

  if (user?.is_admin) {
    return <div className="page-bg flex items-center justify-center">
      <p className="font-display text-sacred-700 text-xl">Redirecting to admin portal...</p>
    </div>
  }

  if (!user) {
    return null
  }

  return (
    <div className="page-bg">
      <SiteHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Until the email and phone are verified, a pooja cannot be started: say so up front */}
        {!isFullyVerified(user) && (
          <section
            aria-labelledby="verify-banner-title"
            className="mb-6 rounded-xl border-2 border-gold-500 bg-cream-100 p-5 sm:p-6 shadow-sm"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="verify-banner-title" className="flex items-center gap-2 text-xl font-bold text-sacred-800">
                  <ShieldCheck className="h-6 w-6 shrink-0 text-gold-700" aria-hidden="true" />
                  One last step: verify your email and phone
                </h2>
                <p className="mt-1 text-stone-700">You need this before you can start a pooja. It takes about a minute.</p>
                <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <VerifyItem label="Email" done={user.email_verified} />
                  <VerifyItem label="Phone" done={user.phone_verified} />
                </ul>
              </div>
              <Link href="/verify" className="gold-btn w-full sm:w-auto shrink-0 text-lg">
                Verify now
              </Link>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="sacred-card p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display text-xl font-bold text-sacred-700">Family Members</h2>
              <Link href="/family" className="outline-btn sm:min-h-[44px] sm:py-2 text-sm">Manage</Link>
            </div>
            {familyMembers.length === 0 ? (
              <p className="text-stone-500">No family members added yet.</p>
            ) : (
              <ul className="space-y-2">
                {familyMembers.map((member) => (
                  <li key={member.id} className="flex justify-between py-2 border-b border-cream-300">
                    <span className="font-medium text-sacred-700">{member.name}</span>
                    <span className="text-stone-500 text-sm">{member.relation}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="sacred-card p-6">
            <h2 className="font-display text-xl font-bold text-sacred-700 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link href="/family" className="outline-btn w-full">
                Add Family Member
              </Link>
              <Link href="/schedule-pooja" className="gold-btn w-full">
                🪔 Schedule a Pooja
              </Link>
              <Link href="/pooja-calendar" className="outline-btn w-full">
                Pooja Calendar
              </Link>
              <Link href="/sankalpam?autoGenerate=1" className="outline-btn w-full">
                Generic Sankalpam
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function VerifyItem({ label, done }: { label: string; done: boolean }) {
  return (
    <li className={`flex items-center gap-1 font-semibold ${done ? 'text-green-800' : 'text-sacred-800'}`}>
      {done ? (
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
      ) : (
        <span aria-hidden="true" className="inline-block h-3 w-3 rounded-full border-2 border-sacred-700" />
      )}
      {label}: {done ? 'done' : 'not done yet'}
    </li>
  )
}

