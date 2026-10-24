'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { ProjectCard } from '@/components/project-card'
import { cn } from '@/lib/utils'
import type { Project, ProjectCategory, Platform } from '@/lib/portfolio-data'

type Filter = 'All' | ProjectCategory | Platform

const filters: Filter[] = ['All', 'Shipped', 'Personal', 'Group', 'Web', 'Android', 'PC']

export function ProjectLibrary({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>('All')
  const reduce = useReducedMotion()

  const visible = useMemo(() => {
    if (filter === 'All') return projects
    return projects.filter((p) => p.category === filter || p.platforms.includes(filter as Platform))
  }, [filter, projects])

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const active = f === filter
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                aria-pressed={active}
                className={cn(
                  'rounded-full border-2 border-ink px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-[background-color,color,transform,box-shadow] duration-200',
                  active
                    ? 'bg-ink text-background shadow-[2px_2px_0_var(--p1)]'
                    : 'bg-card text-foreground shadow-[2px_2px_0_var(--ink)] hover:-translate-y-0.5 hover:bg-secondary',
                )}
              >
                {f}
              </button>
            )
          })}
        </div>
        <p role="status" aria-live="polite" className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          {visible.length} {visible.length === 1 ? 'entry' : 'entries'}
        </p>
      </div>

      <motion.ul layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((p) => (
            <motion.li
              key={p.slug}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              <ProjectCard project={p} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  )
}
