'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { useAuth } from '@/lib/auth'

/**
 * The one header used on every page (except the admin area).
 * Same logo, same menu, same place, so people always know where they are.
 * On phones and tablets the menu folds into a "Menu" button with big links.
 */

export type HeaderLabels = {
  home: string
  poojas: string
  schedule: string
  family: string
  familyTree: string
  profile: string
  about: string
  login: string
  register: string
  logout: string
  menu: string
  close: string
}

const DEFAULT_LABELS: HeaderLabels = {
  home: 'Home',
  poojas: 'Pooja Calendar',
  schedule: 'Schedule Pooja',
  family: 'Family',
  familyTree: 'Family Tree',
  profile: 'Profile',
  about: 'About Sankalpam',
  login: 'Login',
  register: 'Register',
  logout: 'Logout',
  menu: 'Menu',
  close: 'Close',
}

interface SiteHeaderProps {
  /** Translated menu text, for pages with a language picker. Missing keys stay in English. */
  labels?: Partial<HeaderLabels>
}

export default function SiteHeader({ labels }: SiteHeaderProps) {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname() || '/'
  const [open, setOpen] = useState(false)
  const L = { ...DEFAULT_LABELS, ...labels }

  // Fold the phone menu away after moving to another page
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const links = user
    ? [
        { href: '/dashboard', label: L.home },
        { href: '/pooja-calendar', label: L.poojas },
        { href: '/schedule-pooja', label: L.schedule },
        { href: '/family', label: L.family },
        { href: '/family-tree', label: L.familyTree },
        { href: '/profile', label: L.profile },
      ]
    : [
        // "About Sankalpam" and "Invitations" stay out of the menu while those pages only say "Coming soon"
        // (both are still linked from the footer). Add them back here when they have content.
        { href: '/', label: L.home },
        { href: '/pooja-calendar', label: L.poojas },
      ]

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/')

  // On the login page, don't offer a "Login" button that goes to the same page (same for Register)
  const onLogin = pathname === '/login'
  const onRegister = pathname === '/register'

  const handleLogout = () => {
    setOpen(false)
    logout()
    router.push('/login')
  }

  return (
    <header className="sacred-header">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* The logo is just the name, in the heading font: no icon, no tagline (owner, 7 Dec 2026) */}
          <Link
            href={user ? '/dashboard' : '/'}
            aria-label="Sankalpam, home"
            className="min-w-0 rounded-lg px-1 -mx-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          >
            <span className="block font-display text-2xl sm:text-[1.7rem] font-semibold text-gold-400 leading-none tracking-[0.01em] transition-colors duration-300 hover:text-gold-300">
              Sankalpam
            </span>
          </Link>

          {/* While login is being checked, show no desktop links, so a logged-in person never sees "Login" flash */}
          {!loading && (
            <>
              <nav aria-label="Main menu" className="hidden lg:flex items-center gap-1">
                {links.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className={`nav-link ${isActive(item.href) ? 'nav-link-active' : ''}`}
                  >
                    {item.label}
                  </Link>
                ))}
                {user ? (
                  <button type="button" onClick={handleLogout} className="nav-link text-cream-300 ml-2">
                    {L.logout}
                  </button>
                ) : (
                  <>
                    {!onRegister && (
                      <Link href="/register" className="nav-link ml-2">
                        {L.register}
                      </Link>
                    )}
                    {!onLogin && (
                      <Link href="/login" className="gold-btn sm:min-h-[44px] sm:py-2 ml-1">
                        {L.login}
                      </Link>
                    )}
                  </>
                )}
              </nav>
            </>
          )}

          {/* Always drawn (even before the page has fully loaded on a slow connection), so the header never looks empty on a phone */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            className="lg:hidden nav-link shrink-0 border border-gold-600/40"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            <span>{open ? L.close : L.menu}</span>
          </button>
        </div>
      </div>

      {open && !loading && (
        <nav id="site-menu" aria-label="Main menu" className="lg:hidden border-t border-gold-700/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-col gap-1">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={`nav-link w-full min-h-[48px] text-base ${isActive(item.href) ? 'nav-link-active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
            <div className="border-t border-gold-700/30 my-2" />
            {user ? (
              <button type="button" onClick={handleLogout} className="nav-link w-full min-h-[48px] text-base text-cream-300">
                {L.logout}
              </button>
            ) : (
              <div className="flex gap-3 pb-1">
                {!onLogin && (
                  <Link href="/login" className="gold-btn flex-1">
                    {L.login}
                  </Link>
                )}
                {!onRegister && (
                  <Link href="/register" className={onLogin ? 'gold-btn flex-1' : 'outline-btn flex-1'}>
                    {L.register}
                  </Link>
                )}
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
