import { ArrowUpRight, Mail, Phone, MapPin, Briefcase as Linkedin, Palette } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { profile } from '@/lib/portfolio-data'

const channels = [
  { label: 'Email', value: profile.email, href: `mailto:${profile.email}`, Icon: Mail },
  { label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}`, Icon: Phone },
  { label: 'LinkedIn', value: 'linkedin.com/in/barathkumarbbk', href: profile.linkedin, Icon: Linkedin },
  { label: 'ArtStation', value: 'artstation.com/bbk_005', href: profile.artstation, Icon: Palette },
]

export function Contact() {
  return (
    <section id="contact" className="relative scroll-mt-20 overflow-hidden border-t border-border py-20 md:py-32" aria-labelledby="contact-title">
      <div className="bg-grid mask-fade-radial pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute right-0 bottom-0 h-[420px] w-[620px] translate-x-1/4 translate-y-1/3 rounded-full opacity-50 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, color-mix(in oklab, var(--amber) 16%, transparent), transparent)' }}
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-2 lg:items-center">
        <Reveal className="flex flex-col gap-6">
          <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            <span className="text-primary">06</span>
            <span className="h-px w-8 bg-border" aria-hidden />
            Contact
          </p>
          <h2 id="contact-title" className="font-display text-4xl leading-[0.98] font-bold tracking-[-0.03em] text-balance md:text-6xl">
            Ready for the next <span className="text-accent">level</span>.
          </h2>
          <p className="max-w-md text-pretty leading-relaxed text-muted-foreground md:text-lg">
            Looking for a game designer who can take a system from napkin to GDD to live build? Let&apos;s talk.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={`mailto:${profile.email}?subject=Game%20design%20opportunity`}
              className="inline-flex h-12 items-center gap-2 rounded-md bg-primary px-5 font-display text-sm font-semibold tracking-tight text-primary-foreground transition-shadow hover:shadow-[0_0_28px_-6px_var(--cyan)]"
            >
              <Mail className="size-4" aria-hidden />
              Send an email
            </a>
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-md border border-border bg-surface/60 px-5 font-display text-sm font-semibold tracking-tight backdrop-blur transition-colors hover:border-primary/50"
            >
              Download resume
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4" aria-hidden />
            {profile.location}
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <ul className="surface-panel corner-marks grid gap-px overflow-hidden rounded-xl sm:grid-cols-2">
            {channels.map(({ label, value, href, Icon }) => {
              const external = href.startsWith('http')
              return (
                <li key={label} className="bg-card/60">
                  <a
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    className="group flex h-full flex-col gap-3 p-5 transition-colors hover:bg-primary/5"
                  >
                    <span className="flex items-center justify-between">
                      <span className="flex size-9 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors group-hover:border-primary/50 group-hover:text-primary">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" aria-hidden />
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</span>
                      <span className="truncate text-sm font-medium">{value}</span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
