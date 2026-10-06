'use client'

import type { BikeSpec } from '@/lib/game/spec'
import type { Geo } from './layout'
import { Bar, Blob, Lathe, Tube, type Mats, type Vec3 } from './prims'

/** One cylinder barrel + head. Local +Y is the bore axis. */
function Cylinder({ mats, finned, r = 0.075, h = 0.2 }: { mats: Mats; finned: boolean; r?: number; h?: number }) {
  const fins = finned ? 8 : 0
  return (
    <group>
      <mesh material={mats.alloyDark} position={[0, h * 0.4, 0]} castShadow>
        <cylinderGeometry args={[r * 0.82, r * 0.86, h * 0.8, 32]} />
      </mesh>
      {Array.from({ length: fins }).map((_, i) => (
        <mesh key={i} material={mats.alloy} position={[0, 0.03 + (i / fins) * h * 0.7, 0]} castShadow>
          <cylinderGeometry args={[r, r, 0.009, 32]} />
        </mesh>
      ))}
      {!finned && (
        <Blob size={[r * 1.9, h * 0.75, r * 1.9]} radius={0.02} material={mats.alloy} position={[0, h * 0.4, 0]} />
      )}
      {/* head + cam cover */}
      <Blob size={[r * 2.1, 0.07, r * 2.1]} radius={0.02} material={mats.alloyDark} position={[0, h * 0.8 + 0.035, 0]} />
      <Blob size={[r * 1.7, 0.04, r * 1.7]} radius={0.015} material={mats.dark} position={[0, h * 0.8 + 0.09, 0]} />
      {/* spark plug cap */}
      <Bar from={[r * 0.6, h * 0.8 + 0.1, 0]} to={[r * 1.2, h * 0.8 + 0.16, 0]} r={0.012} material={mats.black} seg={10} />
    </group>
  )
}

export function Radiator({ mats, geo }: { mats: Mats; geo: Geo }) {
  const [cx, cy] = geo.crank
  return (
    <group position={[cx + 0.3, cy + 0.26, 0]} rotation={[0, 0, -0.18]}>
      <mesh material={mats.radiator} castShadow>
        <boxGeometry args={[0.05, 0.3, 0.34]} />
      </mesh>
      {Array.from({ length: 11 }).map((_, i) => (
        <mesh key={i} material={mats.black} position={[0.027, -0.13 + i * 0.026, 0]}>
          <boxGeometry args={[0.004, 0.006, 0.3]} />
        </mesh>
      ))}
      <mesh material={mats.dark} position={[0, 0.16, 0]}>
        <boxGeometry args={[0.055, 0.03, 0.34]} />
      </mesh>
      <mesh material={mats.dark} position={[0, -0.16, 0]}>
        <boxGeometry args={[0.055, 0.03, 0.34]} />
      </mesh>
      <Tube pts={[[0, 0.14, 0.16], [-0.08, 0.12, 0.17], [-0.2, 0.02, 0.16]]} r={0.014} material={mats.hose} />
      <Tube pts={[[0, -0.14, -0.16], [-0.1, -0.16, -0.17], [-0.22, -0.1, -0.15]]} r={0.014} material={mats.hose} />
    </group>
  )
}

