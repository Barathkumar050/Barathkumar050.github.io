'use client'

import type { BikeSpec } from '@/lib/game/spec'
import type { Geo } from './layout'
import { Bar, Blob, Coil, Panel, Tube, type Mats, type Vec3 } from './prims'

export function Frame({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  const [hx, hy] = geo.head
  const [px, py] = geo.pivot
  const [cx, cy] = geo.crank
  const tubeR = spec.frameMaterial === 'steel' ? 0.02 : 0.024
  const headTop: Vec3 = [hx, hy, 0]
  const headBot: Vec3 = [hx + (Math.tan(geo.rake) * 0.16), hy - 0.16, 0]
  const seatFront: Vec3 = [px - 0.02, geo.seatY - 0.06, 0]
  const tailEnd: Vec3 = [geo.rx - 0.08, geo.seatY - 0.02, 0]
  const scooter = spec.category === 'scooter'

  const subframe = (
    <>
      {[1, -1].map((s) => (
        <Tube key={`sub-${s}`} pts={[[px - 0.02, py + 0.3, s * 0.11], [px - 0.2, geo.seatY - 0.1, s * 0.11], [tailEnd[0], tailEnd[1] - 0.02, s * 0.09]]} r={tubeR * 0.8} material={mats.frame} seg={16} />
      ))}
      {[1, -1].map((s) => (
        <Bar key={`stay-${s}`} from={[px + 0.02, py + 0.02, s * 0.11]} to={[px - 0.22, geo.seatY - 0.11, s * 0.11]} r={tubeR * 0.75} material={mats.frame} />
      ))}
      <Bar from={[tailEnd[0], tailEnd[1] - 0.02, 0.09]} to={[tailEnd[0], tailEnd[1] - 0.02, -0.09]} r={tubeR * 0.7} material={mats.frame} />
    </>
  )

  const pivotPlates = [1, -1].map((s) => (
    <Blob key={s} size={[0.14, 0.26, 0.03]} radius={0.04} material={mats.frame} position={[px, py + 0.04, s * 0.11]} />
  ))

  if (scooter) {
    return (
      <group>
        <Tube pts={[headTop, [hx - 0.05, hy - 0.3, 0], [hx - 0.1, 0.32, 0], [px + 0.2, 0.3, 0], [px, 0.34, 0], [px - 0.2, 0.5, 0], tailEnd]} r={0.03} material={mats.frame} seg={36} />
        {pivotPlates}
      </group>
    )
  }

  switch (spec.frame) {
    case 'trellis':
      return (
        <group>
          {[1, -1].map((s) => {
            const top: Vec3[] = [headTop, [hx - 0.25, hy - 0.04, s * 0.1], seatFront]
            const bottom: Vec3[] = [headBot, [hx - 0.2, hy - 0.28, s * 0.14], [px + 0.02, py + 0.2, s * 0.12]]
            return (
              <group key={s}>
                <Tube pts={top} r={tubeR * 0.75} material={mats.frame} seg={16} />
                <Tube pts={bottom} r={tubeR * 0.75} material={mats.frame} seg={16} />
                {[0.15, 0.4, 0.65, 0.9].map((t, i) => {
                  const a: Vec3 = [hx - 0.25 * t * 2.4 + 0.02, hy - 0.04 - t * (hy - geo.seatY), s * 0.1]
                  const b: Vec3 = [hx + 0.03 - 0.5 * (i % 2 === 0 ? t + 0.1 : t), hy - 0.28 - t * 0.25, s * 0.13]
                  return <Bar key={i} from={a} to={b} r={tubeR * 0.55} material={mats.frame} />
                })}
              </group>
            )
          })}
          <Bar from={headTop} to={headBot} r={0.045} material={mats.frame} />
          {pivotPlates}
          {subframe}
        </group>
      )
    case 'twinspar':
    case 'perimeter': {
      const beam: [number, number][] = spec.frame === 'twinspar'
        ? [[hx - 0.02, hy - 0.02], [hx - 0.1, hy + 0.0], [px - 0.03, py + 0.2], [px - 0.02, py - 0.1], [px + 0.1, py - 0.1], [px + 0.12, py + 0.12], [hx - 0.08, hy - 0.2]]
        : [[hx - 0.02, hy - 0.02], [hx - 0.12, hy - 0.08], [px - 0.03, py + 0.14], [px - 0.02, py - 0.08], [px + 0.1, py - 0.08], [px + 0.1, py + 0.06], [hx - 0.06, hy - 0.22]]
      return (
        <group>
          {[1, -1].map((s) => (
            <Panel key={s} outline={beam} depth={spec.frame === 'twinspar' ? 0.055 : 0.04} material={mats.frame} position={[0, 0, s * 0.17]} />
          ))}
          <Bar from={headTop} to={headBot} r={0.05} material={mats.frame} />
          <Bar from={[hx - 0.08, hy - 0.08, 0.17]} to={[hx - 0.08, hy - 0.08, -0.17]} r={0.03} material={mats.frame} />
          {subframe}
        </group>
      )
    }
    case 'monocoque':
      return (
        <group>
          <Blob size={[hx - px + 0.14, 0.22, 0.3]} radius={0.08} material={mats.frame} position={[(hx + px) / 2 - 0.02, hy - 0.12 - (hy - geo.seatY) * 0.3, 0]} rotation={[0, 0, -0.12]} />
          <Bar from={headTop} to={headBot} r={0.05} material={mats.frame} />
          {pivotPlates}
          {subframe}
        </group>
      )
    case 'backbone':
      return (
        <group>
          <Tube pts={[headTop, [hx - 0.2, hy - 0.06, 0], [px - 0.02, geo.seatY - 0.08, 0], [px, py + 0.1, 0]]} r={0.04} material={mats.frame} seg={24} />
          <Bar from={headTop} to={headBot} r={0.045} material={mats.frame} />
          <Bar from={[cx + 0.1, cy + 0.08, 0]} to={headBot} r={tubeR * 0.7} material={mats.frame} />
          {pivotPlates}
          {subframe}
        </group>
      )
    case 'doublecradle':
    case 'cradle':
    default: {
      const dbl = spec.frame === 'doublecradle'
      const downs = dbl ? [0.09, -0.09] : [0]
      return (
        <group>
          {[1, -1].map((s) => (
            <Tube key={s} pts={[headTop, [hx - 0.18, hy - 0.04, s * 0.09], seatFront[0] > px ? seatFront : [px - 0.02, geo.seatY - 0.06, s * 0.1]]} r={tubeR} material={mats.frame} seg={16} />
          ))}
          {downs.map((z) => (
            <Tube key={z} pts={[headBot, [hx - 0.02, cy - 0.1, z], [cx + 0.1, cy - 0.3, z], [px - 0.02, cy - 0.3, z], [px, py - 0.08, z]]} r={tubeR} material={mats.frame} seg={28} />
          ))}
          <Bar from={headTop} to={headBot} r={0.045} material={mats.frame} />
          <Bar from={[px - 0.02, cy - 0.3, 0.09]} to={[px - 0.02, cy - 0.3, -0.09]} r={tubeR * 0.7} material={mats.frame} />
          {pivotPlates}
          {subframe}
        </group>
      )
    }
  }
}

export function Swingarm({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  const [px, py] = geo.pivot
  const axle: Vec3 = [geo.rx, geo.rr, 0]
  const alu = spec.frameMaterial !== 'steel'
  const single = spec.category === 'sport' && spec.frameMaterial === 'carbon'
  const mat = alu ? mats.alloy : mats.frame
  return (
    <group>
      {(single ? [1] : [1, -1]).map((s) => (
        <group key={s}>
          {alu ? (
            <Panel outline={[[px, py + 0.05], [px, py - 0.05], [axle[0] + 0.02, axle[1] - 0.03], [axle[0] + 0.02, axle[1] + 0.03], [px + 0.3, py + 0.06]]} depth={single ? 0.09 : 0.045} material={mat} position={[0, 0, s * 0.13]} bevel={0.008} />
          ) : (
            <Bar from={[px, py, s * 0.13]} to={[axle[0], axle[1], s * 0.13]} r={0.018} material={mat} />
          )}
        </group>
      ))}
      <Bar from={[px + 0.12, py - 0.01, 0.13]} to={[px + 0.12, py - 0.01, -0.13]} r={0.02} material={mat} />
      <Bar from={[px, py, 0.16]} to={[px, py, -0.16]} r={0.025} material={mats.chrome} />
      {/* chain and sprockets */}
      <mesh material={mats.alloyDark} rotation={[Math.PI / 2, 0, 0]} position={[axle[0], axle[1], -0.14]}>
        <cylinderGeometry args={[0.1, 0.1, 0.01, 48]} />
      </mesh>
      {spec.engine.layout === 'boxer' ? (
        <Bar from={[px + 0.05, py - 0.02, 0.12]} to={[axle[0], axle[1], 0.12]} r={0.03} material={mats.alloy} />
      ) : (
        <>
          <Bar from={[px - 0.1, py + 0.06, -0.14]} to={[axle[0], axle[1] + 0.09, -0.14]} r={0.009} material={mats.dark} seg={6} />
          <Bar from={[px - 0.1, py - 0.05, -0.14]} to={[axle[0], axle[1] - 0.09, -0.14]} r={0.009} material={mats.dark} seg={6} />
        </>
      )}
      {/* footpegs */}
      {[1, -1].map((s) => (
        <Bar key={s} from={[px + 0.04, py - 0.1, s * 0.14]} to={[px + 0.04, py - 0.1, s * 0.26]} r={0.014} material={mats.rubber} />
      ))}
    </group>
  )
}

export function RearSuspension({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  const [px, py] = geo.pivot
  const top: Vec3 = [px - 0.14, geo.seatY - 0.1, 0]
  if (spec.shock === 'dual') {
    return (
      <group>
        {[1, -1].map((s) => {
          const a: Vec3 = [geo.rx + 0.03, geo.rr + 0.04, s * 0.17]
          const b: Vec3 = [geo.rx + 0.08, geo.seatY - 0.06, s * 0.15]
          return (
            <group key={s}>
              <Bar from={a} to={b} r={0.016} material={mats.chrome} />
              <Coil from={[a[0] + 0.012, a[1] + 0.06, a[2]]} to={[b[0] - 0.02, b[1] - 0.08, b[2]]} coilR={0.034} turns={8} material={mats.chrome} />
              <Bar from={[a[0] + 0.02, a[1] + 0.09, a[2]]} to={[a[0] + 0.03, a[1] + 0.13, a[2]]} r={0.038} material={mats.trim} />
            </group>
          )
        })}
      </group>
    )
  }
  const bottom: Vec3 = [px + 0.12, py - 0.04, 0]
  const semi = spec.shock === 'semiactive'
  return (
    <group>
      <Bar from={bottom} to={top} r={0.022} material={semi ? mats.gold : mats.chrome} />
      <Coil from={[bottom[0] - 0.02, bottom[1] + 0.07, 0]} to={[top[0] + 0.02, top[1] - 0.05, 0]} coilR={0.045} turns={7} wireR={0.011} material={spec.shock === 'linkage' || semi ? mats.trim : mats.chrome} />
      <Bar from={[top[0] + 0.01, top[1] - 0.03, 0]} to={[top[0] + 0.03, top[1] - 0.1, 0]} r={0.05} material={mats.dark} />
      {(spec.shock === 'linkage' || semi) && (
        <>
          <Bar from={bottom} to={[px + 0.02, py - 0.14, 0]} r={0.012} material={mats.alloy} />
          <Bar from={[px + 0.02, py - 0.14, 0.05]} to={[px + 0.12, py - 0.02, 0.05]} r={0.01} material={mats.alloy} />
          <Bar from={[px + 0.02, py - 0.14, -0.05]} to={[px + 0.12, py - 0.02, -0.05]} r={0.01} material={mats.alloy} />
        </>
      )}
      {semi && (
        <>
          <Bar from={[top[0] - 0.08, top[1] - 0.04, 0.06]} to={[top[0] - 0.08, top[1] - 0.16, 0.06]} r={0.028} material={mats.gold} />
          <Tube pts={[[top[0] - 0.08, top[1] - 0.04, 0.06], [top[0] - 0.04, top[1] - 0.02, 0.04], top]} r={0.007} material={mats.hose} />
        </>
      )}
    </group>
  )
}

export function Forks({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  const usd = spec.fork === 'usd' || spec.fork === 'semiactive'
  const L = geo.forkLen
  const w = spec.category === 'offroad' || spec.category === 'adventure' ? 0.12 : 0.105
  const upperR = usd ? 0.028 : 0.019
  const lowerR = usd ? 0.021 : 0.026
  const upperMat = usd ? (spec.fork === 'semiactive' ? mats.gold : mats.alloy) : mats.chrome
  const lowerMat = usd ? mats.dark : spec.fork === 'cartridge' ? mats.alloy : mats.dark
  const split = usd ? 0.5 : 0.45
  const scooter = spec.category === 'scooter'
  return (
    <group position={geo.head} rotation={[0, 0, geo.rake]}>
      {/* steering stem */}
      <Bar from={[0, 0.03, 0]} to={[0, -0.2, 0]} r={0.02} material={mats.dark} />
      {/* triple clamps */}
      <Blob size={[0.07, 0.03, w * 2 + 0.07]} radius={0.012} material={mats.alloy} position={[0, 0.01, 0]} />
      <Blob size={[0.08, 0.035, w * 2 + 0.08]} radius={0.012} material={mats.alloy} position={[0, -0.17, 0]} />
      {[1, -1].map((s) => (
        <group key={s}>
          <Bar from={[0, 0.08, s * w]} to={[0, -L * split, s * w]} r={upperR} material={upperMat} />
          <Bar from={[0, -L * split + 0.02, s * w]} to={[0, -L, s * w]} r={lowerR} material={lowerMat} />
          {usd && <Bar from={[0, 0.06, s * w]} to={[0, 0.09, s * w]} r={upperR * 1.05} material={mats.trim} />}
          {spec.fork === 'cartridge' && <Bar from={[0, 0.08, s * w]} to={[0, 0.1, s * w]} r={upperR * 1.3} material={mats.gold} />}
          {!usd && !scooter && <Coil from={[0, -L * split - 0.1, s * w]} to={[0, -L * split + 0.1, s * w]} coilR={lowerR + 0.006} turns={6} wireR={0.006} material={mats.rubber} />}
          {/* axle clamp */}
          <Blob size={[0.07, 0.07, 0.05]} radius={0.015} material={lowerMat} position={[0, -L, s * w]} />
          {/* caliper mount */}
          {spec.frontBrake !== 'drum' && <Bar from={[0, -L + 0.06, s * w]} to={[-0.06, -L + 0.2, s * w * 0.8]} r={0.012} material={lowerMat} />}
        </group>
      ))}
      {spec.fork === 'semiactive' && (
        <>
          <Blob size={[0.05, 0.05, 0.04]} radius={0.01} material={mats.black} position={[-0.04, 0.12, w]} />
          <Tube pts={[[-0.04, 0.12, w], [-0.08, 0.05, w * 0.6], [-0.1, -0.1, 0.02]]} r={0.005} material={mats.hose} />
        </>
      )}
      <Bar from={[0, -L, w + 0.03]} to={[0, -L, -w - 0.03]} r={0.016} material={mats.chrome} />
    </group>
  )
}
