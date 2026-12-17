/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, Flame, Globe2, HeartHandshake, Plane, Sprout, UserRound } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'

/**
 * About Us: who started Pooja Sankalpam, and why (owner, 8 Dec 2026: "kisne start ki Sankalpam").
 *
 * Only the facts the owner gave: the founder is the CEO of pushmycart.com; he moved from India to the
 * United States and stayed connected to India; he built Sankalpam so that anyone, anywhere in the world,
 * can do pooja and stay close to India's culture, and so that many people can do good work through it.
 * No dates, places, numbers or quotes beyond these: nothing is made up about a real person.
 */

export const metadata: Metadata = {
  title: 'About Us · Pooja Sankalpam',
  description:
    "Who started Pooja Sankalpam, and why: so that anyone, anywhere in the world, can do a pooja and stay close to India's culture.",
}

/** The founder's name, as he wants it shown. Empty until the owner gives it: the page reads well without it. */
const FOUNDER_NAME = ''

/* His portrait is off the page for now (owner, 17 Dec 2026: "SIR USKO CHANGE KRRNE KO BOL RAHE THE TOH ABHI PHOTO
 * ME PROFILE KA ICON YA KUCH LGA DE BAAD ME LGADUNGA"): a plain profile icon stands in its place until the owner
 * brings a new photo. The old portrait is still in public/images/about/about-founder-portrait-v2.webp (799x800);
 * to show a photo again, put an <img> back in the <figure> below. */

const PUSHMYCART = 'https://pushmycart.com'

const JOURNEY = [
  { icon: Sprout, title: 'India', text: 'Where his roots are' },
  { icon: Plane, title: 'United States', text: 'Where he moved, and stayed connected to India' },
  { icon: Globe2, title: 'The whole world', text: 'Where Sankalpam brings pooja, to anyone, anywhere' },
]

const PURPOSE = [
  {
    icon: Flame,
    title: 'Pooja, wherever you are',
    text: "Choose a pooja and follow it step by step at home, in any country. We prepare the Sankalpam with your family's names, and read it aloud for you.",
    link: { href: '/pooja-calendar', label: 'See the Pooja Calendar' },
  },
  {
    icon: BookOpen,
    title: "Close to India's culture",
    text: "Mantras with their meaning, a Jap Mala, today's panchang and your family tree, so the traditions pass on to the next generation.",
    link: { href: '/mantras', label: 'Explore the Mantras' },
  },
  {
    icon: HeartHandshake,
    title: 'Doing good, together',
    text: 'Sankalpam is also a place where many people can join hands for seva, and do good work together.',
    soon: true,
    link: { href: '/#seva', label: 'About our seva' },
  },
]

