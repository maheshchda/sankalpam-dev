'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  AudioLines,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  CircleDotDashed,
  Clock,
  Flame,
  Network,
  ScrollText,
  ShieldCheck,
  UserPlus,
  UserRound,
  Users,
} from 'lucide-react'
import { useAuth } from '@/lib/auth'
import api from '@/lib/api'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import FloatingAura from '@/components/art/FloatingAura'
import { Painting } from '@/components/art/Paintings'
import BannerSlider from '@/components/home/BannerSlider'
import { SlideLayout, featureSlides } from '@/components/home/FeatureSlides'
import ChakraSection from '@/components/home/ChakraSection'
import SevaSection from '@/components/home/SevaSection'
import StorySection from '@/components/home/StorySection'
import { isFullyVerified } from '@/lib/verification'

/**
 * The first screen after login: a warm welcome, today's panchang, big buttons for the main
 * things people come to do, their family and their next poojas (owner, 7 Dec 2026:
 * "front page login ke baad acha hona chahiye, badiya interface, welcome screen").
 * Festival dates are left out for now: they come out wrong locally (ux-audit plan, bug B4).
 *
 * Rishi figures, chakras, seva and the Ganga story added on 7 Dec 2026 (owner: a yogi inside the
 * circle in the banner, figures beside our things, "peace, happiness aur khushi";
 * docs/front-page-yoga-seva-plan.md). The figures are decoration: hidden from screen readers,
 * and left out on phones except the banner one.
 * The yoga sadhu and the reading sadhu are now ChatGPT paintings (owner, 7 and 8 Dec 2026), in
 * place of the drawings. The banner shows Hanuman ji with folded hands (owner, 8 Dec 2026), in
 * place of the sage in the chakra.
 */

interface FamilyMember {
  id: number
  name: string
  last_name?: string
  relation: string
  gender: string
  is_deceased?: boolean
}

interface Schedule {
  id: number
  pooja_name?: string
  scheduled_date: string
  venue_place?: string
  venue_city?: string
}

interface TodayPanchang {
  date?: string
  weekday?: string
  tithi?: string
  nakshatra?: string
  yoga?: string
  karana?: string
  durmuhurta?: {
    durmuhurta_windows?: string[]
    rahu_kala_window?: string
    sunrise?: string
    sunset?: string
    /** 'sunrise': worked out from the place's real sunrise; 'approximate': no place known */
    timing_basis?: 'sunrise' | 'approximate'
    place?: string
  }
}

type Load<T> = { state: 'loading' } | { state: 'ready'; data: T } | { state: 'error' }

/** "07:30" -> "7:30 AM". Leaves anything else as it is. */
function to12h(hhmm: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim())
  if (!m) return hhmm
  const h = Number(m[1])
  return `${h % 12 === 0 ? 12 : h % 12}:${m[2]} ${h >= 12 ? 'PM' : 'AM'}`
}

/** "07:30–09:00" -> "7:30 AM – 9:00 AM" */
function windowTo12h(w?: string): string {
  if (!w) return ''
  const parts = w.split(/[–-]/)
  return parts.length === 2 ? `${to12h(parts[0])} – ${to12h(parts[1])}` : w
}

// What the site was made for, first (owner, 15 Dec 2026: "phele vohi dikhyi de")
const TILES = [
  { href: '/pooja', icon: Flame, title: 'Do a Pooja', text: 'Step by step, in your language' },
  { href: '/sankalpam?autoGenerate=1', icon: AudioLines, title: 'Hear your Sankalpam', text: "Read and listen, with today's details" },
  { href: '/pooja-calendar', icon: CalendarDays, title: 'Pooja Calendar', text: 'Poojas for each day' },
  { href: '/schedule-pooja', icon: CalendarPlus, title: 'Schedule a Pooja', text: 'Pick a date, invite family' },
]

