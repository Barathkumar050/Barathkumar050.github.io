'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'

type Shot = { src: string; alt: string }

export function ScreenshotGallery({ shots, title }: { shots: Shot[]; title: string }) {
  const [index, setIndex] = useState(0)
  const current = shots[index]

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-2xl border-2 border-ink bg-surface shadow-[6px_6px_0_var(--ink)]">
        <Image
          key={current.src}
          src={current.src}
          alt={current.alt}
          fill
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover animate-in fade-in duration-500"
          priority={index === 0}
        />
        <span className="absolute right-3 bottom-3 rounded-sm bg-background/70 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground backdrop-blur-sm">
          {String(index + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}
        </span>
      </div>
      <div role="tablist" aria-label={`${title} screenshots`} className="grid grid-cols-4 gap-3">
        {shots.map((s, i) => (
          <button
            key={s.src}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={s.alt}
            onClick={() => setIndex(i)}
            className={cn(
              'relative aspect-video overflow-hidden rounded-md border transition-all',
              i === index ? 'border-ink ring-ink' : 'border-border opacity-60 hover:opacity-100',
            )}
          >
            <Image src={s.src} alt="" fill sizes="20vw" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  )
}
