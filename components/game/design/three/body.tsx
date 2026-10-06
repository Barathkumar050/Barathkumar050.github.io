'use client'

import type { BikeSpec } from '@/lib/game/spec'
import type { Geo } from './layout'
import { Arc, Bar, Blob, Lathe, Panel, Tube, type Mats, type Vec3 } from './prims'

export function Tank({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  const c = spec.category
  const [hx, hy] = geo.head
  const [px] = geo.pivot
  if (c === 'scooter') return null
  const front = hx - 0.06
  const back = px - 0.04
  const len = front - back
  const top = geo.tankTop
  // profile along local Y (which we rotate onto the X axis): radius vs distance from the back
  const profile: [number, number][] =
    c === 'cruiser'
      ? [[0.02, 0], [0.12, 0.08], [0.17, 0.3], [0.18, 0.55], [0.14, 0.85], [0.05, len - 0.02], [0.001, len]]
      : c === 'sport'
        ? [[0.04, 0], [0.16, 0.06], [0.2, 0.3], [0.2, 0.6], [0.15, 0.9], [0.06, len - 0.02], [0.001, len]]
        : c === 'offroad' || c === 'adventure'
          ? [[0.03, 0], [0.1, 0.1], [0.14, 0.35], [0.15, 0.7], [0.1, len - 0.04], [0.001, len]]
          : c === 'touring'
            ? [[0.05, 0], [0.17, 0.06], [0.2, 0.35], [0.19, 0.7], [0.12, len - 0.03], [0.001, len]]
            : [[0.03, 0], [0.14, 0.05], [0.17, 0.3], [0.17, 0.62], [0.13, 0.85], [0.06, len - 0.02], [0.001, len]]
  const yScale = c === 'cruiser' ? 0.7 : 0.76
  const tilt = c === 'cruiser' ? -0.1 : c === 'sport' ? -0.06 : -0.03
  const rMax = Math.max(...profile.map(([r]) => r))
  const cy = top - rMax * yScale
  const electric = spec.engine.electric
  // stripe sits 4mm proud of the tank but its first and last rings are sunk inside so it fades out before the nose and tail
  const inner = profile.slice(2, -2)
  const head = profile[1]
  const rear = profile[profile.length - 2]
  const stripe: [number, number][] = [[head[0] - 0.04, head[1]], ...inner.map(([r, y]) => [r + 0.004, y] as [number, number]), [rear[0] - 0.04, rear[1]]]
  return (
    <group position={[back, cy, 0]} rotation={[0, 0, tilt]}>
      {/* lathe axis is local y (rotated onto world x); local x becomes world height, so that is the axis we squash */}
      <Lathe profile={profile} material={mats.body} rotation={[0, 0, -Math.PI / 2]} scale={[yScale, 1, 1]} smooth />
      {/* racing stripe */}
      <Lathe profile={stripe} material={mats.trim} rotation={[0, 0, -Math.PI / 2]} scale={[yScale, 1, 0.14]} position={[0, 0.001, 0]} smooth />
      {/* filler cap or charge port */}
      <mesh material={electric ? mats.led : mats.chrome} position={[len * 0.5, rMax * yScale - 0.004, 0]}>
        <cylinderGeometry args={[0.04, 0.045, 0.012, 32]} />
      </mesh>
      {c === 'cafe' && (
        <>
          <Blob size={[0.16, 0.08, 0.02]} radius={0.03} material={mats.body} position={[len * 0.35, -0.02, 0.17]} />
          <Blob size={[0.16, 0.08, 0.02]} radius={0.03} material={mats.body} position={[len * 0.35, -0.02, -0.17]} />
        </>
      )}
      {c === 'cruiser' && (
        <mesh material={mats.chrome} position={[len * 0.6, rMax * yScale - 0.03, 0]} rotation={[0, 0, -0.1]}>
          <boxGeometry args={[0.12, 0.03, 0.06]} />
        </mesh>
      )}
    </group>
  )
}

export function Seat({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  const c = spec.category
  const [px] = geo.pivot
  const x0 = c === 'scooter' ? px + 0.18 : px - 0.02
  const x1 = geo.rx - (c === 'cafe' || c === 'sport' ? 0.02 : -0.08)
  const len = x0 - x1
  const y = geo.seatY
  const width = c === 'cruiser' || c === 'touring' ? 0.34 : c === 'offroad' ? 0.2 : 0.26
  const stitch = Array.from({ length: Math.max(2, Math.round(len / 0.07)) })
  return (
    <group>
      {c === 'cafe' ? (
        <>
          <Blob size={[len * 0.6, 0.06, width]} radius={0.028} material={mats.seat} position={[x0 - len * 0.3, y + 0.02, 0]} />
          <Lathe profile={[[0.001, 0], [0.12, 0.02], [0.14, 0.12], [0.1, 0.24], [0.001, 0.3]]} material={mats.body} position={[x0 - len * 0.6, y - 0.01, 0]} rotation={[0, 0, -Math.PI / 2 - 0.1]} scale={[1, 1.1, 0.95]} />
        </>
      ) : c === 'cruiser' ? (
        <>
          <Lathe profile={[[0.001, 0], [0.18, 0.02], [0.19, 0.06], [0.14, 0.09], [0.001, 0.1]]} material={mats.seat} position={[x0 - 0.1, y, 0]} scale={[1.3, 1, 1]} />
          <Blob size={[0.22, 0.05, 0.26]} radius={0.025} material={mats.seat} position={[x1 + 0.1, y + 0.05, 0]} />
        </>
      ) : c === 'sport' ? (
        <>
          <Blob size={[len * 0.5, 0.05, width * 0.9]} radius={0.024} material={mats.seat} position={[x0 - len * 0.25, y + 0.02, 0]} rotation={[0, 0, -0.05]} />
          <Panel outline={[[x0 - len * 0.5, y - 0.02], [x1, y + 0.1], [x1 + 0.1, y + 0.16], [x0 - len * 0.5, y + 0.09]]} depth={width * 0.8} material={mats.body} bevel={0.02} />
        </>
      ) : (
        <>
          <Blob size={[len, 0.07, width]} radius={0.03} material={mats.seat} position={[x0 - len / 2, y + 0.02, 0]} rotation={[0, 0, c === 'offroad' || c === 'adventure' ? 0.02 : -0.02]} />
          {c === 'touring' && <Blob size={[0.08, 0.26, 0.36]} radius={0.03} material={mats.seat} position={[x1 - 0.02, y + 0.14, 0]} />}
        </>
      )}
      {stitch.map((_, i) => (
        <mesh key={i} material={mats.seatStitch} position={[x0 - 0.06 - i * 0.07, y + (c === 'cruiser' ? 0.082 : 0.056), 0]}>
          <boxGeometry args={[0.004, 0.002, width * (c === 'cafe' ? 0.9 : 0.8)]} />
        </mesh>
      ))}
      {/* side covers under the seat */}
      {c !== 'scooter' && c !== 'sport' && [1, -1].map((s) => <Blob key={s} size={[0.2, 0.1, 0.016]} radius={0.035} material={mats.body} position={[px - 0.16, y - 0.1, s * 0.125]} rotation={[0, 0, -0.1]} />)}
    </group>
  )
}

export function Fenders({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  const c = spec.category
  const tall = geo.tall
  const fw = c === 'cruiser' || c === 'touring' ? 0.2 : 0.14
  return (
    <group>
      {/* front */}
      {tall ? (
        <group position={[geo.head[0] + 0.08, geo.head[1] - 0.2, 0]} rotation={[0, 0, -0.15]}>
          <Blob size={[0.44, 0.02, 0.18]} radius={0.01} material={mats.body} position={[0.1, 0, 0]} />
          {c === 'adventure' && <Blob size={[0.22, 0.05, 0.12]} radius={0.02} material={mats.trim} position={[0.3, 0.03, 0]} rotation={[0, 0, 0.3]} />}
        </group>
      ) : (
        <Arc r={geo.rf + 0.025} width={fw} start={0.35} length={c === 'cruiser' ? 2.3 : 1.7} material={mats.body} position={[geo.fx, geo.rf, 0]} />
      )}
      {/* rear */}
      {c === 'cruiser' || c === 'touring' ? (
        <Arc r={geo.rr + 0.03} width={fw} start={0.55} length={2.0} material={mats.body} position={[geo.rx, geo.rr, 0]} />
      ) : c === 'cafe' || c === 'naked' ? (
        <Arc r={geo.rr + 0.03} width={0.13} start={1.2} length={1.1} material={mats.body} position={[geo.rx, geo.rr, 0]} />
      ) : (
        <Arc r={geo.rr + 0.035} width={0.13} start={1.35} length={0.9} material={mats.black} position={[geo.rx, geo.rr, 0]} />
      )}
      {/* tail light + plate */}
      <group position={[geo.rx - 0.16, geo.seatY - 0.06, 0]}>
        <mesh material={mats.tail} castShadow>
          <boxGeometry args={[0.03, 0.05, 0.12]} />
        </mesh>
        <mesh material={mats.alloyDark} position={[0.0, -0.1, 0]} rotation={[0, 0, 0.2]}>
          <boxGeometry args={[0.01, 0.08, 0.14]} />
        </mesh>
        {[1, -1].map((s) => (
          <mesh key={s} material={mats.amber} position={[0.02, -0.02, s * 0.12]}>
            <sphereGeometry args={[0.018, 16, 12]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function Headlight({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  const [hx, hy] = geo.head
  const led = spec.electronics.includes('led')
  const r = spec.category === 'cruiser' ? 0.11 : spec.category === 'scooter' ? 0.07 : 0.095
  const inFairing = spec.fairing === 'full' || spec.fairing === 'touring' || spec.fairing === 'winglets'
  if (inFairing) {
    return (
      <group position={[hx + 0.26, hy - 0.1, 0]}>
        {[1, -1].map((s) => (
          <group key={s} position={[0, 0, s * 0.1]} rotation={[0, s * 0.35, -0.4]}>
            <mesh material={led ? mats.led : mats.lamp}>
              <boxGeometry args={[0.06, 0.045, 0.09]} />
            </mesh>
          </group>
        ))}
      </group>
    )
  }
  if (spec.category === 'offroad') {
    return (
      <group position={[hx + 0.12, hy - 0.02, 0]} rotation={[0, 0, -0.3]}>
        <Blob size={[0.03, 0.22, 0.2]} radius={0.03} material={mats.body} />
        <mesh material={led ? mats.led : mats.lamp} position={[0.02, 0, 0]}>
          <boxGeometry args={[0.01, 0.08, 0.12]} />
        </mesh>
      </group>
    )
  }
  return (
    <group position={[hx + 0.16, hy - 0.14, 0]} rotation={[0, 0, -Math.PI / 2 + 0.2]}>
      <Lathe profile={[[0.001, 0], [r * 0.9, 0], [r, 0.06], [r * 0.98, 0.1], [0.001, 0.12]]} material={mats.chrome} position={[0, -0.06, 0]} />
      <mesh material={mats.glass} position={[0, 0.058, 0]}>
        <sphereGeometry args={[r * 0.97, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh material={led ? mats.led : mats.lamp} position={[0, 0.05, 0]}>
        <cylinderGeometry args={[r * 0.72, r * 0.72, 0.01, 32]} />
      </mesh>
      {led && (
        <mesh material={mats.led} position={[0, 0.062, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r * 0.82, 0.006, 8, 48]} />
        </mesh>
      )}
      <Bar from={[0, 0, r]} to={[0, -0.02, r + 0.07]} r={0.01} material={mats.dark} />
      <Bar from={[0, 0, -r]} to={[0, -0.02, -r - 0.07]} r={0.01} material={mats.dark} />
    </group>
  )
}

export function Controls({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  const [hx, hy] = geo.head
  const c = spec.category
  const clip = c === 'cafe' || c === 'sport'
  const tall = geo.tall
  const top: Vec3 = [hx, hy + 0.03, 0]
  const barW = tall ? 0.4 : c === 'cruiser' ? 0.38 : clip ? 0.26 : 0.34
  const barY = clip ? -0.02 : c === 'cruiser' ? 0.12 : tall ? 0.1 : 0.06
  const grips = [1, -1].map((s) => {
    const base: Vec3 = clip ? [top[0] + 0.04, top[1] + barY, s * 0.1] : [top[0] - 0.02, top[1] + barY, 0]
    const end: Vec3 = clip ? [top[0] - 0.08, top[1] + barY - 0.03, s * barW] : [top[0] - (c === 'cruiser' ? 0.14 : 0.06), top[1] + barY - (tall ? 0 : 0.02), s * barW]
    return { base, end, s }
  })
  const tft = spec.electronics.includes('tft')
  return (
    <group>
      {!clip && <Bar from={[top[0], top[1], 0]} to={[top[0] - 0.02, top[1] + barY, 0]} r={0.022} material={mats.alloy} />}
      {!clip && <Bar from={[top[0] - 0.02, top[1] + barY, 0.12]} to={[top[0] - 0.02, top[1] + barY, -0.12]} r={0.014} material={mats.chrome} />}
      {grips.map(({ base, end, s }) => (
        <group key={s}>
          <Tube pts={[base, [base[0], base[1] + (c === 'cruiser' ? 0.04 : 0.01), (base[2] + end[2]) / 2], end]} r={0.013} material={clip ? mats.alloy : mats.chrome} seg={16} />
          <Bar from={end} to={[end[0] - 0.01, end[1], end[2] + s * 0.11]} r={0.017} material={mats.rubber} />
          <Bar from={[end[0] - 0.01, end[1] - 0.01, end[2] + s * 0.02]} to={[end[0] + 0.12, end[1] - 0.03, end[2] + s * 0.06]} r={0.006} material={mats.chrome} />
          {/* mirrors */}
          {c !== 'offroad' && c !== 'sport' && (
            <group>
  {/* stalk leans out and forward; the head is a thin slab facing the rider, toed out slightly */}
  <Bar from={[end[0] + 0.01, end[1], end[2] + s * 0.02]} to={[end[0] + 0.03, end[1] + 0.1, end[2] + s * 0.11]} r={0.006} material={c === 'cruiser' ? mats.chrome : mats.black} />
  <Blob size={[0.014, 0.055, 0.085]} radius={0.006} material={mats.black} position={[end[0] + 0.03, end[1] + 0.12, end[2] + s * 0.13]} rotation={[0, s * 0.25, -0.1]} />
  <Blob size={[0.004, 0.045, 0.075]} radius={0.004} material={mats.chrome} position={[end[0] + 0.022, end[1] + 0.12, end[2] + s * 0.132]} rotation={[0, s * 0.25, -0.1]} />
            </group>
          )}
        </group>
      ))}
      {tall && <Bar from={[top[0] - 0.02, top[1] + barY + 0.04, 0.16]} to={[top[0] - 0.02, top[1] + barY + 0.04, -0.16]} r={0.009} material={mats.alloy} />}
      {/* instruments */}
      <group position={[hx - 0.06, hy + 0.08, 0]} rotation={[0, 0, 0.5]}>
        {tft ? (
          <>
            <Blob size={[0.02, 0.09, 0.16]} radius={0.01} material={mats.black} />
            <mesh material={mats.screen} position={[0.011, 0, 0]}>
              <boxGeometry args={[0.002, 0.07, 0.14]} />
            </mesh>
          </>
        ) : (
          [0.05, -0.05].slice(0, c === 'scooter' || c === 'offroad' ? 1 : 2).map((z, i) => (
            <group key={i} position={[0, 0, c === 'scooter' || c === 'offroad' ? 0 : z]} rotation={[0, 0, Math.PI / 2]}>
              <mesh material={mats.chrome}>
                <cylinderGeometry args={[0.045, 0.045, 0.04, 32]} />
              </mesh>
              <mesh material={mats.black} position={[0, 0.021, 0]}>
                <cylinderGeometry args={[0.038, 0.038, 0.002, 32]} />
              </mesh>
            </group>
          ))
        )}
      </group>
      {spec.electronics.includes('radar') && <Blob size={[0.02, 0.06, 0.08]} radius={0.01} material={mats.black} position={[hx + 0.34, hy - 0.3, 0]} />}
    </group>
  )
}

export function Fairing({ spec, mats, geo }: { spec: BikeSpec; mats: Mats; geo: Geo }) {
  const [hx, hy] = geo.head
  const [px, py] = geo.pivot
  const [cx, cy] = geo.crank
  const f = spec.fairing
  const c = spec.category
  if (c === 'scooter') {
    return (
      <group>
        {/* leg shield */}
        <Panel outline={[[hx - 0.02, hy - 0.05], [hx + 0.1, hy - 0.1], [hx + 0.02, 0.2], [hx - 0.18, 0.2], [hx - 0.1, hy - 0.3]]} depth={0.36} material={mats.body} bevel={0.03} />
        {/* floorboard */}
        <Blob size={[0.5, 0.05, 0.36]} radius={0.02} material={mats.body} position={[hx - 0.38, 0.2, 0]} />
        {/* rear body */}
        <Blob size={[0.62, 0.3, 0.36]} radius={0.1} material={mats.body} position={[px, geo.seatY - 0.2, 0]} />
        <Blob size={[0.1, 0.1, 0.1]} radius={0.03} material={mats.trim} position={[hx - 0.05, hy - 0.08, 0]} />
      </group>
    )
  }
  if (f === 'none') return null
  // a band cut from the front half of a sphere, leaned back: reads as a blown bubble screen rather than a slab
  const screen = (h: number, tilt: number) => (
    <mesh material={mats.glass} position={[hx - 0.02, hy - 0.1, 0]} rotation={[0, 0, -tilt]}>
      <sphereGeometry args={[0.26, 32, 16, Math.PI / 2, Math.PI, 0.35, h * 3.2]} />
    </mesh>
  )
  if (f === 'half') {
    return (
      <group>
        <Panel outline={[[hx + 0.26, hy - 0.26], [hx + 0.24, hy + 0.02], [hx + 0.08, hy + 0.1], [hx - 0.04, hy + 0.02], [hx - 0.04, hy - 0.2], [hx + 0.14, hy - 0.3]]} depth={0.3} material={mats.body} bevel={0.03} />
        {screen(0.16, -0.35)}
      </group>
    )
  }
  const touring = f === 'touring'
  const halfW = touring ? 0.3 : 0.26
  const yc = cy + 0.06
  // forward edge of the side panels follows the front tyre with clearance, so the bodywork never reads as covering the wheel
  const R = geo.rf + geo.tyreF + 0.06
  const edge = (y: number) => geo.fx - Math.sqrt(Math.max(0.01, R * R - (y - geo.rf) ** 2))
  const upper: [number, number][] = [
    [edge(hy - 0.12), hy - 0.12 - yc],
    [edge(hy - 0.26), hy - 0.26 - yc],
    [edge(yc), 0],
    [px - 0.02, 0],
    [px - 0.04, py + 0.08 - yc],
    [cx, hy - 0.2 - yc],
  ]
  const lower: [number, number][] = [
    [edge(yc), 0],
    [edge(yc - 0.1), -0.1],
    [edge(cy - 0.14) + 0.04, cy - 0.14 - yc],
    [cx - 0.02, cy - 0.18 - yc],
    [px - 0.02, cy - 0.08 - yc],
    [px - 0.02, 0],
  ]
  const ix = edge(yc - 0.05) + 0.02
  return (
    <group>
      {/* nose: a lathed teardrop pointing forward, squashed in height and widened */}
      <group position={[hx - 0.1, hy - 0.1, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <Lathe
          profile={[[0.001, 0.46], [0.05, 0.44], [0.12, 0.38], [0.18, 0.28], [0.22, 0.14], [0.23, 0], [0.001, 0]]}
          material={mats.body}
          scale={[touring ? 0.95 : 0.8, 1, touring ? 1.25 : 1.1]}
        />
      </group>
      {screen(touring ? 0.3 : 0.18, touring ? -0.25 : -0.45)}
      {/* side panels, angled so the nose is wide and the tail narrow */}
      {[1, -1].map((s) => (
        <group key={s} position={[0, yc, s * (halfW + 0.03)]} rotation={[0, -s * 0.08, 0]}>
          {/* upper panel leans in under the tank; both hinge on the crease line at y = yc */}
          <group rotation={[-s * 0.38, 0, 0]}>
            <Panel outline={upper} depth={0.02} material={mats.body} bevel={0.012} />
          </group>
          <group rotation={[s * 0.1, 0, 0]}>
            {/* lower cowl carries the accent colour so the flank reads as two pieces, as on a real fairing kit */}
            <Panel outline={lower} depth={0.02} material={mats.trim} bevel={0.012} />
            {/* ram-air intake */}
            <Panel outline={[[ix, -0.02], [ix + 0.08, -0.04], [ix + 0.06, -0.1], [ix - 0.02, -0.08]]} depth={0.012} material={mats.black} bevel={0.004} position={[0, 0, 0.012]} />
          </group>
        </group>
      ))}
      {/* belly pan */}
      <Blob size={[0.5, 0.04, halfW * 2 - 0.1]} radius={0.02} material={mats.trim} position={[cx + 0.04, cy - 0.19, 0]} />
      {f === 'winglets' &&
        [1, -1].map((s) => (
          <group key={s} position={[hx + 0.16, hy - 0.22, s * 0.2]}>
            <Blob size={[0.14, 0.012, 0.09]} radius={0.005} material={mats.carbon} position={[0, 0, s * 0.05]} rotation={[0, 0, -0.08]} />
            <Blob size={[0.12, 0.012, 0.08]} radius={0.005} material={mats.carbon} position={[0.02, -0.05, s * 0.05]} rotation={[0, 0, -0.08]} />
            <Blob size={[0.1, 0.07, 0.012]} radius={0.005} material={mats.carbon} position={[0.0, -0.025, s * 0.095]} />
          </group>
        ))}
      {touring && (
        <>
          {[1, -1].map((s) => <Blob key={s} size={[0.42, 0.3, 0.16]} radius={0.05} material={mats.body} position={[geo.rx + 0.02, geo.seatY - 0.2, s * 0.26]} />)}
          <Blob size={[0.36, 0.26, 0.4]} radius={0.06} material={mats.body} position={[geo.rx - 0.08, geo.seatY + 0.16, 0]} />
        </>
      )}
    </group>
  )
}

export function Stand({ mats, geo }: { mats: Mats; geo: Geo }) {
  const [px, py] = geo.pivot
  return <Bar from={[px - 0.02, py - 0.08, 0.14]} to={[px - 0.14, 0.01, 0.22]} r={0.011} material={mats.dark} />
}