// Added later, so everything is in one place (owner: "extra"): after the main things, smaller
const MORE_TILES = [
  { href: '/mantras', icon: ScrollText, title: 'Mantras', text: 'Words, meaning, when to chant' },
  { href: '/mala', icon: CircleDotDashed, title: 'Jap Mala', text: 'Count your jaap, bead by bead' },
  { href: '/family-tree', icon: Network, title: 'Family Tree', text: 'Your family across generations' },
  { href: '/profile', icon: UserRound, title: 'Your profile', text: 'Your details and gotram' },
]

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [family, setFamily] = useState<Load<FamilyMember[]>>({ state: 'loading' })
  const [schedules, setSchedules] = useState<Load<Schedule[]>>({ state: 'loading' })
  const [panchang, setPanchang] = useState<Load<TodayPanchang>>({ state: 'loading' })

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    } else if (!authLoading && user?.is_admin) {
      // Redirect admins to admin portal instead of regular dashboard
      router.push('/admin')
    }
  }, [user, authLoading, router])

  // Each card loads on its own, so the welcome shows at once and one slow call doesn't hold up the rest
  useEffect(() => {
    if (!user || user.is_admin) return
    let alive = true
    api
      .get('/api/family/members')
      .then((r) => alive && setFamily({ state: 'ready', data: Array.isArray(r.data) ? r.data : [] }))
      .catch(() => alive && setFamily({ state: 'error' }))
    api
      .get('/api/schedule')
      .then((r) => alive && setSchedules({ state: 'ready', data: Array.isArray(r.data) ? r.data : [] }))
      .catch(() => alive && setSchedules({ state: 'error' }))
    api
      .get('/api/panchang/today', { params: { timezone_offset: String(-new Date().getTimezoneOffset() / 60) } })
      .then((r) => alive && setPanchang({ state: 'ready', data: r.data || {} }))
      .catch(() => alive && setPanchang({ state: 'error' }))
    return () => {
      alive = false
    }
  }, [user])

  if (authLoading) {
    return (
      <div className="page-bg flex items-center justify-center">
        <p className="font-display text-sacred-700 text-xl">Loading...</p>
      </div>
    )
  }

  if (user?.is_admin) {
    return (
      <div className="page-bg flex items-center justify-center">
        <p className="font-display text-sacred-700 text-xl">Redirecting to admin portal...</p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const firstName = user.first_name || user.username
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const p = panchang.state === 'ready' ? panchang.data : null

  return (
    <div className="page-bg">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Welcome */}
        {/* The banner takes turns: the welcome, then the site's other main things (owner, 15 Dec 2026:
            the site's own work first, "banner me bhi"). The page's heading is for screen readers,
            because a slide that is not showing is not read out. */}
        <section
          aria-labelledby="welcome-title"
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sacred-800 via-sacred-700 to-sacred-600 px-6 pt-6 pb-8 shadow-lg ring-1 ring-gold-500/30 sm:px-10 sm:pt-8 sm:pb-12"
        >
          <h1 id="welcome-title" className="sr-only">
            Welcome back, {firstName}
          </h1>
          {/* Soft gold glow, drawn with CSS only (no deity images in decoration) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 88% 18%, rgba(240,180,41,0.35), transparent 45%), radial-gradient(circle at 10% 110%, rgba(240,180,41,0.18), transparent 40%)',
            }}
          />

          <div className="relative">
            <BannerSlider
              label="What you can do"
              slides={[
                {
                  label: 'Welcome',
                  content: (
                    <SlideLayout
                      visual={
                        // Hanuman ji with folded hands (owner, 8 Dec 2026: "front banner me"; it was the sage
                        // in the chakra). The picture ends at his arms, so the negative bottom margin takes
                        // it down to the banner's edge: below the buttons on phones, beside the words on
                        // wide screens.
                        <Painting
                          name="hanumanPrayer"
                          eager
                          className="mt-auto -mb-8 h-64 w-64 shrink-0 sm:-mb-12 sm:h-72 sm:w-72 lg:mt-0 lg:h-[20rem] lg:w-[20rem] lg:self-end"
                        />
                      }
                    >
                      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-300/90">Welcome back</p>
                      <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-cream-100 sm:text-5xl">
                        Namaste, <span className="text-gold-400">{firstName}</span>
                      </h2>
                      <p className="mt-3 text-lg text-cream-200">{today}</p>
                      {p?.tithi && (
                        <p className="mt-1 text-cream-300">
                          {p.tithi}
                          {p.nakshatra ? ` · ${p.nakshatra} nakshatra` : ''}
                        </p>
                      )}

                      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
                        <Link href="/pooja" className="gold-btn text-lg sm:whitespace-nowrap">
                          <Flame className="h-5 w-5" aria-hidden="true" /> Start a Pooja
                        </Link>
                        <Link
                          href="/sankalpam?autoGenerate=1"
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border-2 border-gold-400/70 sm:whitespace-nowrap px-5 py-2.5 text-lg font-semibold text-cream-100 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:min-h-[48px] sm:px-6 sm:py-3"
                        >
                          <AudioLines className="h-5 w-5" aria-hidden="true" /> Hear your Sankalpam
                        </Link>
                      </div>
                    </SlideLayout>
                  ),
                },
                ...featureSlides(false),
              ]}
            />
          </div>
        </section>

        {/* Until the email and phone are verified, a pooja cannot be started: say so up front */}
        {!isFullyVerified(user) && (
          <section
            aria-labelledby="verify-banner-title"
            className="mt-6 rounded-xl border-2 border-gold-500 bg-cream-100 p-5 sm:p-6 shadow-sm"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="verify-banner-title" className="flex items-center gap-2 text-xl font-bold text-sacred-800">
                  <ShieldCheck className="h-6 w-6 shrink-0 text-gold-700" aria-hidden="true" />
                  One last step: verify your email and phone
                </h2>
                <p className="mt-1 text-stone-700">You need this before you can start a pooja. It takes about a minute.</p>
                <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <VerifyItem label="Email" done={user.email_verified} />
                  <VerifyItem label="Phone" done={user.phone_verified} />
                </ul>
              </div>
              <Link href="/verify" className="gold-btn w-full sm:w-auto shrink-0 text-lg">
                Verify now
              </Link>
            </div>
          </section>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Big buttons for the main things */}
          <section aria-labelledby="actions-title" className="lg:col-span-2">
            <h2 id="actions-title" className="font-display text-2xl font-semibold text-sacred-800">
              What would you like to do?
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {TILES.map(({ href, icon: Icon, title, text }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex min-h-[132px] flex-col rounded-xl border border-cream-300 bg-white p-4 shadow-sm ring-1 ring-gold-500/20 transition duration-200 hover:border-gold-500/60 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-600 sm:p-5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream-200 text-gold-700 transition-colors group-hover:bg-gold-500 group-hover:text-sacred-900">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="mt-3 font-semibold leading-snug text-sacred-800">{title}</span>
                  <span className="mt-1 text-sm leading-snug text-stone-600">{text}</span>
                </Link>
              ))}
            </div>

            <h3 className="mt-6 font-display text-lg font-semibold text-sacred-800">Also here, for every day</h3>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
              {MORE_TILES.map(({ href, icon: Icon, title, text }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center gap-3 rounded-xl border border-cream-300 bg-white/70 px-4 py-3 shadow-sm transition duration-200 hover:border-gold-500/60 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-600"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream-200 text-gold-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug text-sacred-800">{title}</span>
                    <span className="block text-sm leading-snug text-stone-600">{text}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Beside our things, only a figure: no card, no background. A sadhu in the tree pose, as tall
              as the buttons beside him (owner, 7 Dec 2026: "thoda sa bada… poore mein cover ho jaye").
              Placed absolutely, so the picture follows the height of the buttons and never sets it. */}
          <div aria-hidden="true" className="relative hidden lg:block">
            {/* No glow behind this one: he is tall and narrow, so it showed as a pale box (owner,
                8 Dec 2026: "yoga wale pe achha nahi lag raha, baaki theek hai") */}
            <Painting
              name="sadhuVrikshasana"
              className="absolute inset-0 h-full w-full object-contain object-bottom"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* The same sadhu reading a granth, as tall as the panchang card beside him (placed
              absolutely, like the tree-pose sadhu, so he never makes the row taller). */}
          <div aria-hidden="true" className="relative hidden lg:block">
            <FloatingAura className="absolute inset-0" glowAt="50% 58%" />
            <Painting
              name="sadhuReading"
              className="absolute inset-0 h-full w-full object-contain object-bottom"
            />
          </div>

          {/* Today's panchang */}
          <section aria-labelledby="panchang-title" className="sacred-card self-center p-5 sm:p-6 lg:col-span-2">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="panchang-title" className="font-display text-xl font-semibold text-sacred-800">
                Today&apos;s panchang
              </h2>
              {p?.weekday && <span className="text-sm text-stone-500">{p.weekday}</span>}
            </div>

            {panchang.state === 'loading' && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-16 motion-safe:animate-pulse rounded-lg bg-cream-200" />
                ))}
              </div>
            )}
            {panchang.state === 'error' && (
              <p className="mt-4 text-stone-600">Today&apos;s panchang could not load right now. Please try again later.</p>
            )}
            {p && (
              <>
                <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    ['Tithi', p.tithi],
                    ['Nakshatra', p.nakshatra],
                    ['Yoga', p.yoga],
                    ['Karana', p.karana],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-cream-100 px-3 py-2.5">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</dt>
                      <dd className="mt-0.5 font-semibold leading-snug text-sacred-800">{value || '—'}</dd>
                    </div>
                  ))}
                </dl>
                <dl className="mt-4 space-y-2 border-t border-cream-300 pt-4 text-sm">
                  {p.durmuhurta?.rahu_kala_window && (
                    <div className="flex items-start justify-between gap-3">
                      <dt className="flex items-center gap-2 text-stone-600">
                        <Clock className="h-4 w-4 text-gold-700" aria-hidden="true" /> Rahu kaal
                      </dt>
                      <dd className="text-right font-medium text-sacred-800">{windowTo12h(p.durmuhurta.rahu_kala_window)}</dd>
                    </div>
                  )}
                  {!!p.durmuhurta?.durmuhurta_windows?.length && (
                    <div className="flex items-start justify-between gap-3">
                      <dt className="flex items-center gap-2 text-stone-600">
                        <Clock className="h-4 w-4 text-gold-700" aria-hidden="true" /> Durmuhurta
                      </dt>
                      <dd className="text-right font-medium text-sacred-800">
                        {p.durmuhurta.durmuhurta_windows.map(windowTo12h).join(', ')}
                      </dd>
                    </div>
                  )}
                </dl>
                {p.durmuhurta?.timing_basis === 'sunrise' && p.durmuhurta.sunrise && p.durmuhurta.sunset && (
                  <p className="mt-3 text-sm text-stone-600">
                    For {p.durmuhurta.place || 'your place'}: sunrise {to12h(p.durmuhurta.sunrise)}, sunset{' '}
                    {to12h(p.durmuhurta.sunset)}.
                  </p>
                )}
                {p.durmuhurta?.timing_basis === 'approximate' && (
                  <p className="mt-3 text-sm text-stone-600">
                    These times are approximate.{' '}
                    <Link href="/profile?edit=1" className="gold-link">
                      Add your city
                    </Link>{' '}
                    to see them for your own sunrise.
                  </p>
                )}
                <p className="mt-4 text-xs text-stone-500">This is guidance, not a guarantee.</p>
              </>
            )}
          </section>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <FamilyCard family={family} />
          <ScheduleCard schedules={schedules} />
        </div>

        <ChakraSection />
        <SevaSection />
        <StorySection />
      </main>

      <SiteFooter />
    </div>
  )
}

