'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { profile } from '@/lib/portfolio-data'

const links = [
  { href: '/', label: 'Home' },
  { href: '/work', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/#lab', label: 'Lab' },
  { href: '/#contact', label: 'Contact' },
]

function isActive(pathname: string, href: string) {
  if (href.startsWith('/#')) return false
  if (href === '/') return pathname === '/'
  return pathname.startsWith(href)
}

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300',
        scrolled || open ? 'border-b-2 border-ink bg-background/92 backdrop-blur-md' : 'border-b-2 border-transparent bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${profile.name} home`}>
          <span className="relative flex size-9 items-center justify-center rounded-lg border-2 border-ink bg-p1 font-display text-xs font-extrabold tracking-tight text-p1-foreground shadow-[2px_2px_0_var(--ink)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
            {profile.shortName}
          </span>
          <span className="hidden flex-col leading-none sm:flex">
            <span className="font-display text-sm font-bold tracking-tight">{profile.name}</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{profile.role}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-2 md:flex" aria-label="Primary">
          <ul className="flex items-center gap-0.5 rounded-full border-2 border-ink bg-card p-1" onMouseLeave={() => setHovered(null)}>
            {links.map((l) => {
              const active = isActive(pathname, l.href)
              return (
                <li key={l.href} className="relative">
                  <Link
                    href={l.href}
                    aria-current={active ? 'page' : undefined}
                    onMouseEnter={() => setHovered(l.href)}
                    onFocus={() => setHovered(l.href)}
                    className={cn(
                      'relative z-10 block rounded-full px-3.5 py-1.5 font-display text-sm font-semibold tracking-tight transition-colors duration-200',
                      active ? 'text-background' : 'text-foreground',
                    )}
                  >
                    {l.label}
                  </Link>
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-ink"
                    />
                  )}
                  {hovered === l.href && !active && (
                    <motion.span
                      layoutId="nav-hover"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-secondary"
                    />
                  )}
                </li>
              )
            })}
          </ul>
          <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-primary">
            Resume
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="inline-flex size-10 items-center justify-center rounded-full border-2 border-ink bg-card text-foreground shadow-[2px_2px_0_var(--ink)] active:translate-x-px active:translate-y-px active:shadow-none md:hidden"
        >
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>

      <div
        id="mobile-nav"
        className={cn(
          'grid overflow-hidden transition-[grid-template-rows] duration-300 md:hidden',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <nav className="min-h-0 overflow-hidden" aria-label="Mobile">
          <ul className="flex flex-col gap-1 border-t-2 border-ink px-5 py-4">
            {links.map((l) => {
              const active = isActive(pathname, l.href)
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center justify-between rounded-xl px-3 py-3 font-display text-lg font-bold',
                      active ? 'bg-ink text-background' : 'text-foreground hover:bg-secondary',
                    )}
                  >
                    {l.label}
                    {active && <span className="size-2 rounded-full bg-p1" aria-hidden />}
                  </Link>
                </li>
              )
            })}
            <li className="pt-2">
              <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full justify-center">
                Download Resume
                <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
