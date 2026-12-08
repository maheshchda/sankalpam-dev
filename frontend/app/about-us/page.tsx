import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, Flame, Globe2, HeartHandshake, Plane, Sprout } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import FloatingAura from '@/components/art/FloatingAura'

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

/** His vector portrait (ChatGPT prompt 18), ending at the waist. Until it is made, a drawing of the same idea
 *  (a diya in front of a golden globe) stands in. */
const PORTRAIT: { src: string; width: number; height: number } | null = null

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

/** Stand-in for the portrait: a diya in front of a golden globe, the idea of the page in one picture. */
function DiyaGlobe() {
  return (
    <svg viewBox="0 0 400 400" className="block h-auto w-full" aria-hidden="true">
      <defs>
        <radialGradient id="about-disc" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#fff6d6" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#f0b429" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#d4a017" stopOpacity="0.12" />
        </radialGradient>
        <radialGradient id="about-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6d6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#f0b429" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="about-flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffbe8" />
          <stop offset="45%" stopColor="#ffd700" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="about-brass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0b429" />
          <stop offset="100%" stopColor="#a06808" />
        </linearGradient>
      </defs>

      {/* The globe: a soft golden disc with thin lines of latitude and longitude */}
      <circle cx="200" cy="200" r="176" fill="url(#about-disc)" stroke="#d4a017" strokeOpacity="0.7" strokeWidth="2" />
      <g fill="none" stroke="#d4a017" strokeOpacity="0.45" strokeWidth="1.5">
        <ellipse cx="200" cy="200" rx="58" ry="176" />
        <ellipse cx="200" cy="200" rx="120" ry="176" />
        <line x1="200" y1="24" x2="200" y2="376" />
        <ellipse cx="200" cy="200" rx="176" ry="34" />
        <path d="M58 96 Q200 128 342 96" />
        <path d="M58 304 Q200 272 342 304" />
      </g>

      {/* Lotus petals along the bottom of the globe */}
      <g fill="#f59e0b" fillOpacity="0.85" stroke="#a06808" strokeOpacity="0.5" strokeWidth="1">
        <path d="M200 372 C186 350 186 330 200 312 C214 330 214 350 200 372 Z" />
        <path d="M200 372 C176 360 162 342 160 320 C182 326 196 344 200 372 Z" />
        <path d="M200 372 C224 360 238 342 240 320 C218 326 204 344 200 372 Z" />
        <path d="M200 372 C168 370 146 358 132 338 C158 336 184 350 200 372 Z" />
        <path d="M200 372 C232 370 254 358 268 338 C242 336 216 350 200 372 Z" />
      </g>

      {/* The diya and its flame */}
      <circle cx="200" cy="236" r="70" fill="url(#about-glow)" />
      <path d="M200 176 C216 206 224 230 200 256 C176 230 184 206 200 176 Z" fill="url(#about-flame)" />
      <path d="M200 210 C207 224 209 236 200 248 C191 236 193 224 200 210 Z" fill="#fffbe8" />
      <path d="M128 268 C140 314 260 314 272 268 Z" fill="url(#about-brass)" />
      <ellipse cx="200" cy="268" rx="72" ry="11" fill="#f0b429" />
      <ellipse cx="200" cy="266" rx="58" ry="6" fill="#a06808" fillOpacity="0.55" />
    </svg>
  )
}

export default function AboutUsPage() {
  const name = FOUNDER_NAME.trim()

  return (
    <div className="page-bg flex flex-col">
      <SiteHeader />

      {/* Top: who started Sankalpam, and his portrait standing on the bottom edge (like the home banner),
          with his name on a small plaque that sits across that edge */}
      <section className="relative border-b border-gold-700/30 bg-gradient-to-b from-sacred-800 to-sacred-900">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-72 w-[40rem] max-w-full -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl" />
        </div>
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 pt-10 sm:pt-14 lg:flex-row lg:justify-between lg:gap-12 lg:pt-12">
          <div className="max-w-2xl text-center lg:self-center lg:pb-16 lg:text-left">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-400/90">About Us</p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-gold-400 text-balance sm:text-4xl md:text-5xl">
              Pooja for everyone, everywhere
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-cream-200 sm:text-xl">
              Pooja Sankalpam was started by {name ? `${name}, the CEO of pushmycart.com,` : 'the CEO of pushmycart.com,'}{' '}
              so that anyone, anywhere in the world, can do a pooja at home and stay close to India&apos;s culture.
            </p>
          </div>

          <figure className="relative w-64 shrink-0 sm:w-72 lg:w-[22rem] lg:self-end">
            <FloatingAura className="absolute -inset-6" glowAt="50% 55%" />
            {PORTRAIT ? (
              <img
                src={PORTRAIT.src}
                width={PORTRAIT.width}
                height={PORTRAIT.height}
                alt={name ? `${name}, founder of Pooja Sankalpam` : 'The founder of Pooja Sankalpam'}
                className="relative block h-auto w-full select-none"
                draggable={false}
              />
            ) : (
              <div className="relative pb-12">
                <DiyaGlobe />
              </div>
            )}
            <figcaption className="absolute bottom-0 left-1/2 z-10 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 translate-y-1/2 rounded-xl border border-cream-300 bg-white px-6 py-3 text-center shadow-lg ring-1 ring-gold-500/40">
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
        </div>
      </section>

      <main className="flex-1">
        {/* His story, in plain words, beside the journey India > United States > the whole world */}
        <section aria-labelledby="story-h" className="mx-auto max-w-6xl px-4 pt-24 sm:px-6 sm:pt-28">
          <div className="grid items-start gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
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

            <aside aria-label="His journey" className="sacred-card p-6 sm:p-8">
              <ol className="space-y-8">
                {JOURNEY.map(({ icon: Icon, title, text }) => (
                  // a dashed path runs from each stop down to the next one (not past the last)
                  <li
                    key={title}
                    className="relative flex items-start gap-4 before:absolute before:-bottom-8 before:left-[1.375rem] before:top-11 before:border-l-2 before:border-dashed before:border-gold-500/60 before:content-[''] last:before:hidden"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sacred-800 text-gold-400 ring-4 ring-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="pt-1">
                      <span className="block font-display text-xl font-semibold text-sacred-800">{title}</span>
                      <span className="mt-0.5 block text-stone-600">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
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
