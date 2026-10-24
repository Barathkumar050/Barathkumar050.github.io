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
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300',
        scrolled || open ? 'bg-background/85 backdrop-blur-md border-b border-border' : 'border-b border-transparent bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${profile.name} home`}>
          <span className="relative flex size-8 items-center justify-center rounded-md border border-primary/40 bg-surface font-display text-sm font-bold tracking-tight text-foreground">
            {profile.shortName}
            <span className="absolute -top-px -right-px size-1.5 rounded-full bg-accent" aria-hidden />
          </span>
          <span className="hidden flex-col leading-none sm:flex">
            <span className="font-display text-sm font-semibold tracking-tight">{profile.name}</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              {profile.role}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((l) => {
            const active = isActive(pathname, l.href)
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {l.label}
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    aria-hidden
                    className="absolute inset-x-3 -bottom-px h-px bg-primary shadow-[0_0_12px_var(--cyan)]"
                  />
                )}
              </Link>
            )
          })}
          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-3 inline-flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-primary/20"
          >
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
          className="inline-flex size-10 items-center justify-center rounded-md border border-border text-foreground md:hidden"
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
          <ul className="flex flex-col gap-1 border-t border-border px-5 py-4">
            {links.map((l) => {
              const active = isActive(pathname, l.href)
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center justify-between rounded-md px-3 py-3 font-display text-lg font-semibold',
                      active ? 'bg-primary/10 text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {l.label}
                    {active && <span className="size-1.5 rounded-full bg-primary" aria-hidden />}
                  </Link>
                </li>
              )
            })}
            <li className="pt-2">
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 font-medium text-primary-foreground"
              >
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
