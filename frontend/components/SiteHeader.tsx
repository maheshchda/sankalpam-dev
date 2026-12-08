'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronDown, LogOut, Menu, Settings, UserRound, X } from 'lucide-react'
import { useAuth } from '@/lib/auth'

/**
 * The one header used on every page (except the admin area).
 * Same logo, same menu, same place, so people always know where they are.
 * On phones and tablets the menu folds into a "Menu" button with big links.
 * Logged in, the right side shows a round profile icon (like most websites) that opens
 * Your profile, Settings and Logout (owner, 7 Dec 2026).
 */

export type HeaderLabels = {
  home: string
  poojas: string
  schedule: string
  family: string
  familyTree: string
  mantras: string
  japMala: string
  profile: string
  yourProfile: string
  settings: string
  accountMenu: string
  about: string
  aboutUs: string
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
  mantras: 'Mantras',
  japMala: 'Jap Mala',
  profile: 'Profile',
  yourProfile: 'Your profile',
  settings: 'Settings',
  accountMenu: 'Your account',
  about: 'About Sankalpam',
  aboutUs: 'About Us',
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

/** "Ravi Sharma" -> "RS". Falls back to the username, then to a person icon. */
export function userInitials(first?: string, last?: string, username?: string): string {
  const a = (first || '').trim()
  const b = (last || '').trim()
  if (a || b) return ((a[0] || '') + (b[0] || '')).toUpperCase()
  return (username || '').trim().slice(0, 1).toUpperCase()
}

export default function SiteHeader({ labels }: SiteHeaderProps) {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname() || '/'
  const [open, setOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)
  const accountButtonRef = useRef<HTMLButtonElement>(null)
  const L = { ...DEFAULT_LABELS, ...labels }

  // Fold both menus away after moving to another page
  useEffect(() => {
    setOpen(false)
    setAccountOpen(false)
  }, [pathname])

  // The profile menu is a simple open/close panel of links. It closes on a tap outside it,
  // or on Esc (focus goes back to the icon).
  useEffect(() => {
    if (!accountOpen) return
    const onPointer = (e: PointerEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountOpen(false)
        accountButtonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [accountOpen])

  // Profile and Logout are not in the main menu any more: they live under the profile icon
  const links = user
    ? [
        { href: '/dashboard', label: L.home },
        { href: '/pooja-calendar', label: L.poojas },
        { href: '/schedule-pooja', label: L.schedule },
        { href: '/family', label: L.family },
        { href: '/family-tree', label: L.familyTree },
        { href: '/mantras', label: L.mantras },
        { href: '/mala', label: L.japMala },
      ]
    : [
        // "About Sankalpam" and "Invitations" stay out of the menu while those pages only say "Coming soon"
        // (both are still linked from the footer). Add them back here when they have content.
        // About Us has its page now (owner, 8 Dec 2026): who started Sankalpam, and why.
        { href: '/', label: L.home },
        { href: '/pooja-calendar', label: L.poojas },
        { href: '/mantras', label: L.mantras },
        { href: '/mala', label: L.japMala },
        { href: '/about-us', label: L.aboutUs },
      ]

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/')

  // On the login page, don't offer a "Login" button that goes to the same page (same for Register)
  const onLogin = pathname === '/login'
  const onRegister = pathname === '/register'

  const handleLogout = () => {
    setOpen(false)
    setAccountOpen(false)
    logout()
    router.push('/login')
  }

  const initials = user ? userInitials(user.first_name, user.last_name, user.username) : ''
  const fullName = user ? [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username : ''
  const accountActive = isActive('/profile') || isActive('/settings')

  const menuItemClass =
    'flex w-full items-center gap-3 px-4 min-h-[48px] text-base text-sacred-700 hover:bg-cream-200 focus:outline-none focus-visible:bg-cream-200 transition-colors'

  return (
    <header className="sacred-header relative z-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* The logo is just the name, in the heading font: no icon, no tagline (owner, 7 Dec 2026).
              The name is "Pooja Sankalpam" again (owner, 8 Dec 2026: "logo ko vohi krr de Pooja Sankalpam").
              Smaller on narrow phones, and from lg until xl, where all the links share the row with it,
              so it never runs into the profile icon, the Menu button or the links. */}
          <Link
            href={user ? '/dashboard' : '/'}
            aria-label="Pooja Sankalpam, home"
            className="min-w-0 rounded-lg px-1 -mx-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          >
            <span className="block whitespace-nowrap font-display text-[1.05rem] min-[360px]:text-xl sm:text-[1.7rem] lg:text-[1.35rem] xl:text-[1.7rem] font-semibold text-gold-400 leading-none tracking-[0.01em] transition-colors duration-300 hover:text-gold-300">
              Pooja Sankalpam
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {/* While login is being checked, show no desktop links, so a logged-in person never sees "Login" flash */}
            {!loading && (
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
                {!user && (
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
            )}

            {/* Profile icon: on phones too, next to the Menu button. Below lg the menu hangs from the
                header's right edge (not from the icon), so it never runs off the left of a small screen. */}
            {!loading && user && (
              <div ref={accountRef} className="lg:relative lg:ml-2">
                <button
                  ref={accountButtonRef}
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    setAccountOpen((v) => !v)
                  }}
                  aria-expanded={accountOpen}
                  aria-controls="account-menu"
                  aria-label={`${L.accountMenu}: ${fullName}`}
                  className={`flex items-center gap-2 rounded-full p-1 lg:pr-3 min-h-[44px] touch-manipulation transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 ${
                    accountOpen || accountActive ? 'bg-white/10' : ''
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500 text-sacred-900 text-sm font-bold ring-2 ring-gold-300/40"
                  >
                    {initials || <UserRound className="h-5 w-5" />}
                  </span>
                  {/* The name shows from 1280px; at 1024px the seven menu links need the room */}
                  <span className="hidden xl:inline max-w-[9rem] truncate text-[15px] font-medium text-cream-100">
                    {user.first_name || user.username}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`hidden lg:block h-4 w-4 text-cream-300 transition-transform duration-200 ${accountOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {accountOpen && (
                  <div
                    id="account-menu"
                    className="account-menu absolute top-full mt-2 inset-x-4 sm:inset-x-auto sm:right-6 sm:w-72 lg:right-0 overflow-hidden rounded-xl bg-white text-sacred-800 shadow-xl ring-1 ring-gold-500/40"
                  >
                    <div className="flex items-center gap-3 border-b border-cream-300 bg-cream-100 px-4 py-3">
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sacred-700 text-gold-400 font-bold"
                      >
                        {initials || <UserRound className="h-5 w-5" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-sacred-800">{fullName}</p>
                        {user.email && <p className="truncate text-sm text-stone-600">{user.email}</p>}
                      </div>
                    </div>
                    <div className="py-1">
                      <Link href="/profile" className={menuItemClass}>
                        <UserRound className="h-5 w-5 text-gold-700" aria-hidden="true" />
                        {L.yourProfile}
                      </Link>
                      <Link href="/settings" className={menuItemClass}>
                        <Settings className="h-5 w-5 text-gold-700" aria-hidden="true" />
                        {L.settings}
                      </Link>
                    </div>
                    <div className="border-t border-cream-300 py-1">
                      <button type="button" onClick={handleLogout} className={menuItemClass}>
                        <LogOut className="h-5 w-5 text-gold-700" aria-hidden="true" />
                        {L.logout}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Always drawn (even before the page has fully loaded on a slow connection), so the header never looks empty on a phone */}
            <button
              type="button"
              onClick={() => {
                setAccountOpen(false)
                setOpen((v) => !v)
              }}
              aria-expanded={open}
              aria-controls="site-menu"
              className="lg:hidden nav-link shrink-0 border border-gold-600/40"
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
              <span>{open ? L.close : L.menu}</span>
            </button>
          </div>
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
            {!user && (
              <>
                <div className="border-t border-gold-700/30 my-2" />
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
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