export function Engine({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  const [cx, cy] = geo.crank
  const e = spec.engine
  const finned = e.cooling !== 'liquid'
  const scooter = spec.category === 'scooter'

  if (e.electric) {
    const motorR = e.motorType === 'hub' ? 0.08 : 0.13
    return (
      <group position={[cx, cy, 0]}>
        {/* battery pack */}
        <Blob size={[0.5, 0.34, 0.3]} radius={0.04} material={mats.dark} position={[0.05, 0.28, 0]} />
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i} material={mats.alloyDark} position={[-0.18 + i * 0.07, 0.28, 0.152]}>
            <boxGeometry args={[0.012, 0.3, 0.004]} />
          </mesh>
        ))}
        <mesh material={mats.led} position={[0.2, 0.4, 0.153]}>
          <boxGeometry args={[0.03, 0.01, 0.004]} />
        </mesh>
        {/* motor */}
        <mesh material={mats.alloy} rotation={[Math.PI / 2, 0, 0]} position={[e.motorType === 'hub' ? geo.rx - cx : 0, e.motorType === 'hub' ? geo.rr - cy : 0, 0]} castShadow>
          <cylinderGeometry args={[motorR, motorR, 0.22, 48]} />
        </mesh>
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} material={mats.alloyDark} rotation={[Math.PI / 2, 0, 0]} position={[e.motorType === 'hub' ? geo.rx - cx : 0, e.motorType === 'hub' ? geo.rr - cy : 0, -0.09 + i * 0.03]}>
            <cylinderGeometry args={[motorR + 0.012, motorR + 0.012, 0.006, 48]} />
          </mesh>
        ))}
        {e.motorType === 'dual' && (
          <mesh material={mats.alloy} rotation={[Math.PI / 2, 0, 0]} position={[geo.fx - cx, geo.rf - cy, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.18, 48]} />
          </mesh>
        )}
        <Blob size={[0.16, 0.08, 0.2]} radius={0.02} material={mats.trim} position={[0.3, 0.12, 0]} />
        <Tube pts={[[0.2, 0.16, 0.1], [0.12, 0.1, 0.13], [0.06, 0, 0.13]]} r={0.012} material={mats.hose} />
      </group>
    )
  }

  const cylinders: { pos: Vec3; rot: Vec3; r?: number }[] = []
  const tilt = spec.category === 'sport' ? 0.25 : 0.12
  switch (e.layout) {
    case 'single':
      cylinders.push({ pos: [0.02, 0.12, 0], rot: [0, 0, -tilt], r: scooter ? 0.06 : 0.085 })
      break
    case 'parallel':
      cylinders.push({ pos: [0.02, 0.12, -0.08], rot: [0, 0, -tilt] }, { pos: [0.02, 0.12, 0.08], rot: [0, 0, -tilt] })
      break
    case 'inline3':
      ;[-0.12, 0, 0.12].forEach((z) => cylinders.push({ pos: [0.03, 0.12, z], rot: [0, 0, -tilt - 0.08], r: 0.065 }))
      break
    case 'inline':
      Array.from({ length: e.cylinders }).forEach((_, i) => cylinders.push({ pos: [0.04, 0.12, (i - (e.cylinders - 1) / 2) * 0.1], rot: [0, 0, -tilt - 0.15], r: 0.052 }))
      break
    case 'v': {
      const banks = e.cylinders === 4 ? [-0.07, 0.07] : [0]
      banks.forEach((z) => {
        cylinders.push({ pos: [-0.06, 0.1, z], rot: [0, 0, 0.42], r: e.cylinders === 4 ? 0.06 : 0.08 })
        cylinders.push({ pos: [0.1, 0.1, z], rot: [0, 0, -0.58], r: e.cylinders === 4 ? 0.06 : 0.08 })
      })
      break
    }
    case 'boxer':
      cylinders.push({ pos: [0.06, 0.02, 0.14], rot: [-Math.PI / 2 + 0.05, 0, 0] }, { pos: [0.06, 0.02, -0.14], rot: [Math.PI / 2 - 0.05, 0, 0] })
      break
  }

  const caseW = e.layout === 'inline' ? Math.min(0.44, 0.12 + e.cylinders * 0.09) : e.layout === 'inline3' ? 0.4 : e.layout === 'boxer' ? 0.3 : 0.36
  return (
    <group position={[cx, cy, 0]} scale={scooter ? 0.72 : 1}>
      {/* crankcase */}
      <Blob size={[0.42, 0.24, caseW]} radius={0.035} material={mats.alloy} position={[0, 0, 0]} />
      {/* gearbox hump */}
      <Blob size={[0.24, 0.18, caseW * 0.88]} radius={0.035} material={mats.alloy} position={[-0.2, -0.01, 0]} />
      {/* side covers */}
      <Lathe profile={[[0, 0], [0.12, 0], [0.13, 0.02], [0.1, 0.035], [0, 0.04]]} material={e.layout === 'v' || spec.category === 'cruiser' ? mats.chrome : mats.alloyDark} position={[0.06, -0.02, caseW / 2]} rotation={[Math.PI / 2, 0, 0]} />
      <Lathe profile={[[0, 0], [0.1, 0], [0.11, 0.02], [0.08, 0.035], [0, 0.04]]} material={mats.alloyDark} position={[-0.2, -0.02, caseW / 2]} rotation={[Math.PI / 2, 0, 0]} />
      <Lathe profile={[[0, 0], [0.14, 0], [0.15, 0.02], [0.12, 0.035], [0, 0.04]]} material={mats.alloyDark} position={[-0.12, -0.02, -caseW / 2]} rotation={[-Math.PI / 2, 0, 0]} />
      {/* sump */}
      <Blob size={[0.3, 0.08, caseW * 0.7]} radius={0.03} material={mats.alloyDark} position={[0.02, -0.18, 0]} />
      {cylinders.map((c, i) => (
        <group key={i} position={c.pos} rotation={c.rot}>
          <Cylinder mats={mats} finned={finned} r={c.r} h={e.layout === 'inline' ? 0.15 : 0.17} />
        </group>
      ))}
      {/* carb / throttle bodies behind the cylinders */}
      {cylinders.slice(0, Math.min(2, cylinders.length)).map((c, i) => (
        <mesh key={i} material={mats.alloyDark} position={[c.pos[0] - 0.13, c.pos[1] + 0.12, c.pos[2]]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 0.08, 24]} />
        </mesh>
      ))}
      {e.cooling === 'oil' && <Blob size={[0.03, 0.09, 0.2]} radius={0.01} material={mats.radiator} position={[0.3, 0.18, 0]} />}
      {e.cooling === 'liquid' && !scooter && <Radiator mats={mats} geo={{ ...geo, crank: [0, 0, 0] }} />}
      {/* front sprocket cover */}
      <Blob size={[0.1, 0.1, 0.03]} radius={0.02} material={mats.dark} position={[-0.3, 0.02, -caseW / 2 - 0.01]} />
    </group>
  )
}

