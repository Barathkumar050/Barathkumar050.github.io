import { ArrowUpRight, Mail, Phone, MapPin, Briefcase as Linkedin, Globe } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { Magnetic } from '@/components/magnetic'
import { SpotlightCard } from '@/components/spotlight-card'
import { profile } from '@/lib/portfolio-data'
import { siteLabel } from '@/lib/site'

const channels = [
  { label: 'Email', value: profile.email, href: `mailto:${profile.email}`, Icon: Mail, tone: 'p1' as const },
  { label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}`, Icon: Phone, tone: 'p2' as const },
  { label: 'LinkedIn', value: 'linkedin.com/in/barathkumarbbk', href: profile.linkedin, Icon: Linkedin, tone: 'p2' as const },
  { label: 'Website', value: siteLabel, href: profile.website, Icon: Globe, tone: 'p1' as const },
]

export function Contact() {
  return (
    <section id="contact" className="relative scroll-mt-20 overflow-hidden border-t-2 border-ink py-20 md:py-32" aria-labelledby="contact-title">
      <div className="bg-grid mask-fade-radial pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="ambient-glow pointer-events-none absolute right-0 bottom-0 h-[520px] w-[760px] translate-x-1/4 translate-y-1/3 rounded-full"
        style={{ ['--glow' as string]: 'var(--p2)' }}
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-2 lg:items-center">
        <Reveal className="flex flex-col gap-6">
          <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            <span className="flex size-7 items-center justify-center rounded-md border-2 border-ink bg-p2 font-bold tracking-normal text-p2-foreground">06</span>
            <span className="h-0.5 w-8 bg-ink" aria-hidden />
            Contact
          </p>
          <h2 id="contact-title" className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.035em] text-balance md:text-7xl">
            Ready for the next{' '}
            <span className="inline-block -rotate-2 rounded-lg border-2 border-ink bg-p2 px-3 text-p2-foreground shadow-[4px_4px_0_var(--ink)]">level</span>.
          </h2>
          <p className="max-w-md text-pretty leading-relaxed text-muted-foreground md:text-lg">
            Looking for a game designer who can take a system from napkin to GDD to live build? Let&apos;s talk.
          </p>
          <div className="flex flex-wrap gap-4">
            <Magnetic>
              <a href={`mailto:${profile.email}?subject=Game%20design%20opportunity`} className="btn btn-primary">
                <Mail className="size-4" aria-hidden />
                Send an email
              </a>
            </Magnetic>
            <Magnetic>
              <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Download resume
                <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </Magnetic>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4" aria-hidden />
            {profile.location}
          </p>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2">
          {channels.map(({ label, value, href, Icon, tone }, i) => {
            const external = href.startsWith('http')
            return (
              <Reveal key={label} delay={0.06 * i}>
                <SpotlightCard accent={tone} className="group h-full">
                  <a
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    className="flex h-full flex-col gap-4 p-5 focus-visible:outline-none"
                  >
                    <span className="flex items-center justify-between">
                      <span
                        className={`flex size-10 items-center justify-center rounded-full border-2 border-ink transition-colors duration-300 ${
                          tone === 'p2' ? 'group-hover:bg-p2 group-hover:text-p2-foreground' : 'group-hover:bg-p1 group-hover:text-p1-foreground'
                        }`}
                      >
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <ArrowUpRight
                        className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-foreground"
                        aria-hidden
                      />
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</span>
                      <span className="font-display text-sm font-bold tracking-tight [overflow-wrap:anywhere]">{value}</span>
                    </span>
                  </a>
                </SpotlightCard>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