function FamilyCard({ family }: { family: Load<FamilyMember[]> }) {
  const members = family.state === 'ready' ? family.data : []
  // Living family first, then those who have passed away (marked स्व.)
  const shown = [...members].sort((a, b) => Number(!!a.is_deceased) - Number(!!b.is_deceased)).slice(0, 6)
  return (
    <section aria-labelledby="family-title" className="sacred-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream-200 text-gold-700">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="family-title" className="font-display text-xl font-semibold text-sacred-800">
              Your family
            </h2>
            {family.state === 'ready' && (
              <p className="text-sm text-stone-600">
                {members.length === 0
                  ? 'No one added yet'
                  : `${members.length} ${members.length === 1 ? 'person' : 'people'} added`}
              </p>
            )}
          </div>
        </div>
      </div>

      {family.state === 'loading' && <div className="mt-4 h-24 motion-safe:animate-pulse rounded-lg bg-cream-200" aria-hidden="true" />}
      {family.state === 'error' && <p className="mt-4 text-stone-600">Your family list could not load right now.</p>}
      {family.state === 'ready' && members.length === 0 && (
        <p className="mt-4 text-stone-700">Add your family members once, then choose them for any pooja.</p>
      )}
      {shown.length > 0 && (
        <ul className="mt-4 divide-y divide-cream-300">
          {shown.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="min-w-0 truncate font-medium text-sacred-800">
                {m.is_deceased && <span className="mr-1 text-stone-500">स्व.</span>}
                {[m.name, m.last_name].filter(Boolean).join(' ')}
              </span>
              <span className="shrink-0 text-sm text-stone-500">{m.relation}</span>
            </li>
          ))}
        </ul>
      )}
      {members.length > shown.length && (
        <p className="mt-2 text-sm text-stone-500">and {members.length - shown.length} more</p>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        {members.length > 0 && (
          <Link href="/family-tree" className="gold-btn">
            <Network className="h-5 w-5" aria-hidden="true" /> See family tree
          </Link>
        )}
        <Link href="/family" className={members.length > 0 ? 'outline-btn' : 'gold-btn'}>
          <UserPlus className="h-5 w-5" aria-hidden="true" /> Add a member
        </Link>
      </div>
    </section>
  )
}