export default function AboutUsPage() {
  const name = FOUNDER_NAME.trim()

  return (
    <div className="page-bg flex flex-col">
      <SiteHeader />

      {/* Top: who started Sankalpam, in one line. His portrait is not up here (owner, 8 Dec 2026: "banner pe
          nhi"): it stands on the cream page beside his story. */}
      <section className="relative overflow-hidden border-b border-gold-700/30 bg-gradient-to-b from-sacred-800 to-sacred-900">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-72 w-[40rem] max-w-full -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-3xl px-4 py-12 text-center sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-400/90">About Us</p>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-gold-400 text-balance sm:text-4xl md:text-5xl">
            Pooja for everyone, everywhere
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-cream-200 sm:text-xl">
            Pooja Sankalpam was started by {name ? `${name}, the CEO of pushmycart.com,` : 'the CEO of pushmycart.com,'}{' '}
            so that anyone, anywhere in the world, can do a pooja at home and stay close to India&apos;s culture.
          </p>
        </div>
      </section>

      <main className="flex-1">
        {/* His portrait with no background, straight on the page like the paintings on the home page and the
            dashboard, his name on a small plaque over the bottom of it; his story beside it */}
        <section aria-labelledby="story-h" className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
            <figure className="mx-auto w-full max-w-sm sm:max-w-md lg:max-w-none">
              {/* A profile icon in place of his photo, until the owner brings a new one */}
              <div
                role="img"
                aria-label={name ? `${name}, founder of Pooja Sankalpam` : 'The founder of Pooja Sankalpam'}
                className="mx-auto flex aspect-square w-4/5 items-center justify-center rounded-full border-4 border-gold-500/60 bg-gradient-to-b from-cream-100 to-cream-300 shadow-md"
              >
                <UserRound aria-hidden="true" strokeWidth={1.25} className="h-3/5 w-3/5 text-sacred-600/70" />
              </div>
              <figcaption className="relative mx-auto -mt-8 w-max max-w-full rounded-xl border border-cream-300 bg-white px-6 py-3 text-center shadow-lg ring-1 ring-gold-500/40 sm:-mt-10">
                <span className="block font-display text-xl font-bold leading-snug text-sacred-800">
                  {name || 'Founder of Pooja Sankalpam'}
                </span>
                {name && <span className="block text-sm text-stone-600">Founder, Pooja Sankalpam</span>}
                <span className="block text-sm text-stone-600">
                  CEO,{' '}
                  <a href={PUSHMYCART} target="_blank" rel="noopener noreferrer" className="gold-link">
                    pushmycart.com
                  </a>
                </span>
              </figcaption>
            </figure>

            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-700">Our story</p>
              <h2 id="story-h" className="mt-2 font-display text-3xl font-bold text-sacred-800 sm:text-4xl">
                How Sankalpam began
              </h2>
              <div className="mt-5 max-w-2xl space-y-4 text-lg leading-relaxed text-stone-700">
                <p>
                  {name || 'Our founder'} moved from India to the United States. Today he is the CEO of{' '}
                  <a href={PUSHMYCART} target="_blank" rel="noopener noreferrer" className="gold-link">
                    pushmycart.com
                  </a>
                  .
                </p>
                <p>Far from India, he stayed connected to it: to its people, and to its culture.</p>
                <p>
                  Many families today live far from India. They want to keep its traditions alive, but there is not
                  always a pandit nearby, or someone to explain each step of a pooja.
                </p>
                <p>
                  So he decided to build one platform where anyone, anywhere in the world, can do a pooja, step by
                  step, and stay close to India&apos;s culture. And a place where many people can come together and do
                  good work.
                </p>
                <p className="font-display text-xl font-semibold text-sacred-800 sm:text-2xl">
                  That platform is Pooja Sankalpam.
                </p>
              </div>
            </div>
          </div>

          {/* His journey, India > United States > the whole world: a column on phones, a row from 640px */}
          <section aria-labelledby="journey-h" className="sacred-card mt-12 p-6 sm:mt-16 sm:p-8">
            <h3 id="journey-h" className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-gold-700 sm:mb-8 sm:text-center">
              His journey
            </h3>
            {/* the dashed path: on phones from each stop down to the next (not past the last); in a row, one
                line behind the three circles */}
            <ol className="relative space-y-8 sm:grid sm:grid-cols-3 sm:gap-6 sm:space-y-0 sm:before:absolute sm:before:inset-x-[16.67%] sm:before:top-[1.375rem] sm:before:border-t-2 sm:before:border-dashed sm:before:border-gold-500/60 sm:before:content-['']">
              {JOURNEY.map(({ icon: Icon, title, text }) => (
                <li
                  key={title}
                  className="relative flex items-start gap-4 before:absolute before:-bottom-8 before:left-[1.375rem] before:top-11 before:border-l-2 before:border-dashed before:border-gold-500/60 before:content-[''] last:before:hidden sm:flex-col sm:items-center sm:gap-3 sm:text-center sm:before:hidden"
                >
                  <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sacred-800 text-gold-400 ring-4 ring-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="pt-1 sm:pt-0">
                    <span className="block font-display text-xl font-semibold text-sacred-800">{title}</span>
                    <span className="mt-0.5 block text-stone-600">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </section>

        {/* What it is for: the three things the founder wanted, each with a way in */}
        <section aria-labelledby="purpose-h" className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
          <h2 id="purpose-h" className="text-balance text-center font-display text-3xl font-bold text-sacred-800 sm:text-4xl">
            What Sankalpam is here for
          </h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {PURPOSE.map(({ icon: Icon, title, text, soon, link }) => (
              <li key={title} className="sacred-card flex flex-col p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-cream-200 text-gold-700 ring-1 ring-gold-500/30">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-sacred-800">{title}</h3>
                <p className="mt-2 leading-relaxed text-stone-700">{text}</p>
                {soon && (
                  <p className="mt-3">
                    <span className="inline-block rounded-full bg-cream-200 px-3 py-1 text-sm font-medium text-sacred-700 ring-1 ring-gold-500/40">
                      Starting soon
                    </span>
                  </p>
                )}
                <Link href={link.href} className="gold-link mt-auto inline-flex min-h-[44px] items-center gap-1 pt-3">
                  {link.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* The thought behind it all */}
        <section aria-label="The thought behind Sankalpam" className="mt-16 border-y border-gold-700/30 bg-gradient-to-b from-sacred-800 to-sacred-900 sm:mt-20">
          <figure className="mx-auto max-w-3xl px-4 py-12 text-center sm:py-16">
            <blockquote>
              <p lang="sa" className="font-display text-3xl font-bold text-gold-400 sm:text-4xl md:text-5xl">
                वसुधैव कुटुम्बकम्
              </p>
              <p lang="sa-Latn" className="mt-2 text-lg italic text-cream-300">
                Vasudhaiva Kutumbakam
              </p>
              <div className="gold-divider mx-auto my-5 max-w-[8rem]" />
              <p className="font-display text-2xl text-cream-100 sm:text-3xl">The whole world is one family.</p>
            </blockquote>
            <figcaption className="mt-4 text-cream-300">From the Maha Upanishad. The thought behind Sankalpam.</figcaption>
          </figure>
        </section>

        <section aria-labelledby="begin-h" className="mx-auto max-w-3xl px-4 py-16 text-center sm:py-20">
          <h2 id="begin-h" className="text-balance font-display text-3xl font-bold text-sacred-800 sm:text-4xl">
            Begin with a pooja today
          </h2>
          <p className="mt-3 text-lg text-stone-700">Sankalpam is free for everyone, wherever you live.</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/pooja-calendar" className="gold-btn min-h-[52px] px-8 text-lg">
              Choose a Pooja
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link href="/" className="outline-btn min-h-[52px] px-8">
              Back to Home
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