export function Exhaust({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  if (spec.engine.electric) return null
  const [cx, cy] = geo.crank
  const t = spec.exhaust
  const pipeMat = t === 'titanium' ? mats.titanium : t === 'stock' ? mats.alloyDark : mats.chrome
  const canMat = t === 'titanium' ? mats.titanium : t === 'slipon' ? mats.carbon : t === 'stock' ? mats.black : mats.chrome
  const n = spec.engine.cylinders
  const layout = spec.engine.layout
  const scooter = spec.category === 'scooter'
  const low = cy - 0.24
  const tail: Vec3 = [geo.rx - 0.05, geo.seatY - 0.08, 0]

  // header starting points at each exhaust port (front of the cylinders)
  const ports: Vec3[] = []
  if (layout === 'boxer') ports.push([cx + 0.1, cy - 0.02, 0.26], [cx + 0.1, cy - 0.02, -0.26])
  else if (layout === 'v') ports.push([cx + 0.22, cy + 0.2, 0.09], [cx - 0.16, cy + 0.14, 0.09])
  else if (layout === 'single') ports.push([cx + 0.1, cy + 0.26, scooter ? 0.08 : 0.05])
  else if (layout === 'parallel') ports.push([cx + 0.1, cy + 0.26, -0.08], [cx + 0.1, cy + 0.26, 0.08])
  else {
    const k = layout === 'inline3' ? 3 : n
    for (let i = 0; i < k; i++) ports.push([cx + 0.12, cy + 0.26, (i - (k - 1) / 2) * (layout === 'inline3' ? 0.12 : 0.1)])
  }

  const twoSided = t === 'twin' || (t === 'megaphone' && ports.length > 1) || layout === 'boxer'
  const collector: Vec3 = [cx - 0.1, low, 0.14]
  const collectorL: Vec3 = [cx - 0.1, low, -0.14]

  const canisters: { pos: Vec3; rot: Vec3; len: number; r: number; flare: number }[] = []
  if (t === 'underseat') {
    // rotated past pi so the cans run backwards and slightly up, exiting under the tail
    canisters.push({ pos: [tail[0] + 0.06, tail[1] - 0.02, 0.07], rot: [0, 0, Math.PI - 0.18], len: 0.3, r: 0.045, flare: 1 })
    canisters.push({ pos: [tail[0] + 0.06, tail[1] - 0.02, -0.07], rot: [0, 0, Math.PI - 0.18], len: 0.3, r: 0.045, flare: 1 })
  } else if (t === 'megaphone') {
    const sides = twoSided ? [1, -1] : [1]
    sides.forEach((s) => canisters.push({ pos: [geo.rx + 0.1, low + 0.1, s * 0.17], rot: [0, 0, 0.22], len: 0.46, r: 0.028, flare: 2.6 }))
  } else if (t === 'twin') {
    ;[1, -1].forEach((s) => canisters.push({ pos: [geo.rx + 0.05, low + 0.08, s * 0.17], rot: [0, 0, 0.1], len: 0.5, r: 0.05, flare: 1.05 }))
  } else if (t === 'slipon' || t === 'titanium') {
    canisters.push({ pos: [geo.rx + 0.1, low + 0.2, 0.18], rot: [0, 0, 0.5], len: 0.34, r: 0.052, flare: 1 })
  } else if (t === 'full') {
    canisters.push({ pos: [geo.rx + 0.05, low + 0.14, 0.17], rot: [0, 0, 0.32], len: 0.44, r: 0.055, flare: 1 })
  } else {
    canisters.push({ pos: [geo.rx + 0.05, low + 0.06, 0.16], rot: [0, 0, 0.1], len: 0.5, r: 0.058, flare: 1 })
  }

  const headerR = scooter ? 0.016 : 0.022
  return (
    <group>
      {ports.map((p, i) => {
        const right = twoSided ? (i % 2 === 0 ? 1 : -1) : 1
        const end = t === 'underseat' ? ([tail[0] + 0.06, tail[1] - 0.02, right * 0.07] as Vec3) : right === 1 ? collector : collectorL
        const bend: Vec3[] =
          layout === 'boxer'
            ? [p, [p[0] + 0.1, p[1] - 0.14, p[2] * 0.7], [p[0] - 0.1, low, p[2] * 0.6], end]
            : t === 'underseat'
              ? [p, [p[0] + 0.1, p[1] - 0.2, right * 0.1], [cx + 0.05, low, right * 0.1], [geo.pivot[0], low + 0.02, right * 0.09], [geo.pivot[0] - 0.2, geo.seatY - 0.26, right * 0.08], end]
              : [p, [p[0] + 0.12, p[1] - 0.12, p[2] * 0.9 + right * 0.04], [p[0] + 0.1, low + 0.04, right * 0.13], end]
        return <Tube key={i} pts={bend} r={headerR} material={pipeMat} seg={40} />
      })}
      {t !== 'underseat' && (
        <>
          <Tube pts={[collector, [geo.pivot[0], low - 0.01, 0.15], canisters[0].pos]} r={headerR * 1.25} material={pipeMat} seg={24} />
          {twoSided && <Tube pts={[collectorL, [geo.pivot[0], low - 0.01, -0.15], canisters[canisters.length - 1].pos]} r={headerR * 1.25} material={pipeMat} seg={24} />}
        </>
      )}
      {canisters.map((c, i) => (
        <group key={i} position={c.pos} rotation={c.rot}>
          <mesh material={canMat} rotation={[0, 0, -Math.PI / 2]} position={[c.len / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[c.r * c.flare, c.r, c.len, 48]} />
          </mesh>
          <mesh material={mats.black} rotation={[0, 0, -Math.PI / 2]} position={[c.len - 0.004, 0, 0]}>
            <cylinderGeometry args={[c.r * c.flare * 0.85, c.r * c.flare * 0.85, 0.01, 32]} />
          </mesh>
          {(t === 'slipon' || t === 'titanium' || t === 'full') && (
            <mesh material={mats.alloy} rotation={[0, 0, -Math.PI / 2]} position={[c.len - 0.02, 0, 0]}>
              <cylinderGeometry args={[c.r * 1.08, c.r * 1.08, 0.03, 48]} />
            </mesh>
          )}
          {t === 'stock' && (
            <mesh material={mats.chrome} position={[c.len * 0.45, 0.04, 0]}>
              <boxGeometry args={[c.len * 0.6, 0.012, c.r * 2.2]} />
            </mesh>
          )}
          {/* hanger strap to the subframe */}
          {t !== 'underseat' && <Bar from={[c.len * 0.55, 0, 0]} to={[c.len * 0.55, 0.16, 0]} r={0.008} material={mats.dark} seg={8} />}
        </group>
      ))}
    </group>
  )
}
