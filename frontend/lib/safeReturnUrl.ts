/**
 * Accept a post-login redirect only if it points to a page on this site.
 * "/dashboard" is fine; "//evil.com", "/\evil.com" and "https://..." are not
 * (browsers treat the first two as links to another site).
 */
export function safeReturnUrl(url: string | null | undefined): string | null {
  if (!url || !url.startsWith('/')) return null
  if (url.startsWith('//') || url.startsWith('/\\')) return null
  return url
}
