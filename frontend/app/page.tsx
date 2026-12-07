'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CalendarDays, Flame, Volume2, type LucideIcon } from 'lucide-react'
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

type Feature = {
  title: string
  text: string
  href: string
  icon: LucideIcon
  /** True when the page needs an account. Visitors are sent to login first and come back. */
  needsLogin: boolean
}

// The three main things the site does. Only link to pages that work today.
// (A mantra library is planned; until it exists, "listen" means the Sankalpam audio.)
const FEATURES: Feature[] = [
  {
    title: 'Do a Pooja',
    text: 'Pick a pooja and we guide you through it, step by step.',
    href: '/pooja',
    icon: Flame,
    needsLogin: true,
  },
  {
    title: 'Hear your Sankalpam',
    text: "Get a Sankalpam made with your family's names, read aloud for you.",
    href: '/sankalpam?autoGenerate=1',
    icon: Volume2,
    needsLogin: true,
  },
  {
    title: 'Pooja Calendar',
    text: 'See which poojas and festivals are coming up, and on which date.',
    href: '/pooja-calendar',
    icon: CalendarDays,
    needsLogin: false,
  },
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
        {/* The three main things you can do, as big cards that are easy to tap */}
        <section aria-labelledby="features-heading" className="mx-auto max-w-5xl mb-12 sm:mb-14">
          <h2 id="features-heading" className="font-cinzel text-2xl sm:text-3xl font-bold text-sacred-800 text-center">
            What you can do here
          </h2>
          <div className="gold-divider mx-auto max-w-xs" />
          <ul className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon
              const href = f.needsLogin && !loading && !user ? `/login?returnUrl=${encodeURIComponent(f.href)}` : f.href
              return (
                <li key={f.href}>
                  <Link
                    href={href}
                    className="group sacred-card h-full flex md:flex-col items-start gap-4 p-5 sm:p-6 transition hover:shadow-lg hover:-translate-y-0.5 hover:ring-gold-500/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-600"
                  >
                    <span className="shrink-0 h-14 w-14 rounded-full bg-gold-500/15 ring-1 ring-gold-500/40 text-gold-700 flex items-center justify-center">
                      <Icon className="h-7 w-7" aria-hidden="true" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-cinzel text-xl font-bold text-sacred-800">{f.title}</span>
                      <span className="block mt-1 text-base text-stone-600 leading-relaxed">{f.text}</span>
                      {f.needsLogin && !loading && !user && (
                        <span className="block mt-2 text-sm text-stone-500">Needs a free account</span>
                      )}
                      <span className="mt-3 inline-flex items-center gap-1 font-semibold text-gold-700 group-hover:text-gold-600">
                        Open
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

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
