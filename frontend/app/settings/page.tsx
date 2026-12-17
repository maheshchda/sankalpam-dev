'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import { CheckCircle2, AlertCircle, KeyRound, Languages, LogOut, ShieldCheck, Trash2, Type } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import { useAuth } from '@/lib/auth'
import api from '@/lib/api'
import { verifyHref } from '@/lib/verification'
import { PROFILE_LANGUAGES } from '@/lib/profileLanguages'
import { TEXT_SIZES, TextSize, getTextSize, setTextSize } from '@/lib/textSize'

/**
 * Settings: text size, language, account (verify + password), logout, delete account.
 * Opened from the round profile icon in the header (owner, 7 Dec 2026).
 */

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof Type
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="sacred-card p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream-200 text-gold-700">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-xl font-semibold text-sacred-800">{title}</h2>
          {description && <p className="mt-1 text-stone-600">{description}</p>}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}

function StatusRow({ label, value, ok, verifyLink }: { label: string; value?: string; ok: boolean; verifyLink: string }) {
  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm text-stone-500">{label}</p>
        <p className="truncate font-medium text-sacred-800">{value || 'Not added yet'}</p>
      </div>
      {ok ? (
        <span className="inline-flex items-center gap-1.5 text-green-700 font-medium">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> Verified
        </span>
      ) : (
        <span className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
            <AlertCircle className="h-5 w-5" aria-hidden="true" /> Not verified
          </span>
          {value && (
            <Link href={verifyLink} className="outline-btn sm:min-h-[44px] sm:py-2">
              Verify now
            </Link>
          )}
        </span>
      )}
    </div>
  )
}

export default function SettingsPage() {
  const { user, loading, logout, refreshUser } = useAuth()
  const router = useRouter()
  const [size, setSize] = useState<TextSize>('normal')
  const [language, setLanguage] = useState('')
  const [savingLanguage, setSavingLanguage] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    setSize(getTextSize())
  }, [])

  useEffect(() => {
    if (!loading && !user) router.push('/login?returnUrl=/settings')
  }, [loading, user, router])

  useEffect(() => {
    if (user) setLanguage((user.preferred_language || 'sanskrit').toLowerCase())
  }, [user])

  if (loading || !user) {
    return (
      <div className="page-bg">
        <SiteHeader />
        <p className="py-16 text-center text-stone-600" role="status">
          Loading…
        </p>
      </div>
    )
  }

  const savedLanguage = (user.preferred_language || 'sanskrit').toLowerCase()

  const chooseSize = (s: TextSize) => {
    setSize(s)
    setTextSize(s)
  }

  const saveLanguage = async () => {
    setSavingLanguage(true)
    try {
      await api.put('/api/users/me', { preferred_language: language })
      await refreshUser()
      toast.success('Language saved')
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Could not save the language. Please try again.')
    } finally {
      setSavingLanguage(false)
    }
  }

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  // Same confirm and same API as the old button on the profile page
  const handleDeleteAccount = async () => {
    const confirmed = confirm(
      'Are you sure you want to delete your account? This will delete all your family members and sessions.'
    )
    if (!confirmed) return
    setDeleting(true)
    try {
      await api.delete('/api/users/me')
      toast.success('Account deleted successfully')
      logout()
      router.push('/login')
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Failed to delete account')
      setDeleting(false)
    }
  }

  return (
    <div className="page-bg">
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-sacred-800">Settings</h1>
        <p className="mt-1 text-stone-600">Make the site easier to read and manage your account.</p>

        <div className="mt-6 space-y-5">
          <Section
            icon={Type}
            title="Text size"
            description="Makes all the writing on the site bigger. Saved on this phone or computer."
          >
            <div role="radiogroup" aria-label="Text size" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {TEXT_SIZES.map((opt) => {
                const active = size === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => chooseSize(opt.value)}
                    className={`flex min-h-[64px] items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left touch-manipulation transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-600 focus-visible:ring-offset-2 ${
                      active
                        ? 'border-gold-500 bg-gold-500/10 text-sacred-800'
                        : 'border-cream-300 bg-white text-sacred-700 hover:border-gold-500/60'
                    }`}
                  >
                    <span className="font-semibold">{opt.label}</span>
                    <span aria-hidden="true" className={`font-display font-bold ${opt.sample}`}>
                      Aa
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-4 rounded-lg bg-cream-100 px-4 py-3 text-sacred-700">
              This is how text will look across Sankalpam.
            </p>
          </Section>

          <Section
            icon={Languages}
            title="Language"
            description="The language for your pooja steps and your sankalpam."
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label className="block flex-1">
                <span className="mb-1 block text-sm font-medium text-stone-700">Your language</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="sacred-input"
                >
                  {PROFILE_LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={saveLanguage}
                disabled={savingLanguage || language === savedLanguage}
                className="gold-btn"
              >
                {savingLanguage ? 'Saving…' : 'Save language'}
              </button>
            </div>
          </Section>

          <Section icon={ShieldCheck} title="Account" description="Your login details and whether they are verified.">
            <div className="divide-y divide-cream-300">
              <div className="py-3">
                <p className="text-sm text-stone-500">Username</p>
                <p className="font-medium text-sacred-800">{user.username}</p>
              </div>
              <StatusRow label="Email" value={user.email} ok={!!user.email_verified} verifyLink={verifyHref('/settings')} />
              <StatusRow label="Phone" value={user.phone} ok={!!user.phone_verified} verifyLink={verifyHref('/settings')} />
              <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-sacred-800">Password</p>
                  <p className="text-sm text-stone-600">We will email you a link to set a new password.</p>
                </div>
                <Link href="/forgot-password" className="outline-btn sm:min-h-[44px] sm:py-2">
                  <KeyRound className="h-4 w-4" aria-hidden="true" /> Change password
                </Link>
              </div>
            </div>
            <p className="mt-3 text-sm text-stone-600">
              To change your name, birth details or address, go to{' '}
              <Link href="/profile" className="gold-link">
                Your profile
              </Link>
              .
            </p>
          </Section>

          <Section icon={LogOut} title="Logout" description="Sign out of Sankalpam on this phone or computer.">
            <button type="button" onClick={handleLogout} className="outline-btn w-full sm:w-auto">
              <LogOut className="h-5 w-5" aria-hidden="true" /> Logout
            </button>
          </Section>

          <section className="rounded-xl border-2 border-red-200 bg-red-50/60 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-red-800">Delete account</h2>
                <p className="mt-1 text-red-900/80">
                  Deletes your profile, your family members and your saved poojas. This cannot be undone.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] border-2 border-red-600 bg-white px-5 py-2.5 font-semibold text-red-700 transition-colors hover:bg-red-600 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:opacity-60 sm:w-auto"
            >
              <Trash2 className="h-5 w-5" aria-hidden="true" /> {deleting ? 'Deleting…' : 'Delete my account'}
            </button>
          </section>
        </div>
      </main>
    </div>
  )
}
