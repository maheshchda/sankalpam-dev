'use client'

import Link from 'next/link'
import { toast } from 'react-toastify'
import { AlertCircle, CheckCircle2, Copy, Pencil, Settings, UserRound } from 'lucide-react'
import type { User } from '@/lib/auth'
import { languageLabel } from '@/lib/profileLanguages'
import { verifyHref } from '@/lib/verification'
import { userInitials } from '@/components/SiteHeader'

/**
 * "Your profile" in read mode: every saved detail at a glance, nothing to fill in.
 * The old form opens with "Edit details" (owner, 7 Dec 2026: "your profile me sab detail honi chahiye").
 */

/** "1985-03-10" -> "10 March 1985" (no time-zone shift) */
export function formatBirthDate(raw?: string | null): string {
  if (!raw) return ''
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw)
  if (!m) return raw
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** "07:15" or "19:05:00" -> "7:15 AM" / "7:05 PM" */
export function formatBirthTime(raw?: string | null): string {
  if (!raw) return ''
  const m = /^(\d{1,2}):(\d{2})/.exec(raw)
  if (!m) return raw
  const h = Number(m[1])
  const suffix = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${m[2]} ${suffix}`
}

function joinPlace(...parts: (string | null | undefined)[]): string {
  return parts.map((p) => (p || '').trim()).filter(Boolean).join(', ')
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="py-3 sm:grid sm:grid-cols-[12rem_1fr] sm:gap-4">
      <dt className="text-sm text-stone-500">{label}</dt>
      <dd className={`mt-0.5 sm:mt-0 ${value ? 'font-medium text-sacred-800' : 'italic text-stone-400'}`}>
        {value || 'Not added yet'}
      </dd>
    </div>
  )
}

function DetailCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="sacred-card px-5 py-4 sm:px-6">
      <h2 className="font-display text-lg font-semibold text-sacred-800">{title}</h2>
      <dl className="mt-1 divide-y divide-cream-300">{children}</dl>
    </section>
  )
}

function VerifyChip({ label, ok }: { label: string; ok: boolean }) {
  return ok ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-800 ring-1 ring-green-200">
      <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {label} verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800 ring-1 ring-amber-200">
      <AlertCircle className="h-4 w-4" aria-hidden="true" /> {label} not verified
    </span>
  )
}

export default function ProfileView({ user, onEdit }: { user: User; onEdit: () => void }) {
  const initials = userInitials(user.first_name, user.last_name, user.username)
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username
  const verified = !!user.email_verified && !!user.phone_verified

  const copyId = async () => {
    if (!user.unique_id) return
    try {
      await navigator.clipboard.writeText(user.unique_id)
      toast.info('Copied!')
    } catch {
      toast.error('Could not copy. Please select the ID and copy it.')
    }
  }

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-gold-500/30">
        <div className="relative bg-gradient-to-br from-sacred-800 via-sacred-700 to-sacred-600 px-5 py-7 sm:px-8 sm:py-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{ backgroundImage: 'radial-gradient(circle at 85% 20%, rgba(240,180,41,0.45), transparent 55%)' }}
          />
          <div className="relative flex items-center gap-4 sm:gap-5">
            <span
              aria-hidden="true"
              className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full bg-gold-500 text-2xl sm:text-3xl font-bold text-sacred-900 ring-4 ring-gold-300/30"
            >
              {initials || <UserRound className="h-8 w-8" />}
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-cream-100 break-words">{fullName}</h1>
              <p className="mt-1 text-cream-300">
                {user.gotram ? (
                  <>
                    Gotram: <span className="font-semibold text-gold-300">{user.gotram}</span>
                  </>
                ) : (
                  'Gotram not added yet'
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 px-5 py-5 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <VerifyChip label="Email" ok={!!user.email_verified} />
            <VerifyChip label="Phone" ok={!!user.phone_verified} />
            {!verified && (
              <Link href={verifyHref('/profile')} className="gold-link ml-1 inline-flex min-h-[44px] items-center">
                Verify now
              </Link>
            )}
          </div>

          {user.unique_id && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg bg-cream-100 px-4 py-2">
              <span className="text-sm text-stone-500">Unique ID</span>
              <span className="font-mono font-semibold text-sacred-800 break-all">{user.unique_id}</span>
              <button
                type="button"
                onClick={copyId}
                className="ml-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-sacred-700 hover:bg-cream-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
              >
                <Copy className="h-4 w-4" aria-hidden="true" /> Copy
              </button>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={onEdit} className="gold-btn">
              <Pencil className="h-4 w-4" aria-hidden="true" /> Edit details
            </button>
            <Link href="/settings" className="outline-btn">
              <Settings className="h-4 w-4" aria-hidden="true" /> Settings
            </Link>
          </div>
        </div>
      </section>

      <DetailCard title="About you">
        <DetailRow label="Full name" value={fullName} />
        <DetailRow label="Gotram" value={user.gotram} />
        <DetailRow label="Pooja language" value={languageLabel(user.preferred_language)} />
      </DetailCard>

      <DetailCard title="Birth details">
        <DetailRow label="Date of birth" value={formatBirthDate(user.birth_date)} />
        <DetailRow label="Time of birth" value={formatBirthTime(user.birth_time)} />
        <DetailRow label="Place of birth" value={joinPlace(user.birth_city, user.birth_state, user.birth_country)} />
        <DetailRow label="Janma Nakshatra" value={user.birth_nakshatra} />
        <DetailRow label="Janma Raasi" value={user.birth_rashi} />
        <DetailRow label="Janma Pada" value={user.birth_pada} />
      </DetailCard>

      <DetailCard title="Where you live now">
        <DetailRow label="Address" value={joinPlace(user.current_city, user.current_state, user.current_country)} />
      </DetailCard>

      <DetailCard title="Login and contact">
        <DetailRow label="Username" value={user.username} />
        <DetailRow label="Email" value={user.email} />
        <DetailRow label="Phone" value={user.phone} />
      </DetailCard>

      <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-stone-600">Something wrong or missing? You can change it any time.</p>
        <button type="button" onClick={onEdit} className="gold-btn">
          <Pencil className="h-4 w-4" aria-hidden="true" /> Edit details
        </button>
      </div>
    </div>
  )
}
