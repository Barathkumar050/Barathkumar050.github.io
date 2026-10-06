'use client'

import { useMemo } from 'react'

import type { FrontBrake, TireType, WheelType } from '@/lib/game/types'
import { Bar, type Mats, type Vec3 } from './prims'

export function Tyre({ r, tube, type, width = 1, mats }: { r: number; tube: number; type: TireType; width?: number; mats: Mats }) {
  const knobs = useMemo(() => {
    if (type !== 'offroad') return []
    const out: { a: number; row: number }[] = []
    for (let i = 0; i < 26; i++) for (let row = -1; row <= 1; row++) out.push({ a: (i / 26) * Math.PI * 2 + row * 0.08, row })
    return out
  }, [type])
  const slick = type === 'track'
  return (
    <group scale={[1, 1, width]}>
      <mesh material={mats.rubber} castShadow receiveShadow>
        <torusGeometry args={[r - tube, tube, 28, 96]} />
      </mesh>
      {/* sidewall rings give the tyre a readable profile */}
      <mesh material={mats.rubberSide} position={[0, 0, tube * 0.72]}>
        <torusGeometry args={[r - tube * 1.15, tube * 0.3, 12, 96]} />
      </mesh>
      <mesh material={mats.rubberSide} position={[0, 0, -tube * 0.72]}>
        <torusGeometry args={[r - tube * 1.15, tube * 0.3, 12, 96]} />
      </mesh>
      {!slick &&
        type !== 'offroad' &&
        Array.from({ length: type === 'sport' ? 10 : 18 }).map((_, i) => {
          const n = type === 'sport' ? 10 : 18
          const a = (i / n) * Math.PI * 2
          return <Bar key={i} from={[Math.cos(a) * (r - 0.002), Math.sin(a) * (r - 0.002), -tube * 0.6]} to={[Math.cos(a + 0.12) * (r - 0.002), Math.sin(a + 0.12) * (r - 0.002), tube * 0.6]} r={0.006} material={mats.black} seg={6} />
        })}
      {knobs.map(({ a, row }, i) => (
        <mesh key={i} material={mats.rubber} position={[Math.cos(a) * r, Math.sin(a) * r, row * tube * 0.55]} rotation={[0, 0, a]}>
          <boxGeometry args={[0.03, 0.045, 0.045]} />
        </mesh>
      ))}
    </group>
  )
}

export function Rim({ r, type, mats, wide = false }: { r: number; type: WheelType; mats: Mats; wide?: boolean }) {
  const rimR = r - 0.02
  const hubW = wide ? 0.16 : 0.13
  const rimW = wide ? 0.13 : 0.1
  const mat = type === 'carbon' ? mats.carbon : type === 'steel' ? mats.alloyDark : type === 'spoke' ? mats.chrome : mats.alloy
  const spokes = useMemo(() => {
    const out: { from: Vec3; to: Vec3 }[] = []
    if (type !== 'spoke') return out
    const n = 36
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const side = i % 2 === 0 ? 1 : -1
      const lead = (i % 4 < 2 ? 1 : -1) * 0.45
      out.push({ from: [Math.cos(a) * 0.055, Math.sin(a) * 0.055, side * 0.05], to: [Math.cos(a + lead) * (rimR - 0.012), Math.sin(a + lead) * (rimR - 0.012), side * 0.02] })
    }
    return out
  }, [type, rimR])
  const castArms = type === 'alloy' ? 6 : type === 'forged' ? 10 : type === 'carbon' ? 5 : 0
  return (
    <group>
      {/* rim well */}
      <mesh material={mat} castShadow>
        <torusGeometry args={[rimR, 0.018, 14, 96]} />
      </mesh>
      <mesh material={mat} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[rimR, rimR, rimW, 96, 1, true]} />
      </mesh>
      {/* hub */}
      <mesh material={type === 'spoke' ? mats.alloy : mat} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, hubW, 48]} />
      </mesh>
      <mesh material={mats.chrome} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, hubW + 0.08, 24]} />
      </mesh>
      {type === 'spoke' && (
        <>
          <mesh material={mats.alloy} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.05]}>
            <cylinderGeometry args={[0.07, 0.07, 0.012, 48]} />
          </mesh>
          <mesh material={mats.alloy} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.05]}>
            <cylinderGeometry args={[0.07, 0.07, 0.012, 48]} />
          </mesh>
        </>
      )}
      {spokes.map((s, i) => (
        <Bar key={i} from={s.from} to={s.to} r={0.0035} material={mats.chrome} seg={6} />
      ))}
      {type === 'steel' && (
        <mesh material={mat} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[rimR - 0.01, rimR - 0.01, 0.03, 96]} />
        </mesh>
      )}
      {type === 'steel' &&
        Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2
          return (
            <mesh key={i} material={mats.black} position={[Math.cos(a) * (rimR * 0.58), Math.sin(a) * (rimR * 0.58), 0]} rotation={[Math.PI / 2, 0, a]}>
              <cylinderGeometry args={[0.028, 0.028, 0.034, 24]} />
            </mesh>
          )
        })}
      {castArms > 0 &&
        Array.from({ length: castArms }).map((_, i) => {
          const a = (i / castArms) * Math.PI * 2
          const len = rimR - 0.05
          const w = type === 'carbon' ? 0.07 : type === 'forged' ? 0.022 : 0.045
          return (
            <group key={i} rotation={[0, 0, a]}>
              <mesh material={mat} position={[len / 2 + 0.03, 0, 0]} castShadow>
                <boxGeometry args={[len, w, type === 'forged' ? 0.03 : 0.045]} />
              </mesh>
              {type === 'alloy' && (
                <mesh material={mat} position={[len * 0.78, 0, 0]} rotation={[0, 0, 0.35]}>
                  <boxGeometry args={[len * 0.45, w * 0.8, 0.04]} />
                </mesh>
              )}
              {type === 'alloy' && (
                <mesh material={mat} position={[len * 0.78, 0, 0]} rotation={[0, 0, -0.35]}>
                  <boxGeometry args={[len * 0.45, w * 0.8, 0.04]} />
                </mesh>
              )}
            </group>
          )
        })}
    </group>
  )
}

