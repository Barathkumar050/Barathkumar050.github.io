import type { Metadata } from 'next'
import { ArrowUpRight, Award, GraduationCap, Languages, Download } from 'lucide-react'
import { ExperienceTimeline } from '@/components/experience-timeline'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { SpotlightCard } from '@/components/spotlight-card'
import { certificates, education, languages, profile, skills } from '@/lib/portfolio-data'

export const metadata: Metadata = {
  title: 'About',
  description: `${profile.name}: game designer from Bangalore. Background, education, certificates and resume.`,
}

export default function AboutPage() {
  return (
    <div className="relative pt-28 pb-24 md:pt-36">
      <div className="bg-grid mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-[520px]" aria-hidden />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-20 px-5 md:px-8 md:gap-28">
        {/* Intro */}
        <Reveal className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div className="flex flex-col gap-5">
            <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
              <span className="text-primary">Player profile</span>
              <span className="h-px w-8 bg-border" aria-hidden />
              {profile.location.split(',')[0]}
            </p>
            <h1 className="font-display text-5xl leading-[0.95] font-bold tracking-[-0.03em] text-balance md:text-7xl">
              {profile.name}
            </h1>
            <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground md:text-lg">{profile.summary}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <Download className="size-4" aria-hidden />
                Resume (PDF / Word)
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
              >
                LinkedIn
                <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </div>
          </div>

          <SpotlightCard accent="p2" className="flex flex-col gap-5 p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Education</p>
                <h2 className="font-display text-xl font-semibold tracking-tight">{education.school}</h2>
              </div>
              <GraduationCap className="size-5 text-primary" aria-hidden />
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">{education.degree}</p>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
              <div className="flex flex-col gap-1 bg-card p-4">
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Period</dt>
                <dd className="text-sm font-medium">{education.period}</dd>
              </div>
              <div className="flex flex-col gap-1 bg-card p-4">
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Grade</dt>
                <dd className="font-display text-lg font-bold text-p2">{education.gpa}</dd>
              </div>
            </dl>
          </SpotlightCard>
        </Reveal>

        {/* Experience */}
        <section className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]" aria-labelledby="about-exp">
          <Reveal>
            <SectionHeading
              index="01"
              label="Experience"
              title={<span id="about-exp">Career log</span>}
              description="Studio and internship roles, newest first."
            />
          </Reveal>
          <ExperienceTimeline />
        </section>

        {/* Certs + languages */}
        <section className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]" aria-labelledby="about-certs">
          <Reveal>
            <SectionHeading index="02" label="Credentials" title={<span id="about-certs">Certificates & languages</span>} />
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {certificates.map((c, i) => (
              <Reveal
                key={c.url}
                delay={i * 0.06}
                className={i === certificates.length - 1 && certificates.length % 2 === 1 ? 'sm:col-span-2' : undefined}
              >
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <SpotlightCard accent="p1" className="flex h-full flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <Award className="size-5 text-p1" aria-hidden />
                      <ArrowUpRight
                        className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-p1"
                        aria-hidden
                      />
                    </div>
                    <h3 className="font-display text-lg font-semibold tracking-tight text-balance">{c.title}</h3>
                    <p className="text-sm text-muted-foreground">{c.issuer}</p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{c.date}</p>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-p1 underline-offset-4 group-hover:underline">
                        Verify
                        <span className="sr-only"> {c.title} on Coursera (opens in a new tab)</span>
                      </span>
                    </div>
                  </SpotlightCard>
                </a>
              </Reveal>
            ))}
            <Reveal delay={0.12} className="sm:col-span-2">
              <SpotlightCard className="flex flex-col gap-4 p-5">
                <div className="flex items-center gap-2">
                  <Languages className="size-5 text-primary" aria-hidden />
                  <h3 className="font-display text-lg font-semibold tracking-tight">Languages</h3>
                </div>
                <ul className="grid gap-3 sm:grid-cols-3">
                  {languages.map((l) => (
                    <li key={l.name} className="flex flex-col gap-0.5 rounded-md border border-border p-3">
                      <span className="font-medium">{l.name}</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{l.level}</span>
                    </li>
                  ))}
                </ul>
              </SpotlightCard>
            </Reveal>
          </div>
        </section>

        {/* Skills */}
        <section className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]" aria-labelledby="about-skills">
          <Reveal>
            <SectionHeading index="03" label="Skills & tools" title={<span id="about-skills">Loadout</span>} />
          </Reveal>
          <div className="flex flex-col divide-y divide-border border-y border-border">
            {skills.map((group, i) => (
              <Reveal key={group.group} delay={i * 0.06} className="grid gap-4 py-6 sm:grid-cols-[140px_1fr]">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">{group.group}</h3>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((s) => (
                    <li key={s} className="rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-foreground/90">
                      {s}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Interests */}
        <Reveal className="rounded-xl border border-border bg-surface p-6 md:p-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">Off the clock</p>
          <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-balance md:text-3xl">
            Video games, music, and indie game development.
          </p>
        </Reveal>
      </div>
    </div>
  )
}
