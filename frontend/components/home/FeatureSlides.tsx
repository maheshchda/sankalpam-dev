'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight, AudioLines, CalendarDays, CalendarPlus } from 'lucide-react'
import type { BannerSlide } from './BannerSlider'
import { CalendarPreview, InvitePreview, SankalpPreview } from '@/components/art/FeaturePreviews'

/** Where a link goes: pages that need an account send visitors to login first, then straight back */
export function withLogin(href: string, signedOut: boolean): string {
  return signedOut ? `/login?returnUrl=${encodeURIComponent(href)}` : href
}

export const SLIDE_HEADING =
  'font-display text-3xl sm:text-4xl md:text-5xl font-bold text-gold-400 leading-tight text-balance'
export const SLIDE_TEXT = 'mt-4 text-lg sm:text-xl text-cream-200 leading-relaxed'
export const SLIDE_ACTIONS = 'mt-8 flex flex-col items-center gap-3 lg:items-start'

/**
 * One banner slide: the words, then the picture. On phones the picture sits below the words, at
 * the bottom of the banner; on wide screens beside them.
 */
export function SlideLayout({ children, visual }: { children: ReactNode; visual: ReactNode }) {
  return (
    <div className="flex h-full flex-col items-center gap-6 pt-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:pt-4">
      <div className="max-w-2xl text-center lg:text-left">{children}</div>
      {visual}
    </div>
  )
}

function SlideButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="gold-btn min-h-[56px] sm:min-h-[56px] px-8 sm:px-10 text-lg shadow-lg shadow-black/30 focus-visible:ring-offset-sacred-900"
    >
      {children}
      <ArrowRight className="h-5 w-5" aria-hidden="true" />
    </Link>
  )
}

// On phones at the bottom of the banner, like the Hanuman ji picture on the first slide
const PREVIEW_PLACE = 'mt-auto shrink-0 lg:my-6'

/**
 * The slides after the first one, the same on the home page and the welcome screen: the main
 * things the site was made for, besides the pooja itself (owner, 15 Dec 2026: "phele vohi dikhyi de").
 */
export function featureSlides(signedOut: boolean): BannerSlide[] {
  return [
    {
      label: 'Sankalpam',
      content: (
        <SlideLayout visual={<SankalpPreview className={PREVIEW_PLACE} />}>
          <h2 className={SLIDE_HEADING}>Your Own Sankalpam</h2>
          <p className={SLIDE_TEXT}>
            Made with your name, gotra and family, and today&apos;s panchang for your place. Read it, or listen to it
            read aloud, line by line.
          </p>
          <p className="mt-2 text-base text-cream-300">In Hindi, Telugu, Sanskrit and other languages.</p>
          <div className={SLIDE_ACTIONS}>
            <SlideButton href={withLogin('/sankalpam?autoGenerate=1', signedOut)}>
              <AudioLines className="h-5 w-5" aria-hidden="true" />
              Hear your Sankalpam
            </SlideButton>
          </div>
        </SlideLayout>
      ),
    },
    {
      label: 'Calendar',
      content: (
        <SlideLayout visual={<CalendarPreview className={PREVIEW_PLACE} />}>
          <h2 className={SLIDE_HEADING}>Pooja Calendar</h2>
          <p className={SLIDE_TEXT}>
            See which poojas and festivals are coming up for your state, and on which date. Open any of them and do
            the pooja from there.
          </p>
          <div className={SLIDE_ACTIONS}>
            <SlideButton href="/pooja-calendar">
              <CalendarDays className="h-5 w-5" aria-hidden="true" />
              See the calendar
            </SlideButton>
          </div>
        </SlideLayout>
      ),
    },
    {
      label: 'Invite',
      content: (
        <SlideLayout visual={<InvitePreview className={PREVIEW_PLACE} />}>
          <h2 className={SLIDE_HEADING}>Host a Pooja, Invite Your Family</h2>
          <p className={SLIDE_TEXT}>
            Pick the pooja, the date and the place. We send the invitations by email, and you see who is coming.
          </p>
          <div className={SLIDE_ACTIONS}>
            <SlideButton href={withLogin('/schedule-pooja', signedOut)}>
              <CalendarPlus className="h-5 w-5" aria-hidden="true" />
              Schedule a Pooja
            </SlideButton>
          </div>
        </SlideLayout>
      ),
    },
  ]
}