export function Disc({ r, side, mats, big = false }: { r: number; side: 1 | -1; mats: Mats; big?: boolean }) {
  const R = big ? 0.2 : 0.18
  return (
    <group position={[0, 0, side * 0.085]}>
      <mesh material={mats.disc} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[Math.min(R, r - 0.11), Math.min(R, r - 0.11), 0.007, 96]} />
      </mesh>
      <mesh material={mats.discCarrier} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.012, 48]} />
      </mesh>
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2
        const rr = Math.min(R, r - 0.11) - 0.035
        return (
          <mesh key={i} material={mats.black} position={[Math.cos(a) * rr, Math.sin(a) * rr, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.01, 10]} />
          </mesh>
        )
      })}
    </group>
  )
}

export function Caliper({ r, side, mats, radial = false, color }: { r: number; side: 1 | -1; mats: Mats; radial?: boolean; color: 'gold' | 'dark' | 'trim' }) {
  const mat = color === 'gold' ? mats.gold : color === 'trim' ? mats.trim : mats.dark
  const rr = Math.min(0.185, r - 0.105)
  // sits on the trailing side of the disc, slightly behind the fork leg
  const a = Math.PI * 0.72
  return (
    <group position={[Math.cos(a) * (rr - 0.02), Math.sin(a) * (rr - 0.02), side * 0.085]} rotation={[0, 0, a]}>
      <mesh material={mat} castShadow>
        <boxGeometry args={[radial ? 0.07 : 0.06, radial ? 0.12 : 0.09, 0.05]} />
      </mesh>
      {radial && (
        <mesh material={mat} position={[-0.03, 0, 0]}>
          <boxGeometry args={[0.03, 0.1, 0.04]} />
        </mesh>
      )}
    </group>
  )
}

export function Drum({ mats, side }: { mats: Mats; side: 1 | -1 }) {
  return (
    <group position={[0, 0, side * 0.03]}>
      <mesh material={mats.alloy} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.095, 0.09, 64]} />
      </mesh>
      <mesh material={mats.alloyDark} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, side * 0.05]}>
        <cylinderGeometry args={[0.085, 0.085, 0.01, 48]} />
      </mesh>
      <mesh material={mats.dark} position={[-0.09, 0.02, side * 0.06]} rotation={[0, 0, 0.6]}>
        <boxGeometry args={[0.012, 0.09, 0.012]} />
      </mesh>
    </group>
  )
}

export function FrontBrakes({ r, type, mats }: { r: number; type: FrontBrake; mats: Mats }) {
  if (type === 'drum') return <Drum mats={mats} side={1} />
  const twin = type !== 'single'
  const radial = type === 'radial' || type === 'monoblock'
  const big = type === 'monoblock'
  const color = type === 'monoblock' ? 'gold' : type === 'radial' ? 'trim' : 'dark'
  return (
    <>
      <Disc r={r} side={1} mats={mats} big={big} />
      <Caliper r={r} side={1} mats={mats} radial={radial} color={color} />
      {twin && <Disc r={r} side={-1} mats={mats} big={big} />}
      {twin && <Caliper r={r} side={-1} mats={mats} radial={radial} color={color} />}
    </>
  )
}
