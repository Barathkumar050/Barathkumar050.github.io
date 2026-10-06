import type { BikeCategory, BikeDesign, Cooling, EngineDesign, EngineLayout, ExhaustType, Fairing, Finish, ForkType, FrameMaterial, FrameType, FrontBrake, ShockType, TireType, WheelType } from './types'

/** Order in which the 3D stage assembles a motorcycle, CCT-style. */
export const BUILD_STAGES = ['engine', 'exhaust', 'chassis', 'suspension', 'brakes', 'wheels', 'body', 'electronics', 'paint'] as const
export type BuildStage = (typeof BUILD_STAGES)[number]
export const FULL_BUILD = BUILD_STAGES.length - 1

export interface BikeSpec {
  category: BikeCategory
  paint: string
  accent: string
  finish: Finish
  fairing: Fairing
  exhaust: ExhaustType
  wheels: WheelType
  tires: TireType
  frame: FrameType
  frameMaterial: FrameMaterial
  fork: ForkType
  shock: ShockType
  frontBrake: FrontBrake
  rearDisc: boolean
  electronics: string[]
  quality: number
  engine: { layout: EngineLayout; cylinders: number; cooling: Cooling; electric: boolean; motorType?: string }
}

export function bikeToSpec(b: Pick<BikeDesign, 'category' | 'paint' | 'accent' | 'finish' | 'fairing' | 'wheels' | 'tires' | 'frame' | 'frameMaterial' | 'fork' | 'shock' | 'frontBrake' | 'rearDisc' | 'electronics' | 'quality'> & { exhaust?: ExhaustType }, engine?: EngineDesign): BikeSpec {
  return {
    category: b.category,
    paint: b.paint,
    accent: b.accent,
    finish: b.finish,
    fairing: b.fairing,
    exhaust: b.exhaust ?? 'stock',
    wheels: b.wheels,
    tires: b.tires,
    frame: b.frame,
    frameMaterial: b.frameMaterial,
    fork: b.fork,
    shock: b.shock,
    frontBrake: b.frontBrake,
    rearDisc: b.rearDisc,
    electronics: b.electronics,
    quality: b.quality,
    engine: {
      layout: engine?.layout ?? 'single',
      cylinders: engine?.cylinders ?? 1,
      cooling: engine?.cooling ?? 'air',
      electric: engine?.type === 'electric',
      motorType: engine?.motorType,
    },
  }
}
