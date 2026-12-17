import Link from 'next/link'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'

/**
 * Page for a section whose content is still being written.
 * Says so in plain words and always offers a way to carry on, so the visitor is never stuck.
 * When the real content is ready, replace the page's use of this component with that content.
 */
export default function ComingSoonPage({ title, message }: { title: string; message: string }) {
  return (
    <div className="page-bg flex flex-col">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="sacred-card max-w-2xl w-full p-8 sm:p-10 text-center">
          <h1 className="font-display text-3xl font-bold text-sacred-800">{title}</h1>
          <div className="gold-divider mx-auto max-w-xs my-4" />
          <p className="text-stone-600">{message}</p>
          <p className="text-stone-600 mt-2">Meanwhile, you can look at the Pooja Calendar or go back to the Home page.</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/pooja-calendar" className="gold-btn">
              Pooja Calendar
            </Link>
            <Link href="/" className="outline-btn">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
