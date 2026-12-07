'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import { useAuth } from '@/lib/auth'

type DeityCard = {
  name: string
  image: string
}

const DEITY_CARDS: DeityCard[] = [
  { name: 'Ganesha', image: '/images/deities/ganesha.png' },
  { name: 'Lakshmi', image: '/images/deities/lakshmi.png' },
  { name: 'Saraswati', image: '/images/deities/saraswati.jpg' },
  { name: 'Shiva', image: '/images/deities/shiva.svg' },
  { name: 'Durga', image: '/images/deities/durga.svg' },
  { name: 'Venkateswara', image: '/images/deities/venkateswara.png' },
  { name: 'Subramanya', image: '/images/deities/subramanya.svg' },
  { name: 'Dattatreya', image: '/images/deities/dattatreya.svg' },
  { name: 'Gorakhnath', image: '/images/deities/gorakhnath.svg' },
  { name: 'Sri Rama', image: '/images/deities/rama.svg' },
  { name: 'Sri Krishna', image: '/images/deities/krishna.svg' },
  { name: 'Hanuman', image: '/images/deities/hanuman.png' },
  { name: 'Vishnu', image: '/images/deities/vishnu.svg' },
  { name: 'Khatu Shyam Ji', image: '/images/deities/khatushyam.svg' },
]

function shuffle<T>(list: T[]): T[] {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = arr[i]
    arr[i] = arr[j]
    arr[j] = temp
  }
  return arr
}

export default function Home() {
  const { user, loading } = useAuth()
  const [cards, setCards] = useState<DeityCard[]>(DEITY_CARDS)

  // Doing a pooja needs an account (the Sankalpam uses your family's names).
  // Logged-out visitors go to login first and come straight back to the pooja list.
  const startHref = loading || user ? '/pooja' : `/login?returnUrl=${encodeURIComponent('/pooja')}`

  useEffect(() => {
    setCards(shuffle(DEITY_CARDS))
  }, [])

  return (
    <div className="page-bg flex flex-col">
      <SiteHeader />

      {/* Hero: one sentence about the site, and one clear button to start */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sacred-800 to-sacred-900 border-b border-gold-700/30">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-72 w-[40rem] max-w-full -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-3xl px-4 py-12 sm:py-16 text-center">
          <p aria-hidden="true" className="text-4xl sm:text-5xl leading-none text-gold-400">
            {'ॐ'}
          </p>
          <h1 className="mt-4 font-cinzel text-3xl sm:text-4xl md:text-5xl font-bold text-gold-400 leading-tight">
            Your Pooja, Step by Step
          </h1>
          <p className="mt-4 text-lg sm:text-xl text-cream-200 leading-relaxed">
            Choose a pooja and follow along at home. We prepare the Sankalpam with your family&apos;s names, and read
            it aloud for you.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <Link
              href={startHref}
              className="gold-btn min-h-[56px] sm:min-h-[56px] px-8 sm:px-10 text-lg shadow-lg shadow-black/30 focus-visible:ring-offset-sacred-900"
            >
              Start a Pooja
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            {!loading && !user && (
              <p className="text-base text-cream-300">
                New here?{' '}
                <Link
                  href={`/register?returnUrl=${encodeURIComponent('/pooja')}`}
                  className="font-medium text-gold-400 underline underline-offset-2 hover:text-gold-300"
                >
                  Create a free account
                </Link>
              </p>
            )}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl w-full px-4 py-10 flex-1">
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cards.map((deity) => (
            <article
              key={deity.name}
              className="sacred-card overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div className="h-56 w-full bg-cream-100 flex items-center justify-center">
                <img
                  src={deity.image}
                  alt={deity.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="p-4 bg-cream-100">
                <p className="font-cinzel text-lg font-bold text-sacred-700">{deity.name}</p>
              </div>
            </article>
          ))}
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
