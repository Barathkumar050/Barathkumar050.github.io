import Link from 'next/link'
import { Briefcase as Linkedin, Mail, Palette, Gamepad2 } from 'lucide-react'
import { profile } from '@/lib/portfolio-data'

const socials = [
  { href: profile.linkedin, label: 'LinkedIn', Icon: Linkedin },
  { href: profile.artstation, label: 'ArtStation', Icon: Palette },
  { href: profile.itch, label: 'itch.io', Icon: Gamepad2 },
  { href: `mailto:${profile.email}`, label: 'Email', Icon: Mail },
]

export function SiteFooter() {
  return (
    <footer className="relative border-t-2 border-ink bg-surface">
      <div className="bg-grid-fine mask-fade-b pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-10 px-5 py-14 md:flex-row md:items-end md:justify-between md:px-8">
        <div className="flex flex-col gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            End of session
          </p>
          <p className="max-w-md font-display text-2xl font-bold tracking-tight text-balance md:text-3xl">
            Designing systems players can read and progression they can feel.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <Link href="/work" className="hover:text-foreground">
              Work
            </Link>
            <Link href="/about" className="hover:text-foreground">
              About
            </Link>
            <Link href="/#lab" className="hover:text-foreground">
              Lab
            </Link>
            <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
              Resume
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-4 md:items-end">
          <ul className="flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith('mailto') ? undefined : '_blank'}
                  rel={href.startsWith('mailto') ? undefined : 'noopener noreferrer'}
                  aria-label={label}
                  className="flex size-10 items-center justify-center rounded-full border-2 border-ink bg-card text-foreground shadow-[2px_2px_0_var(--ink)] transition-[background-color,transform,box-shadow] duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-p1 hover:shadow-[4px_4px_0_var(--ink)]"
                >
                  <Icon className="size-4" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            {profile.name} · {profile.location.split(',')[0]}
          </p>
        </div>
      </div>
    </footer>
  )
}