function ScheduleCard({ schedules }: { schedules: Load<Schedule[]> }) {
  const now = Date.now()
  const upcoming =
    schedules.state === 'ready'
      ? schedules.data
          .filter((s) => {
            const t = new Date(s.scheduled_date).getTime()
            return !Number.isNaN(t) && t >= now - 12 * 60 * 60 * 1000
          })
          .sort((a, b) => new Date(a.scheduled_date).getTime() - new Date(b.scheduled_date).getTime())
          .slice(0, 3)
      : []

  return (
    <section aria-labelledby="schedule-title" className="sacred-card p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream-200 text-gold-700">
          <CalendarDays className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2 id="schedule-title" className="font-display text-xl font-semibold text-sacred-800">
          Your scheduled poojas
        </h2>
      </div>

      {schedules.state === 'loading' && <div className="mt-4 h-24 motion-safe:animate-pulse rounded-lg bg-cream-200" aria-hidden="true" />}
      {schedules.state === 'error' && <p className="mt-4 text-stone-600">Your scheduled poojas could not load right now.</p>}
      {schedules.state === 'ready' && upcoming.length === 0 && (
        <div className="mt-4 rounded-lg border border-dashed border-gold-500/50 bg-cream-100 px-4 py-6 text-center">
          <p className="text-stone-700">No poojas coming up.</p>
          <p className="mt-1 text-sm text-stone-600">Pick a date and invite your family and friends.</p>
        </div>
      )}
      {upcoming.length > 0 && (
        <ul className="mt-4 space-y-3">
          {upcoming.map((s) => {
            const d = new Date(s.scheduled_date)
            return (
              <li key={s.id}>
                <Link
                  href="/schedule-pooja"
                  className="flex items-center gap-4 rounded-lg border border-cream-300 px-3 py-3 transition-colors hover:border-gold-500/60 hover:bg-cream-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-600"
                >
                  <span className="flex w-14 shrink-0 flex-col items-center rounded-lg bg-sacred-700 py-1.5 text-cream-100">
                    <span className="text-xs uppercase tracking-wide text-gold-300">
                      {d.toLocaleDateString('en-IN', { month: 'short' })}
                    </span>
                    <span className="text-xl font-bold leading-none">{d.getDate()}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-sacred-800">{s.pooja_name || 'Pooja'}</span>
                    <span className="block truncate text-sm text-stone-600">
                      {d.toLocaleDateString('en-IN', { weekday: 'long' })},{' '}
                      {d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
                      {s.venue_city ? ` · ${s.venue_city}` : ''}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-stone-400" aria-hidden="true" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      <Link href="/schedule-pooja" className={`mt-5 w-full sm:w-auto ${upcoming.length > 0 ? 'outline-btn' : 'gold-btn'}`}>
        <CalendarPlus className="h-5 w-5" aria-hidden="true" /> Schedule a pooja
      </Link>
    </section>
  )
}

function VerifyItem({ label, done }: { label: string; done: boolean }) {
  return (
    <li className={`flex items-center gap-1 font-semibold ${done ? 'text-green-800' : 'text-sacred-800'}`}>
      {done ? (
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
      ) : (
        <span aria-hidden="true" className="inline-block h-3 w-3 rounded-full border-2 border-sacred-700" />
      )}
      {label}: {done ? 'done' : 'not done yet'}
    </li>
  )
}
