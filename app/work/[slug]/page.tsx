import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight, FileText, Gamepad2 } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { VideoEmbed } from '@/components/video-embed'
import { ScreenshotGallery } from '@/components/work/screenshot-gallery'
import { SpotlightCard } from '@/components/spotlight-card'
import { getProject, projects } from '@/lib/portfolio-data'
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
  const accentText = project.accent === 'amber' ? 'text-accent' : 'text-primary'

  return (
    <article className="pb-24">
      {/* Cover */}
      <header className="relative flex min-h-[70vh] items-end overflow-hidden pt-24">
        <Image
          src={project.cover}
          alt={`${project.title} key art`}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/30" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/30 to-transparent" aria-hidden />
        <div className="bg-grid-fine pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 pb-12 md:px-8 md:pb-16">
          <Link href="/work" className="inline-flex w-fit items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to library
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('rounded-sm px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em]', project.category === 'Shipped' ? 'bg-accent text-accent-foreground' : 'border border-border bg-background/70 backdrop-blur-sm')}>
              {project.category}
            </span>
            <span className="rounded-sm border border-border bg-background/70 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground backdrop-blur-sm">
              {project.genre}
            </span>
            <span className="rounded-sm border border-border bg-background/70 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground backdrop-blur-sm">
              {project.engine}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <p className={cn('font-mono text-xs uppercase tracking-[0.25em]', accentText)}>{project.subtitle}</p>
            <h1 className="max-w-4xl font-display text-4xl leading-[0.95] font-bold tracking-[-0.03em] text-balance md:text-7xl">
              {project.title}
            </h1>
            <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">{project.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            {project.playUrl && (
              <a
                href={project.playUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 font-display text-sm font-semibold tracking-tight text-primary-foreground transition-shadow hover:shadow-[0_0_28px_-6px_var(--cyan)]"
              >
                <Gamepad2 className="size-4" aria-hidden />
                {project.playLabel}
              </a>
            )}
            {project.gddUrl && (
              <a
                href={project.gddUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-background/60 px-5 font-display text-sm font-semibold tracking-tight backdrop-blur transition-colors hover:border-primary/50"
              >
                <FileText className="size-4" aria-hidden />
                Read the GDD
                <ArrowUpRight className="size-4" aria-hidden />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Meta strip */}
      <div className="border-y border-border bg-surface">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-border px-5 md:grid-cols-4 md:px-8">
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
            <Label n="01">Overview</Label>
            {project.overview.map((p) => (
              <p key={p.slice(0, 40)} className="text-pretty leading-relaxed text-muted-foreground md:text-lg">
                {p}
              </p>
            ))}
          </div>
          <dl className="grid h-fit grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border">
            {project.stats.map((s) => (
              <div key={s.label} className="flex flex-col gap-1 bg-card p-5">
                <dd className={cn('order-1 font-display text-3xl font-semibold tracking-tight', accentText)}>{s.value}</dd>
                <dt className="order-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{s.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* Video */}
        <Reveal className="flex flex-col gap-5">
          <Label n="02">Gameplay</Label>
          <VideoEmbed youtubeId={project.youtubeId} title={project.title} />
        </Reveal>

        {/* Core loop */}
        <Reveal className="flex flex-col gap-8">
          <Label n="03">Core loop</Label>
          <ol className="relative grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {project.coreLoop.map((step, i) => (
              <li key={step.title} className="relative flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
                <span className={cn('font-display text-3xl font-bold tracking-tight opacity-40', accentText)}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-base font-semibold tracking-tight text-balance">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                {i < project.coreLoop.length - 1 && (
                  <ArrowRight className="absolute top-6 -right-4 hidden size-4 text-muted-foreground xl:block" aria-hidden />
                )}
              </li>
            ))}
          </ol>
        </Reveal>

        {/* Screenshots */}
        {project.screenshots.length > 0 && (
          <Reveal className="flex flex-col gap-5">
            <Label n="04">Screens</Label>
            <ScreenshotGallery shots={project.screenshots} title={project.title} />
          </Reveal>
        )}

        {/* Features */}
        <Reveal className="flex flex-col gap-8">
          <Label n={project.screenshots.length > 0 ? '05' : '04'}>Key features</Label>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {project.features.map((f) => (
              <SpotlightCard key={f.title} accent={project.accent} className="flex flex-col gap-2 p-5">
                <h3 className="font-display text-base font-semibold tracking-tight">{f.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </SpotlightCard>
            ))}
          </div>
        </Reveal>

        {/* Design notes */}
        <Reveal className="grid gap-8 rounded-xl border border-border bg-surface p-6 md:grid-cols-[0.6fr_1.4fr] md:p-10">
          <div className="flex flex-col gap-3">
            <Label n={project.screenshots.length > 0 ? '06' : '05'}>Design notes</Label>
            <p className="text-sm text-muted-foreground">What I would tell another designer about this build.</p>
          </div>
          <ul className="flex flex-col gap-5">
            {project.designNotes.map((n) => (
              <li key={n.slice(0, 30)} className="flex gap-4">
                <span className={cn('mt-2.5 size-1.5 shrink-0 rounded-full', project.accent === 'amber' ? 'bg-accent' : 'bg-primary')} aria-hidden />
                <p className="text-pretty leading-relaxed text-foreground/90">{n}</p>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Prev / next */}
        <nav aria-label="More projects" className="grid gap-4 border-t border-border pt-10 sm:grid-cols-2">
          <Link href={`/work/${prev.slug}`} className="group flex flex-col gap-2 rounded-xl border border-border p-5 transition-colors hover:border-primary/50">
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden />
              Previous
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">{prev.title}</span>
          </Link>
          <Link href={`/work/${next.slug}`} className="group flex flex-col gap-2 rounded-xl border border-border p-5 text-right transition-colors hover:border-primary/50">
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
      <span className="text-primary">{n}</span>
      <span className="h-px w-8 bg-border" aria-hidden />
      {children}
    </h2>
  )
}
