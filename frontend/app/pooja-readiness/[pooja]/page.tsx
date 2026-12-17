import Link from 'next/link'
import SiteHeader from '@/components/SiteHeader'

type Props = {
  params: { pooja: string }
  searchParams?: { from?: string }
}

function prettyName(slug: string): string {
  return (slug || '')
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export async function generateStaticParams() {
  return [
    { pooja: 'ganesha-pooja' },
    { pooja: 'diwali-lakshmi-pooja' },
    { pooja: 'maha-shivaratri' },
    { pooja: 'navaratri' },
    { pooja: 'purnima-pooja-satyanarayan-pooja' },
    { pooja: 'pradosha-shiva-pooja' },
    { pooja: 'ekadasi-shiva-pooja' },
    { pooja: 'ganesh-chaturthi' },
    { pooja: 'ugadi-gudi-padwa' },
    { pooja: 'makar-sankranti' },
  ]
}

export default function PoojaReadinessPage({ params }: Props) {
  const name = prettyName(params.pooja)

  return (
    <div className="page-bg flex flex-col">
      <SiteHeader />
      <main className="flex-1 px-4 py-12">
        <div className="sacred-card mx-auto max-w-2xl p-8 text-center">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-sacred-800">Pooja Readiness</h1>
          {name && <p className="mt-2 text-lg font-medium text-sacred-700">{name}</p>}
          <div className="gold-divider mx-auto max-w-xs" />
          <p className="text-stone-600">
            How to get ready for this pooja (timings, fasting and what to keep ready) is being prepared. Please check again soon.
          </p>
          <Link href="/pooja-calendar" className="gold-btn mt-8">
            <span aria-hidden="true">←</span> Back to Pooja Calendar
          </Link>
        </div>
      </main>
    </div>
  )
}
