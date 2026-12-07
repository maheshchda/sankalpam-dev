import Link from 'next/link'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'

// Shown for any address that does not exist. Same header as the rest of the site,
// and two clear ways to carry on, so nobody is stuck.
export default function NotFound() {
  return (
    <div className="page-bg flex flex-col">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="sacred-card max-w-lg w-full p-8 sm:p-10 text-center">
          <p className="font-display text-5xl font-bold text-gold-600">404</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-sacred-800 mt-2">Page not found</h1>
          <div className="gold-divider mx-auto max-w-xs my-4" />
          <p className="text-stone-600">
            This page does not exist, or its address has changed. You can carry on from here:
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/" className="gold-btn">
              Go to Home
            </Link>
            <Link href="/pooja-calendar" className="outline-btn">
              Pooja Calendar
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
