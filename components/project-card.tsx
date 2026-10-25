import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SpotlightCard } from '@/components/spotlight-card'
import { StoreStatsInline } from '@/components/work/store-stats'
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
      <Link href={`/work/${project.slug}`} className="flex h-full flex-col focus-visible:outline-none" aria-label={`${project.title}: open case study`}>
        <div
          className={cn(
            'relative overflow-hidden border-b-2 border-ink',
            large ? 'aspect-[16/9] lg:aspect-auto lg:min-h-[340px] lg:flex-1' : 'aspect-[16/10]',
          )}
        >
          <Image
            src={project.cover}
            alt={`${project.title} key art`}
            fill
            priority={priority}
            sizes={large ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span
              className={cn(
                'sticker -rotate-2 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105',
                project.category === 'Shipped' ? 'bg-p1 text-p1-foreground' : 'bg-card text-foreground',
              )}
            >
              {project.category}
            </span>
            {project.platforms.map((p) => (
              <span key={p} className="sticker bg-card text-foreground">
                {p}
              </span>
            ))}
          </div>
          <span
            className="absolute right-3 bottom-3 flex translate-y-14 items-center gap-1.5 rounded-full border-2 border-ink bg-card px-3 py-1.5 font-display text-xs font-bold tracking-tight text-foreground shadow-[2px_2px_0_var(--ink)] transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0"
            aria-hidden
          >
            Open case study
            <ArrowUpRight className="size-3.5" />
          </span>
        </div>

        <div className={cn('flex flex-col gap-3 p-5', large ? 'lg:flex-none' : 'flex-1')}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {project.genre} · {project.engine}
              </p>
              <h3 className={cn('font-display font-bold tracking-tight text-balance', large ? 'text-2xl md:text-3xl' : 'text-xl')}>{project.title}</h3>
            </div>
            <span
              className={cn(
                'mt-1 flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink text-foreground transition-[background-color,color,transform] duration-300 group-hover:rotate-45',
                project.accent === 'p2' ? 'group-hover:bg-p2 group-hover:text-p2-foreground' : 'group-hover:bg-p1 group-hover:text-p1-foreground',
              )}
              aria-hidden
            >
              <ArrowUpRight className="size-4" strokeWidth={2.4} />
            </span>
          </div>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{project.tagline}</p>
          {project.store && <StoreStatsInline store={project.store} accent={project.accent} />}
          <p className="mt-auto pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{project.role}</p>
        </div>
      </Link>
    </SpotlightCard>
  )
}
