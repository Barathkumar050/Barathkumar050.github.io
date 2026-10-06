'use client'

import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

import { FULL_BUILD, type BikeSpec } from '@/lib/game/spec'

const Bike3D = dynamic(() => import('@/components/game/design/bike-3d').then((m) => m.Bike3D), { ssr: false })

function Preview() {
  const q = useSearchParams()
  const g = (k: string, d: string) => q.get(k) ?? d
  const spec: BikeSpec = {
    category: g('category', 'cafe') as BikeSpec['category'],
    paint: g('paint', '#f4f4f0'),
    accent: g('accent', '#1d4ed8'),
    finish: g('finish', 'gloss') as BikeSpec['finish'],
    fairing: g('fairing', 'none') as BikeSpec['fairing'],
    exhaust: g('exhaust', 'megaphone') as BikeSpec['exhaust'],
    wheels: g('wheels', 'spoke') as BikeSpec['wheels'],
    tires: g('tires', 'commuter') as BikeSpec['tires'],
    frame: g('frame', 'doublecradle') as BikeSpec['frame'],
    frameMaterial: g('frameMaterial', 'steel') as BikeSpec['frameMaterial'],
    fork: g('fork', 'telescopic') as BikeSpec['fork'],
    shock: g('shock', 'dual') as BikeSpec['shock'],
    frontBrake: g('frontBrake', 'single') as BikeSpec['frontBrake'],
    rearDisc: g('rearDisc', '0') === '1',
    electronics: g('electronics', '').split(',').filter(Boolean),
    quality: 3,
    engine: {
      layout: g('layout', 'parallel') as BikeSpec['engine']['layout'],
      cylinders: Number(g('cyl', '2')),
      cooling: g('cooling', 'air') as BikeSpec['engine']['cooling'],
      electric: g('electric', '0') === '1',
      motorType: 'mid',
    },
  }
  return <Bike3D spec={spec} stage={Number(g('stage', String(FULL_BUILD)))} autoRotate={g('rotate', '0') === '1'} className="h-dvh w-full" />
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Preview />
    </Suspense>
  )
}
