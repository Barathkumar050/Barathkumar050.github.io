import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { CountUp } from '@/components/count-up'
import { ScrollProgress } from '@/components/scroll-progress'
import { VideoEmbed } from '@/components/video-embed'
import { ScreenshotGallery } from '@/components/work/screenshot-gallery'
import { ProjectHero } from '@/components/work/project-hero'
import { GddReader } from '@/components/work/gdd-reader'
import { SpotlightCard } from '@/components/spotlight-card'
import { getProject, projects } from '@/lib/portfolio-data'
import { loadGdd } from '@/lib/gdd'
import { cn } from '@/lib/utils'

type Params = { slug: string }

export function generateStaticParams(): Params[] {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}
  return {
    title: project.title,
    description: project.tagline,
    openGraph: { title: project.title, description: project.tagline, images: [{ url: project.cover }] },
  }
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  const index = projects.findIndex((p) => p.slug === slug)
  const next = projects[(index + 1) % projects.length]
  const prev = projects[(index - 1 + projects.length) % projects.length]
  const accentText = project.accent === 'p2' ? 'text-p2' : 'text-p1'

  const hasScreens = project.screenshots.length > 0
  const hasNotes = project.designNotes.length > 0
  const sections = ['overview', project.youtubeId && 'gameplay', 'loop', hasScreens && 'screens', 'features', hasNotes && 'notes'].filter(Boolean)
  const sectionNumber = (id: string) => String(sections.indexOf(id) + 1).padStart(2, '0')

  const gddDoc = project.gdd?.kind === 'text' ? await loadGdd(project.gdd.file) : undefined
  const gddReader = project.gdd ? (
    <GddReader
      key="gdd"
      title={project.title}
      accent={project.accent}
      doc={gddDoc}
      pdfUrl={project.gdd.kind === 'pdf' ? project.gdd.url : undefined}
    />
  ) : undefined

  return (
    <article className="pb-24">
      <ScrollProgress />
      <ProjectHero project={project} gddReader={gddReader} />

      {/* Meta strip */}
      <div className="border-y-2 border-ink bg-surface">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 divide-x-2 divide-ink px-5 md:grid-cols-4 md:px-8">
          <Meta label="Role" value={project.role} />
          <Meta label="Team" value={project.team} />
          <Meta label="Platform" value={project.platforms.join(', ')} />
          <Meta label="Timeline" value={project.period ?? 'Released'} />
        </dl>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-20 px-5 pt-16 md:px-8 md:pt-24">
        {/* Overview + stats */}
        <Reveal className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="flex flex-col gap-5">
            <Label n={sectionNumber('overview')}>Overview</Label>
            {project.overview.map((p, i) => (
              <p key={`${i}-${p.slice(0, 24)}`} className="text-pretty leading-relaxed text-muted-foreground md:text-lg">
                {p}
              </p>
            ))}
          </div>
          <dl className="grid h-fit grid-cols-2 gap-0.5 overflow-hidden rounded-2xl border-2 border-ink bg-ink shadow-[5px_5px_0_var(--ink)]">
            {project.stats.map((s) => (
              <div key={s.label} className="flex flex-col gap-1 bg-card p-5 transition-colors duration-300 hover:bg-surface">
                <dd className={cn('order-1 font-display text-3xl font-extrabold tracking-tight', accentText)}>
                  <CountUp value={s.value} />
                </dd>
                <dt className="order-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{s.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* Video */}
        {project.youtubeId && (
          <Reveal className="flex flex-col gap-5">
            <Label n={sectionNumber('gameplay')}>Gameplay</Label>
            <VideoEmbed youtubeId={project.youtubeId} title={project.title} />
          </Reveal>
        )}

        {/* Core loop */}
        <Reveal className="flex flex-col gap-8">
          <Label n={sectionNumber('loop')}>Core loop</Label>
          <ol className="relative grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {project.coreLoop.map((step, i) => (
              <Reveal
                key={step.title}
                as="li"
                delay={i * 0.08}
                y={16}
                className="ink-card ink-card-hover relative flex flex-col gap-3 p-5"
              >
                <span className={cn('font-display text-3xl font-extrabold tracking-tight', accentText)}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-base font-semibold tracking-tight text-balance">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                {i < project.coreLoop.length - 1 && (
                  <ArrowRight className="absolute top-6 -right-4 hidden size-4 text-muted-foreground xl:block" aria-hidden />
                )}
              </Reveal>
            ))}
          </ol>
        </Reveal>

        {/* Screenshots */}
        {hasScreens && (
          <Reveal className="flex flex-col gap-5">
            <Label n={sectionNumber('screens')}>Screens</Label>
            <ScreenshotGallery shots={project.screenshots} title={project.title} />
          </Reveal>
        )}

        {/* Features */}
        <Reveal className="flex flex-col gap-8">
          <Label n={sectionNumber('features')}>Key features</Label>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {project.features.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 0.08} y={16} className="h-full">
                <SpotlightCard accent={project.accent} className="flex h-full flex-col gap-2 p-5">
                  <h3 className="font-display text-base font-semibold tracking-tight">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </Reveal>

        {/* Design notes */}
        {hasNotes && (
          <Reveal className="grid gap-8 rounded-2xl border-2 border-ink bg-surface p-6 shadow-[6px_6px_0_var(--ink)] md:grid-cols-[0.6fr_1.4fr] md:p-10">
            <div className="flex flex-col gap-3">
              <Label n={sectionNumber('notes')}>Design notes</Label>
              <p className="text-sm text-muted-foreground">What I would tell another designer about this build.</p>
            </div>
            <ul className="flex flex-col gap-5">
              {project.designNotes.map((n, i) => (
                <li key={`${i}-${n.slice(0, 24)}`} className="flex gap-4">
                  <span className={cn('mt-2 size-2.5 shrink-0 rounded-full border-2 border-ink', project.accent === 'p2' ? 'bg-p2' : 'bg-p1')} aria-hidden />
                  <p className="text-pretty leading-relaxed text-foreground/90">{n}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {/* Prev / next */}
        <nav aria-label="More projects" className="grid gap-5 border-t-2 border-ink pt-10 sm:grid-cols-2">
          <Link href={`/work/${prev.slug}`} className="ink-card ink-card-hover group flex flex-col gap-2 p-5">
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden />
              Previous
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">{prev.title}</span>
          </Link>
          <Link href={`/work/${next.slug}`} className="ink-card ink-card-hover group flex flex-col gap-2 p-5 text-right">
            <span className="flex items-center justify-end gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Next
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">{next.title}</span>
          </Link>
        </nav>
      </div>
    </article>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-5 first:pl-0 last:pr-0">
      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium text-pretty">{value}</dd>
    </div>
  )
}

function Label({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
      <span className="flex size-7 items-center justify-center rounded-md border-2 border-ink bg-p1 font-bold tracking-normal text-p1-foreground">{n}</span>
      <span className="h-0.5 w-8 bg-ink" aria-hidden />
      {children}
    </h2>
  )
}
