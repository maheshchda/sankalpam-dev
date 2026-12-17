import { safeReturnUrl } from './safeReturnUrl'

/** Starting a pooja needs both the email and the phone verified (backend: get_current_active_user). */
export function isFullyVerified(user: { email_verified?: boolean; phone_verified?: boolean } | null | undefined): boolean {
  return !!user && !!user.email_verified && !!user.phone_verified
}

/** The backend's 403 for an account whose email or phone is not verified yet. */
export function isNotVerifiedError(error: any): boolean {
  const detail = String(error?.response?.data?.detail || '')
  return error?.response?.status === 403 && /not verified/i.test(detail)
}

/** Link to the verify page that brings the person back to `returnUrl` afterwards. */
export function verifyHref(returnUrl?: string | null): string {
  const safe = safeReturnUrl(returnUrl)
  return safe && safe !== '/verify' ? `/verify?returnUrl=${encodeURIComponent(safe)}` : '/verify'
}
