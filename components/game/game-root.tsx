'use client'

import { useEffect, useState } from 'react'
import { useGame } from '@/lib/game/store'
import { setAudioEnabled, setMusicEnabled, startMusic } from '@/lib/game/audio'
import { MainMenu } from './screens/main-menu'
import { GameShell } from './game-shell'

export function GameRoot() {
  const game = useGame((s) => s.game)
  const settings = useGame((s) => s.settings)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    setAudioEnabled(settings.sound)
  }, [settings.sound])

  useEffect(() => {
    setMusicEnabled(settings.music)
  }, [settings.music])

  // Browsers only allow audio after a gesture: the first tap anywhere starts the workshop radio.
  useEffect(() => {
    const kick = () => {
      startMusic()
      window.removeEventListener('pointerdown', kick)
      window.removeEventListener('keydown', kick)
    }
    window.addEventListener('pointerdown', kick)
    window.addEventListener('keydown', kick)
    return () => {
      window.removeEventListener('pointerdown', kick)
      window.removeEventListener('keydown', kick)
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', settings.reducedMotion)
  }, [settings.reducedMotion])

  if (!hydrated) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background">
        <p className="font-heading text-xl uppercase tracking-widest text-muted-foreground">Loading workshop…</p>
      </main>
    )
  }

  return game ? <GameShell /> : <MainMenu />
}
