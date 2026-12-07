'use client'

import { useEffect } from 'react'

// Last-resort error screen (replaces the whole page, so the site's styles may not load).
// Plain inline styles in the site's colours; the technical message goes to the console only.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const btn = {
    display: 'inline-block',
    minHeight: 48,
    padding: '12px 24px',
    borderRadius: 10,
    fontWeight: 700,
    fontSize: 16,
    cursor: 'pointer',
    textDecoration: 'none',
  } as const

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#fdf8f0' }}>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ maxWidth: 480, width: '100%', background: '#fff', borderRadius: 12, padding: 32, textAlign: 'center', border: '1px solid #edddc8' }}>
            <h1 style={{ color: '#1a0808', fontSize: 26, margin: 0 }}>Something went wrong</h1>
            <p style={{ color: '#57534e', lineHeight: 1.5, margin: '16px 0 28px' }}>
              Sorry, the site did not load properly. Please try again. If it keeps happening, go back to the Home page.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" onClick={reset} style={{ ...btn, background: '#d4a017', color: '#0f0404', border: 'none' }}>
                Try again
              </button>
              {/* Plain <a> on purpose: a full page load is the most reliable way out of a broken page */}
              <a href="/" style={{ ...btn, background: '#fff', color: '#2d1010', border: '2px solid #6b2020' }}>
                Go to Home
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}
