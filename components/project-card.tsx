import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SpotlightCard } from '@/components/spotlight-card'
import { cn } from '@/lib/utils'
import type { Project } from '@/lib/portfolio-data'

type ProjectCardProps = {
  project: Project
  size?: 'large' | 'default'
  priority?: boolean
}

export function ProjectCard({ project, size = 'default', priority }: ProjectCardProps) {
  const large = size === 'large'
  return (
    <SpotlightCard accent={project.accent} className="group h-full">
      <Link
        href={`/work/${project.slug}`}
        className="flex h-full flex-col focus-visible:outline-none"
        aria-label={`${project.title}: open case study`}
      >
        <div className={cn('relative overflow-hidden', large ? 'aspect-[16/9] lg:aspect-auto lg:min-h-[320px] lg:flex-1' : 'aspect-[16/10]')}>
          <Image
            src={project.cover}
            alt={`${project.title} key art`}
            fill
            priority={priority}
            sizes={large ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" aria-hidden />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span
              className={cn(
                'rounded-sm px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em]',
                project.category === 'Shipped'
                  ? 'bg-accent text-accent-foreground'
                  : 'border border-border bg-background/70 text-foreground backdrop-blur-sm',
              )}
            >
              {project.category}
            </span>
            {project.platforms.map((p) => (
              <span
                key={p}
                className="rounded-sm border border-border bg-background/70 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground backdrop-blur-sm"
              >
                {p}
              </span>
            ))}
          </div>
        </div>

        <div className={cn('flex flex-col gap-3 p-5', large ? 'lg:flex-none' : 'flex-1')}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {project.genre} · {project.engine}
              </p>
              <h3 className={cn('font-display font-semibold tracking-tight text-balance', large ? 'text-2xl md:text-3xl' : 'text-xl')}>
                {project.title}
              </h3>
            </div>
            <span
              className={cn(
                'mt-1 flex size-9 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-all group-hover:border-primary/60 group-hover:text-foreground',
              )}
              aria-hidden
            >
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{project.tagline}</p>
          <p className="mt-auto pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {project.role}
          </p>
        </div>
      </Link>
    </SpotlightCard>
  )
}
