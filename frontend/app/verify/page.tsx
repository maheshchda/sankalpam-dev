'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CheckCircle2, Loader2, Mail, Smartphone } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '@/lib/auth'
import api from '@/lib/api'
import { safeReturnUrl } from '@/lib/safeReturnUrl'
import { verifyHref } from '@/lib/verification'
import AuthShell from '@/components/AuthShell'

// Each "send again" makes the earlier code useless, so people should not press it twice in a row
const RESEND_WAIT_SECONDS = 30

type Note = { kind: 'ok' | 'error'; text: string }

// The backend's messages, said plainly
function friendlyError(error: any, fallback: string): string {
  const detail = String(error?.response?.data?.detail || '')
  if (/has expired/i.test(detail)) return 'This code has expired. Please send a new one.'
  if (/invalid or expired/i.test(detail)) return 'This code is not right, or it has expired. Please check it, or send a new one.'
  return detail || fallback
}

function formatPhone(phone?: string): string {
  if (!phone) return ''
  return phone.startsWith('+') ? phone : `+${phone}`
}

const inputCls =
  'block w-full rounded-md border border-stone-400 bg-white shadow-sm min-h-[48px] px-3 py-2 text-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-gold-500 focus:border-gold-500'

export default function VerifyPage() {
  const { user, loading: authLoading, refreshUser } = useAuth()
  const searchParams = useSearchParams()
  const returnUrl = safeReturnUrl(searchParams.get('returnUrl'))
  // The link in the verification email: /verify?token=...&type=email
  const linkToken = searchParams.get('type') === 'email' ? searchParams.get('token') || '' : ''

  const [emailCode, setEmailCode] = useState('')
  const [showEmailCode, setShowEmailCode] = useState(false)
  const [phoneCode, setPhoneCode] = useState('')
  const [busy, setBusy] = useState<'email' | 'phone' | 'resend-email' | 'resend-phone' | null>(null)
  const [emailNote, setEmailNote] = useState<Note | null>(null)
  const [phoneNote, setPhoneNote] = useState<Note | null>(null)
  const [linkState, setLinkState] = useState<'idle' | 'checking' | 'done' | 'failed'>('idle')
  const [wait, setWait] = useState({ email: 0, phone: 0 })
  const linkTriedRef = useRef(false)

  const destination =
    returnUrl && !returnUrl.startsWith('/verify') ? returnUrl : user?.is_admin ? '/admin' : '/dashboard'
  const backToPooja = !!returnUrl && returnUrl.startsWith('/pooja')
  const emailDone = !!user?.email_verified
  const phoneDone = !!user?.phone_verified

  // Count down the "send again" wait
  useEffect(() => {
    if (wait.email <= 0 && wait.phone <= 0) return
    const id = setTimeout(
      () => setWait((w) => ({ email: Math.max(0, w.email - 1), phone: Math.max(0, w.phone - 1) })),
      1000
    )
    return () => clearTimeout(id)
  }, [wait])

  // Opened from the email link: verify at once, no button to press
  useEffect(() => {
    if (!linkToken || linkTriedRef.current || authLoading) return
    linkTriedRef.current = true
    if (user?.email_verified) {
      setLinkState('done')
      return
    }
    setLinkState('checking')
    api
      .post('/api/auth/verify', { token: linkToken, verification_type: 'email' })
      .then(async () => {
        setLinkState('done')
        if (user) await refreshUser()
      })
      .catch((error) => {
        setLinkState('failed')
        setEmailCode(linkToken)
        setEmailNote({ kind: 'error', text: friendlyError(error, 'This email link did not work.') })
      })
  }, [linkToken, authLoading, user, refreshUser])

  const verify = async (type: 'email' | 'phone', code: string) => {
    const setNote = type === 'email' ? setEmailNote : setPhoneNote
    setBusy(type)
    setNote(null)
    try {
      await api.post('/api/auth/verify', { token: code.trim(), verification_type: type })
      toast.success(type === 'email' ? 'Email verified.' : 'Phone verified.')
      if (type === 'email') setEmailCode('')
      else setPhoneCode('')
      await refreshUser()
    } catch (error: any) {
      setNote({ kind: 'error', text: friendlyError(error, 'Verification did not work. Please try again.') })
    } finally {
      setBusy(null)
    }
  }

  const resend = async (type: 'email' | 'phone') => {
    const setNote = type === 'email' ? setEmailNote : setPhoneNote
    setBusy(type === 'email' ? 'resend-email' : 'resend-phone')
    setNote(null)
    try {
      const res = await api.post(
        type === 'email' ? '/api/auth/resend-verification-email' : '/api/auth/resend-verification-phone'
      )
      setWait((w) => ({ ...w, [type]: RESEND_WAIT_SECONDS }))
      // The code typed so far no longer works
      if (type === 'email') setEmailCode('')
      else setPhoneCode('')
      setNote({
        kind: 'ok',
        text:
          type === 'email'
            ? 'A new email is on its way. Use the link in the newest email; older links stop working.'
            : 'A new code is on its way. Use the newest code; older codes stop working.',
      })
      // Development only: the server sends the code back, since no email or SMS goes out
      const devCode = type === 'email' ? res.data?.token : res.data?.otp
      if (devCode) {
        toast.info(`Development mode: the ${type === 'email' ? 'email code' : 'phone code'} is ${devCode}`, {
          autoClose: 10000,
        })
        if (type === 'email') {
          setEmailCode(devCode)
          setShowEmailCode(true)
        } else {
          setPhoneCode(devCode)
        }
      }
      await refreshUser()
    } catch (error: any) {
      setNote({ kind: 'error', text: error.response?.data?.detail || 'Could not send it. Please try again.' })
    } finally {
      setBusy(null)
    }
  }

  // ---- Waiting for the login check ----
  if (authLoading) {
    return (
      <AuthShell>
        <p role="status" className="flex items-center justify-center gap-2 text-stone-600">
          <Loader2 className="h-5 w-5 animate-spin text-gold-600" aria-hidden="true" /> Loading...
        </p>
      </AuthShell>
    )
  }

  // ---- Not logged in ----
  if (!user) {
    const loginHref = `/login?returnUrl=${encodeURIComponent(verifyHref(returnUrl))}`
    return (
      <AuthShell>
        <div className="sacred-card p-6 sm:p-8 text-center">
          {linkState === 'checking' && (
            <p role="status" className="flex items-center justify-center gap-2 text-lg text-stone-700">
              <Loader2 className="h-5 w-5 animate-spin text-gold-600" aria-hidden="true" /> Checking your email link…
            </p>
          )}
          {linkState === 'done' && (
            <>
              <CheckCircle2 className="mx-auto h-12 w-12 text-green-700" aria-hidden="true" />
              <h1 className="mt-3 font-display text-2xl font-bold text-sacred-800">Your email is verified</h1>
              <p className="mt-2 text-stone-600">Log in to continue. If your phone is not verified yet, you can do it next.</p>
            </>
          )}
          {linkState === 'failed' && (
            <>
              <h1 className="font-display text-2xl font-bold text-sacred-800">This email link did not work</h1>
              <p role="alert" className="mt-2 text-stone-700">{emailNote?.text}</p>
              <p className="mt-2 text-stone-600">Log in, and we will send you a new one.</p>
            </>
          )}
          {linkState === 'idle' && (
            <>
              <h1 className="font-display text-2xl font-bold text-sacred-800">Verify your account</h1>
              <p className="mt-2 text-stone-600">Please log in first.</p>
            </>
          )}
          {linkState !== 'checking' && (
            <Link href={loginHref} className="gold-btn mt-6 w-full">
              Log in
            </Link>
          )}
        </div>
      </AuthShell>
    )
  }

  // ---- Both done ----
  if (emailDone && phoneDone) {
    return (
      <AuthShell>
        <div className="sacred-card p-6 sm:p-8 text-center" role="status">
          <CheckCircle2 className="mx-auto h-14 w-14 text-green-700" aria-hidden="true" />
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-sacred-800">Your account is verified</h1>
          <p className="mt-2 text-stone-600">You can now start a pooja.</p>
          <Link href={destination} className="gold-btn mt-6 w-full text-lg">
            {backToPooja ? 'Back to the pooja' : 'Continue'}
          </Link>
        </div>
      </AuthShell>
    )
  }

  // ---- One or both still to do ----
  const doneCount = (emailDone ? 1 : 0) + (phoneDone ? 1 : 0)
  return (
    <AuthShell>
      <div className="text-center mb-6">
        <h1 className="font-display text-3xl font-bold text-sacred-800">Verify your account</h1>
        <p className="text-stone-600 mt-2">
          Two quick checks keep your account safe. You need both before you can start a pooja.
        </p>
        <p className="mt-2 text-sm font-semibold text-sacred-700">{doneCount} of 2 done</p>
      </div>

      <div className="space-y-5">
        {/* Email */}
        <section aria-labelledby="verify-email-title" className="sacred-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="verify-email-title" className="flex items-center gap-2 text-xl font-bold text-stone-900">
              <Mail className="h-5 w-5 text-sacred-700" aria-hidden="true" /> Email
            </h2>
            <StatusPill done={emailDone} />
          </div>

          {emailDone ? (
            <p className="mt-2 text-stone-600 break-all">{user.email}</p>
          ) : (
            <>
              <p className="mt-3 text-stone-700">
                We sent a link to <strong className="break-all">{user.email}</strong>. Open that email and tap the link.
              </p>
              {linkState === 'checking' && (
                <p role="status" className="mt-2 flex items-center gap-2 text-stone-600">
                  <Loader2 className="h-4 w-4 animate-spin text-gold-600" aria-hidden="true" /> Checking your email link…
                </p>
              )}

              {showEmailCode ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    verify('email', emailCode)
                  }}
                  className="mt-4 space-y-3"
                >
                  <label htmlFor="email-code" className="block font-medium text-stone-800">
                    Code from the email
                  </label>
                  <input
                    id="email-code"
                    type="text"
                    autoComplete="off"
                    className={inputCls}
                    value={emailCode}
                    onChange={(e) => setEmailCode(e.target.value)}
                    required
                  />
                  <button type="submit" disabled={busy !== null} className="gold-btn w-full">
                    {busy === 'email' && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
                    Verify email
                  </button>
                </form>
              ) : (
                <button type="button" onClick={() => setShowEmailCode(true)} className="gold-link mt-2 py-2 text-left underline">
                  The link does not open? Type the code from the email instead
                </button>
              )}

              <NoteLine note={emailNote} />

              <div className="mt-4 border-t border-cream-300 pt-4">
                <p className="text-sm text-stone-600">No email? Look in your spam folder too.</p>
                <button
                  type="button"
                  onClick={() => resend('email')}
                  disabled={busy !== null || wait.email > 0}
                  className="outline-btn mt-2 w-full disabled:opacity-60"
                >
                  {busy === 'resend-email' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {wait.email > 0 ? `Send the email again (${wait.email} s)` : 'Send the email again'}
                </button>
              </div>
            </>
          )}
        </section>

        {/* Phone */}
        <section aria-labelledby="verify-phone-title" className="sacred-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="verify-phone-title" className="flex items-center gap-2 text-xl font-bold text-stone-900">
              <Smartphone className="h-5 w-5 text-sacred-700" aria-hidden="true" /> Phone
            </h2>
            <StatusPill done={phoneDone} />
          </div>

          {phoneDone ? (
            <p className="mt-2 text-stone-600">{formatPhone(user.phone)}</p>
          ) : !user.phone ? (
            <p className="mt-3 text-stone-700">
              Please add your phone number first.{' '}
              <Link href="/profile?edit=1" className="gold-link underline">
                Open profile
              </Link>
            </p>
          ) : (
            <>
              <p className="mt-3 text-stone-700">
                We sent a 6-digit code by SMS to <strong>{formatPhone(user.phone)}</strong>.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  verify('phone', phoneCode)
                }}
                className="mt-4 space-y-3"
              >
                <label htmlFor="phone-code" className="block font-medium text-stone-800">
                  6-digit code
                </label>
                <input
                  id="phone-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  title="The 6 numbers from the SMS"
                  maxLength={6}
                  className={`${inputCls} tracking-[0.4em] text-center font-semibold`}
                  value={phoneCode}
                  onChange={(e) => setPhoneCode(e.target.value.replace(/\D/g, ''))}
                  required
                />
                <button type="submit" disabled={busy !== null} className="gold-btn w-full">
                  {busy === 'phone' && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
                  Verify phone
                </button>
              </form>

              <NoteLine note={phoneNote} />

              <div className="mt-4 border-t border-cream-300 pt-4">
                <p className="text-sm text-stone-600">A code works for 10 minutes.</p>
                <button
                  type="button"
                  onClick={() => resend('phone')}
                  disabled={busy !== null || wait.phone > 0}
                  className="outline-btn mt-2 w-full disabled:opacity-60"
                >
                  {busy === 'resend-phone' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {wait.phone > 0 ? `Send a new code (${wait.phone} s)` : 'Send a new code'}
                </button>
                <p className="mt-3 text-sm text-stone-600">
                  Wrong number?{' '}
                  <Link href="/profile?edit=1" className="gold-link underline">
                    Change it in your profile
                  </Link>
                </p>
              </div>
            </>
          )}
        </section>
      </div>

      <p className="mt-6 text-center text-stone-600">
        <Link href={destination} className="gold-link text-lg underline">
          {backToPooja ? 'Back to the pooja' : 'Do this later'}
        </Link>
        <span className="block text-sm text-stone-500 mt-1">You can look around now. Starting a pooja needs both checks.</span>
      </p>
    </AuthShell>
  )
}

function StatusPill({ done }: { done: boolean }) {
  return done ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
      <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Done
    </span>
  ) : (
    <span className="rounded-full bg-cream-200 px-3 py-1 text-sm font-semibold text-sacred-800">Not done yet</span>
  )
}

function NoteLine({ note }: { note: Note | null }) {
  if (!note) return null
  return (
    <p
      role={note.kind === 'error' ? 'alert' : 'status'}
      className={`mt-3 rounded-md px-3 py-2 text-sm ${
        note.kind === 'error' ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'
      }`}
    >
      {note.text}
    </p>
  )
}
