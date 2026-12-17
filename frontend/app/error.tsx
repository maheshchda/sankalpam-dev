'use client'

import { useEffect } from 'react'
import Link from 'next/link'

// Shown when a page crashes. The technical message goes to the browser console
// (for developers), not on screen. No site header here on purpose: if the header
// itself caused the crash, drawing it again would crash this page too.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="page-bg flex items-center justify-center px-4 py-16">
      <div className="sacred-card max-w-lg w-full p-8 sm:p-10 text-center">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-sacred-800">Something went wrong</h1>
        <div className="gold-divider mx-auto max-w-xs my-4" />
        <p className="text-stone-600">
          Sorry, this page did not load properly. Please try again. If it keeps happening, go back to the Home page.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button type="button" onClick={reset} className="gold-btn">
            Try again
          </button>
          <Link href="/" className="outline-btn">
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
