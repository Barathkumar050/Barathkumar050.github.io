'use client'

import { useState } from 'react'
import { Play } from 'lucide-react'
import { cn } from '@/lib/utils'

type VideoEmbedProps = {
  youtubeId: string
  title: string
  className?: string
}

export function VideoEmbed({ youtubeId, title, className }: VideoEmbedProps) {
  const [playing, setPlaying] = useState(false)
  const thumb = `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`

  return (
    <div
      className={cn(
        'relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-ink bg-surface shadow-[6px_6px_0_var(--ink)]',
        className,
      )}
    >
      {playing ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 flex size-full items-center justify-center"
          aria-label={`Play video: ${title}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumb}
            alt=""
            className="absolute inset-0 size-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-[1.03]"
            loading="lazy"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" aria-hidden />
          <span className="relative flex items-center gap-3 rounded-full border-2 border-ink bg-card py-2 pr-5 pl-2 shadow-[3px_3px_0_var(--ink)] transition-[background-color,transform,box-shadow] duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-p1 group-hover:shadow-[5px_5px_0_var(--ink)]">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground group-hover:bg-primary-foreground/10 group-hover:text-primary-foreground">
              <Play className="ml-0.5 size-4 fill-current" aria-hidden />
            </span>
            <span className="font-display text-sm font-semibold tracking-tight">Watch gameplay</span>
          </span>
          <span className="absolute bottom-4 left-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            YouTube · {title}
          </span>
        </button>
      )}
    </div>
  )
}
