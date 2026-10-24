import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ProjectCard } from '@/components/project-card'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { featuredSlugs, getProject, projects } from '@/lib/portfolio-data'

export function FeaturedWork() {
  const featured = featuredSlugs.map((s) => getProject(s)!).filter(Boolean)
  const studio = projects.filter((p) => p.slug === 'doom-doors' || p.slug === 'prison-outbreak')

  return (
    <section className="relative py-20 md:py-28" aria-labelledby="work-title" id="work">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-5 md:px-8">
        <Reveal>
          <SectionHeading
            index="01"
            label="Selected work"
            title={<span id="work-title">A library of shipped systems</span>}
            description="Three solo-built web titles with full GDDs, and two mobile escape rooms shipped with HFG Entertainments."
            action={
              <Link
                href="/work"
                className="group inline-flex items-center gap-2 font-display text-sm font-semibold tracking-tight text-primary"
              >
                View all projects
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            }
          />
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-5">
          <Reveal className="lg:col-span-3" y={32}>
            <ProjectCard project={featured[0]} size="large" priority />
          </Reveal>
          <div className="grid gap-5 lg:col-span-2">
            <Reveal delay={0.08} y={32}>
              <ProjectCard project={featured[1]} />
            </Reveal>
            <Reveal delay={0.16} y={32}>
              <ProjectCard project={featured[2]} />
            </Reveal>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {studio.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08} y={32}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
