'use client'

/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { ArrowRight, CalendarDays, Flame, Volume2, type LucideIcon } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import { Painting } from '@/components/art/Paintings'
import ChakraSection from '@/components/home/ChakraSection'
import SevaSection from '@/components/home/SevaSection'
import StorySection from '@/components/home/StorySection'
import { useAuth } from '@/lib/auth'

type DeityCard = {
  name: string
  /** A real picture of the deity. Left out where we only have a placeholder drawing. */
  image?: string
}

// Same order every time, with Ganesha first, as is the custom.
// Deities without a real picture yet show a plain Om tile. The old placeholder drawings
// (coloured circles with a "P" and the name written inside) are still in /images/deities/*.svg;
// put a picture back here when the owner sends the matching set of deity graphics.
const DEITY_CARDS: DeityCard[] = [
  { name: 'Ganesha', image: '/images/deities/ganesha.png' },
  { name: 'Lakshmi', image: '/images/deities/lakshmi.png' },
  { name: 'Saraswati', image: '/images/deities/saraswati.jpg' },
  { name: 'Shiva' },
  { name: 'Durga' },
  { name: 'Venkateswara', image: '/images/deities/venkateswara.png' },
  { name: 'Subramanya' },
  { name: 'Dattatreya' },
  { name: 'Gorakhnath' },
  { name: 'Sri Rama' },
  { name: 'Sri Krishna' },
  { name: 'Hanuman', image: '/images/deities/hanuman.png' },
  { name: 'Vishnu' },
  { name: 'Khatu Shyam Ji' },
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

export default function Home() {
  const { user, loading } = useAuth()

  // Doing a pooja needs an account (the Sankalpam uses your family's names).
  // Logged-out visitors go to login first and come straight back to the pooja list.
  const startHref = loading || user ? '/pooja' : `/login?returnUrl=${encodeURIComponent('/pooja')}`

  return (
    <div className="page-bg flex flex-col">
      <SiteHeader />

      {/* Hero: one sentence about the site, one clear button to start, and Hanuman ji with folded hands
          (owner, 8 Dec 2026: "front banner me"; it was the sage in the chakra, 7 Dec). The picture ends
          at his arms, so it stands on the bottom edge of the hero: below the words on phones, beside
          them on wide screens. */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sacred-800 to-sacred-900 border-b border-gold-700/30">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-72 w-[40rem] max-w-full -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl"
        />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-10 sm:py-14 lg:flex-row lg:justify-between lg:gap-10 lg:py-6">
          <Painting
            name="hanumanPrayer"
            eager
            className="order-last -mb-10 mt-2 h-56 w-56 sm:-mb-14 sm:h-64 sm:w-64 lg:-mb-6 lg:mt-4 lg:h-[24rem] lg:w-[24rem] lg:shrink-0 lg:self-end"
          />
          <div className="max-w-2xl text-center lg:text-left">
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-gold-400 leading-tight text-balance">
              Your Pooja, Step by Step
            </h1>
            <p className="mt-4 text-lg sm:text-xl text-cream-200 leading-relaxed">
              Choose a pooja and follow along at home. We prepare the Sankalpam with your family&apos;s names, and read
              it aloud for you.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 lg:items-start">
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
        </div>
      </section>

      <main className="mx-auto max-w-7xl w-full px-4 py-10 flex-1">
        {/* The three main things you can do, as big cards that are easy to tap */}
        <section aria-labelledby="features-heading" className="mx-auto max-w-5xl mb-12 sm:mb-14">
          <h2 id="features-heading" className="font-display text-2xl sm:text-3xl font-bold text-sacred-800 text-center">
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
                      <span className="block font-display text-xl font-bold text-sacred-800">{f.title}</span>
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

        <ChakraSection />
        <SevaSection />
        <StorySection />

        {/* Deities: small, even tiles. Not links, so no hover effect that suggests a tap. */}
        <section aria-labelledby="deities-heading" className="mt-16 sm:mt-20">
          <h2 id="deities-heading" className="font-display text-2xl sm:text-3xl font-bold text-sacred-800 text-center">
            Deities
          </h2>
          <div className="gold-divider mx-auto max-w-xs" />
          <ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-3 sm:gap-4">
            {DEITY_CARDS.map((deity) => (
              <li key={deity.name} className="sacred-card overflow-hidden">
                <div className="aspect-square w-full bg-cream-50 flex items-center justify-center">
                  {deity.image ? (
                    <img
                      src={deity.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="h-2/3 w-2/3 rounded-full bg-gradient-to-br from-gold-300/30 to-gold-600/25 ring-1 ring-gold-500/40 flex items-center justify-center text-5xl text-gold-700"
                    >
                      {'ॐ'}
                    </span>
                  )}
                </div>
                <p className="px-2 py-2.5 text-center font-display text-base font-bold text-sacred-700 border-t border-cream-300">
                  {deity.name}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
