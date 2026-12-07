const FIELD_LABELS: Record<string, string> = {
  email: 'Email',
  phone: 'Phone',
  username: 'Username',
  password: 'Password',
  first_name: 'First name',
  last_name: 'Last name',
  birth_date: 'Date of birth',
  birth_time: 'Time of birth',
}

/**
 * A message people can read, from an API error.
 * FastAPI sends `detail` as a string for most errors, but as a list of
 * { loc, msg } objects when a form field is not valid (422). Passing that list
 * straight to a toast showed nothing at all.
 */
export function apiErrorMessage(error: any, fallback: string): string {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string' && detail.trim()) return detail
  if (Array.isArray(detail) && detail.length > 0) {
    return detail
      .map((d: any) => {
        const field = Array.isArray(d?.loc) ? String(d.loc[d.loc.length - 1]) : ''
        const label = FIELD_LABELS[field] || field.replace(/_/g, ' ')
        const msg = field === 'email' ? 'please enter a valid email address.' : String(d?.msg || 'is not valid.')
        return label ? `${label}: ${msg}` : msg
      })
      .join(' ')
  }
  return fallback
}
