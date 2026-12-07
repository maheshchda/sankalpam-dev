'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'react-toastify'
import Link from 'next/link'
import api from '@/lib/api'
import AuthShell from '@/components/AuthShell'

const inputCls = 'block w-full rounded-md border border-stone-400 bg-white shadow-sm min-h-[44px] px-3 py-2 text-base focus:border-gold-500 focus:ring-gold-500 focus:ring-1 placeholder-stone-400 text-stone-800'

// Defined outside the page so React keeps the same inputs on every keystroke.
// (Inside the page it was a new component each render, so the inputs lost focus.)
function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <AuthShell>
      <div className="sacred-card p-8">{children}</div>
    </AuthShell>
  )
}

export default function ResetPasswordPage() {
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    setMounted(true)
    const tokenParam = searchParams.get('token')
    if (tokenParam) setToken(tokenParam)
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) { toast.error('Passwords do not match'); return }
    if (newPassword.length < 8) { toast.error('Password must be at least 8 characters long'); return }
    setLoading(true)
    try {
      await api.post('/api/auth/reset-password', { token, new_password: newPassword })
      toast.success('Password reset successfully!')
      setSuccess(true)
      setTimeout(() => router.push('/login'), 2000)
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) {
    return (
      <AuthShell>
        <p className="text-center font-display text-sacred-700 text-xl">Loading...</p>
      </AuthShell>
    )
  }

  if (success) {
    return (
      <Wrapper>
        <div className="text-center space-y-4">
          <h2 className="font-display text-2xl font-bold text-sacred-800">Password Reset!</h2>
          <p className="text-stone-600">Your password has been reset. Redirecting to login...</p>
          <Link href="/login" className="gold-link font-medium">Go to Login</Link>
        </div>
      </Wrapper>
    )
  }

  return (
    <Wrapper>
      <h2 className="font-display text-2xl font-bold text-sacred-800 text-center mb-2">Reset Password</h2>
      <p className="text-stone-500 text-sm text-center mb-6">Enter your reset token and new password.</p>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="token" className="sr-only">Reset Token</label>
          <input id="token" name="token" type="text" required suppressHydrationWarning className={inputCls} placeholder="Reset token" value={token} onChange={(e) => setToken(e.target.value)} />
        </div>
        <div>
          <label htmlFor="newPassword" className="sr-only">New Password</label>
          <input id="newPassword" name="newPassword" type="password" required minLength={8} suppressHydrationWarning className={inputCls} placeholder="New password (min 8 characters)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </div>
        <div>
          <label htmlFor="confirmPassword" className="sr-only">Confirm Password</label>
          <input id="confirmPassword" name="confirmPassword" type="password" required minLength={8} suppressHydrationWarning className={inputCls} placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
        </div>

        <button type="submit" disabled={loading} suppressHydrationWarning className="gold-btn w-full py-2.5">
          {loading ? 'Resetting...' : 'Reset Password'}
        </button>

        <div className="text-center">
          <Link href="/login" className="gold-link text-sm">Back to Login</Link>
        </div>
      </form>
    </Wrapper>
  )
}
