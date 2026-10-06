'use client'

import { Canvas, useFrame, type ThreeElements } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial, OrbitControls, RoundedBox } from '@react-three/drei'
import { Suspense, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'

type GroupProps = ThreeElements['group']
import type { BikeCategory, Cooling, EngineLayout, Finish, FrameMaterial, FrameType, FrontBrake, ShockType, TireType, WheelType } from '@/lib/game/types'
import type { BikeSpec } from '@/lib/game/spec'

type GroupProps = ThreeElements['group']
export type { BikeSpec }

type Vec3 = [number, number, number]

interface Shape {
  wheelR: number
  wheelbase: number
  tankLen: number
  tankH: number
  tankW: number
  seatH: number
  barRise: number
  barWidth: number
  clipOns: boolean
  exhaustHigh: boolean
  scooter: boolean
  roundLight: boolean
  tall: boolean
  seatLen: number
  tailLen: number
  tailKick: number
}

function shapeFor(category: BikeCategory): Shape {
  const base: Shape = { wheelR: 0.32, wheelbase: 1.45, tankLen: 0.52, tankH: 0.26, tankW: 0.36, seatH: 0.8, barRise: 0.12, barWidth: 0.72, clipOns: false, exhaustHigh: false, scooter: false, roundLight: true, tall: false, seatLen: 0.5, tailLen: 0.26, tailKick: 0.18 }
  switch (category) {
    case 'scooter':
      return { ...base, wheelR: 0.21, wheelbase: 1.28, tankLen: 0.2, tankH: 0.1, tankW: 0.2, seatH: 0.78, barRise: 0.34, barWidth: 0.66, scooter: true, seatLen: 0.6, tailLen: 0.2, tailKick: 0.1 }
    case 'cruiser':
      return { ...base, wheelR: 0.33, wheelbase: 1.72, tankLen: 0.58, tankH: 0.24, tankW: 0.42, seatH: 0.68, barRise: 0.34, barWidth: 0.86, seatLen: 0.46, tailLen: 0.34, tailKick: 0.06 }
    case 'touring':
      return { ...base, wheelR: 0.33, wheelbase: 1.68, tankLen: 0.62, tankH: 0.3, tankW: 0.44, seatH: 0.78, barRise: 0.26, barWidth: 0.82, seatLen: 0.62, tailLen: 0.3, tailKick: 0.1 }
    case 'sport':
      return { ...base, wheelR: 0.31, wheelbase: 1.42, tankLen: 0.52, tankH: 0.3, tankW: 0.4, seatH: 0.84, barRise: -0.06, barWidth: 0.6, clipOns: true, roundLight: false, seatLen: 0.4, tailLen: 0.34, tailKick: 0.3 }
    case 'offroad':
      return { ...base, wheelR: 0.36, wheelbase: 1.48, tankLen: 0.38, tankH: 0.22, tankW: 0.32, seatH: 0.97, barRise: 0.3, barWidth: 0.8, tall: true, exhaustHigh: true, roundLight: false, seatLen: 0.62, tailLen: 0.3, tailKick: 0.22 }
    case 'adventure':
      return { ...base, wheelR: 0.35, wheelbase: 1.56, tankLen: 0.62, tankH: 0.36, tankW: 0.46, seatH: 0.9, barRise: 0.3, barWidth: 0.84, tall: true, exhaustHigh: true, roundLight: false, seatLen: 0.58, tailLen: 0.3, tailKick: 0.18 }
    case 'cafe':
      return { ...base, wheelR: 0.32, wheelbase: 1.42, tankLen: 0.6, tankH: 0.24, tankW: 0.36, seatH: 0.79, barRise: -0.08, barWidth: 0.62, clipOns: true, seatLen: 0.36, tailLen: 0.22, tailKick: 0.14 }
    case 'electric':
      return { ...base, wheelR: 0.31, wheelbase: 1.46, tankLen: 0.56, tankH: 0.3, tankW: 0.38, seatH: 0.8, barRise: 0.06, barWidth: 0.7, roundLight: false, seatLen: 0.46, tailLen: 0.3, tailKick: 0.24 }
    default:
      return base
  }
}

// --- geometry helpers -------------------------------------------------------

function curveGeometry(points: Vec3[], radius: number, segments = 32, closed = false) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    closed,
    'catmullrom',
    0.6,
  )
  return new THREE.TubeGeometry(curve, segments, radius, 14, closed)
}

function Pipe({ points, radius, material, segments, closed }: { points: Vec3[]; radius: number; material: THREE.Material; segments?: number; closed?: boolean }) {
  const geo = useMemo(() => curveGeometry(points, radius, segments, closed), [JSON.stringify(points), radius, segments, closed]) // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={geo} material={material} castShadow />
}

function Rod({ from, to, r, material }: { from: Vec3; to: Vec3; r: number; material: THREE.Material }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const length = dir.length()
    const position = a.clone().add(b).multiplyScalar(0.5)
    const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
    return { position, quaternion, length }
  }, [from.join(), to.join()]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <mesh position={position} quaternion={quaternion} material={material} castShadow>
      <cylinderGeometry args={[r, r, length, 20]} />
    </mesh>
  )
}

function tankGeometry(len: number, h: number, w: number) {
  const pts: THREE.Vector2[] = []
  const n = 28
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const r = Math.pow(Math.sin(Math.PI * t), 0.5) * (1.05 - 0.35 * t)
    pts.push(new THREE.Vector2(Math.max(0.002, r * 0.5), (t - 0.5) * len))
  }
  const g = new THREE.LatheGeometry(pts, 56)
  g.rotateZ(-Math.PI / 2)
  g.scale(1, h, w)
  return g
}

function extrude(points: [number, number][], depth: number, bevel = 0.02) {
  const s = new THREE.Shape()
  points.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)))
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 12 })
  g.translate(0, 0, -depth / 2)
  return g
}

function Extruded({ points, depth, bevel, material, ...props }: { points: [number, number][]; depth: number; bevel?: number; material: THREE.Material } & GroupProps) {
  const geo = useMemo(() => extrude(points, depth, bevel), [JSON.stringify(points), depth, bevel]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group {...props}>
      <mesh geometry={geo} material={material} castShadow />
    </group>
  )
}

const easeOutBack = (t: number) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2)

function Pop({ children, delay = 0, ...props }: { children: ReactNode; delay?: number } & GroupProps) {
  const ref = useRef<THREE.Group>(null)
  const t = useRef(-delay)
  useFrame((_, dt) => {
    if (!ref.current || t.current >= 1) return
    t.current = Math.min(1, t.current + dt * 3.2)
    const s = t.current <= 0 ? 0 : easeOutBack(t.current)
    ref.current.scale.setScalar(Math.max(0.0001, s))
  })
  return (
    <group ref={ref} scale={0.0001} {...props}>
      {children}
    </group>
  )
}

// --- materials --------------------------------------------------------------

function useMaterials(paint: string, accent: string, finish: Finish, frameMaterial: FrameMaterial, frame: FrameType) {
  const mats = useMemo(
    () => ({
      paint: new THREE.MeshPhysicalMaterial({ color: paint, clearcoat: 1, clearcoatRoughness: 0.06, metalness: 0.1, roughness: 0.3 }),
      accent: new THREE.MeshPhysicalMaterial({ color: accent, clearcoat: 1, clearcoatRoughness: 0.08, metalness: 0.1, roughness: 0.32 }),
      frame: new THREE.MeshStandardMaterial({ color: '#1b1f24', metalness: 0.6, roughness: 0.45 }),
      chrome: new THREE.MeshStandardMaterial({ color: '#eef1f4', metalness: 1, roughness: 0.1 }),
      alu: new THREE.MeshStandardMaterial({ color: '#b6bec6', metalness: 0.92, roughness: 0.36 }),
      dark: new THREE.MeshStandardMaterial({ color: '#15181c', metalness: 0.45, roughness: 0.55 }),
      engine: new THREE.MeshStandardMaterial({ color: '#737e88', metalness: 0.88, roughness: 0.4 }),
      rubber: new THREE.MeshStandardMaterial({ color: '#111214', roughness: 0.97 }),
      leather: new THREE.MeshStandardMaterial({ color: '#1a1917', roughness: 0.92 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#dbeaf4', transmission: 0.92, roughness: 0.06, thickness: 0.02, transparent: true, opacity: 0.55, ior: 1.4 }),
      lens: new THREE.MeshStandardMaterial({ color: '#fff8e0', emissive: '#ffe6a0', emissiveIntensity: 1.3, roughness: 0.2 }),
      tail: new THREE.MeshStandardMaterial({ color: '#ff3030', emissive: '#ff1a1a', emissiveIntensity: 1.1, roughness: 0.3 }),
      carbon: new THREE.MeshPhysicalMaterial({ color: '#1f2226', metalness: 0.3, roughness: 0.28, clearcoat: 1 }),
      screen: new THREE.MeshStandardMaterial({ color: '#0a1a22', emissive: '#1fa9c9', emissiveIntensity: 0.8, roughness: 0.3 }),
    }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  )

  const targets = useMemo(() => {
    const finishProps =
      finish === 'matte'
        ? { metalness: 0.05, roughness: 0.85, clearcoat: 0, clearcoatRoughness: 0.6 }
        : finish === 'metallic'
          ? { metalness: 0.78, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.04 }
          : { metalness: 0.1, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }
    const frameColor = frameMaterial === 'carbon' ? '#1f2226' : frameMaterial === 'aluminum' ? '#aeb6bd' : frame === 'trellis' ? accent : '#1b1f24'
    const frameMetal = frameMaterial === 'aluminum' ? 0.92 : frameMaterial === 'carbon' ? 0.35 : 0.55
    const frameRough = frameMaterial === 'aluminum' ? 0.35 : frameMaterial === 'carbon' ? 0.3 : 0.5
    return { paint: new THREE.Color(paint), accent: new THREE.Color(accent), finishProps, frameColor: new THREE.Color(frameColor), frameMetal, frameRough }
  }, [paint, accent, finish, frameMaterial, frame])

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 9)
    mats.paint.color.lerp(targets.paint, k)
    mats.accent.color.lerp(targets.accent, k)
    mats.frame.color.lerp(targets.frameColor, k)
    mats.frame.metalness += (targets.frameMetal - mats.frame.metalness) * k
    mats.frame.roughness += (targets.frameRough - mats.frame.roughness) * k
    const f = targets.finishProps
    mats.paint.metalness += (f.metalness - mats.paint.metalness) * k
    mats.paint.roughness += (f.roughness - mats.paint.roughness) * k
    mats.paint.clearcoat += (f.clearcoat - mats.paint.clearcoat) * k
    mats.paint.clearcoatRoughness += (f.clearcoatRoughness - mats.paint.clearcoatRoughness) * k
  })

  return mats
}

type Mats = ReturnType<typeof useMaterials>

// --- parts ------------------------------------------------------------------

function Wheel({ r, x, type, tires, spin, mats, brake, side }: { r: number; x: number; type: WheelType; tires: TireType; spin: React.MutableRefObject<number>; mats: Mats; brake: 'none' | 'drum' | 'single' | 'twin'; side: 'front' | 'rear' }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    if (ref.current) ref.current.rotation.z = -spin.current / r
  })
  const tireT = tires === 'offroad' ? 0.06 : 0.052
  const rimR = r - tireT * 1.9
  const rimMat = type === 'carbon' ? mats.carbon : type === 'steel' ? mats.dark : type === 'forged' ? mats.dark : mats.alu
  const spokeCount = type === 'spoke' ? 36 : type === 'alloy' ? 5 : type === 'forged' ? 6 : type === 'carbon' ? 5 : 0
  const knobs = tires === 'offroad' ? 26 : 0

  return (
    <group position={[x, r, 0]}>
      <group ref={ref}>
        {/* tyre */}
        <mesh castShadow material={mats.rubber} scale={[1, 1, tires === 'offroad' ? 1.35 : tires === 'track' ? 1.5 : 1.25]}>
          <torusGeometry args={[r - tireT, tireT, 20, 64]} />
        </mesh>
        {tires !== 'track' && tires !== 'offroad' && (
          <>
            <mesh material={mats.dark} position={[0, 0, 0.02]}>
              <torusGeometry args={[r - 0.002, 0.004, 6, 64]} />
            </mesh>
            <mesh material={mats.dark} position={[0, 0, -0.02]}>
              <torusGeometry args={[r - 0.002, 0.004, 6, 64]} />
            </mesh>
          </>
        )}
        {knobs > 0 &&
          Array.from({ length: knobs }).map((_, i) => (
            <group key={i} rotation={[0, 0, (i / knobs) * Math.PI * 2]}>
              <mesh position={[0, r - 0.012, i % 2 ? 0.035 : -0.035]} material={mats.rubber}>
                <boxGeometry args={[0.028, 0.028, 0.03]} />
              </mesh>
            </group>
          ))}
        {/* rim */}
        <mesh material={rimMat}>
          <torusGeometry args={[rimR, 0.018, 12, 64]} />
        </mesh>
        <mesh material={rimMat} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[rimR + 0.004, rimR + 0.004, 0.075, 64, 1, true]} />
        </mesh>
        {/* hub */}
        <mesh material={type === 'spoke' ? mats.chrome : mats.alu} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, type === 'spoke' ? 0.2 : 0.14, 28]} />
        </mesh>
        {/* spokes */}
        {type === 'spoke' &&
          Array.from({ length: spokeCount }).map((_, i) => {
            const a = (i / spokeCount) * Math.PI * 2
            const z = i % 2 ? 0.07 : -0.07
            const twist = i % 4 < 2 ? 0.35 : -0.35
            return <Rod key={i} from={[Math.cos(a + twist) * 0.045, Math.sin(a + twist) * 0.045, z]} to={[Math.cos(a) * rimR, Math.sin(a) * rimR, 0]} r={0.0028} material={mats.chrome} />
          })}
        {type === 'steel' && (
          <mesh material={mats.dark} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[rimR - 0.01, rimR - 0.01, 0.02, 48]} />
          </mesh>
        )}
        {(type === 'alloy' || type === 'forged' || type === 'carbon') &&
          Array.from({ length: spokeCount }).map((_, i) => {
            const a = (i / spokeCount) * Math.PI * 2
            const pair = type === 'alloy' ? [-0.012, 0.012] : [0]
            return pair.map((off) => (
              <group key={`${i}-${off}`} rotation={[0, 0, a + off]}>
                <RoundedBox args={[type === 'carbon' ? 0.06 : 0.028, rimR - 0.05, type === 'carbon' ? 0.022 : 0.028]} radius={0.006} smoothness={3} position={[0, (rimR - 0.05) / 2 + 0.02, 0]} material={rimMat} castShadow />
              </group>
            ))
          })}
      </group>
      {/* brakes */}
      {brake === 'drum' && (
        <mesh material={mats.alu} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.1, 40]} />
        </mesh>
      )}
      {(brake === 'single' || brake === 'twin') &&
        (brake === 'twin' ? [0.085, -0.085] : [side === 'front' ? 0.085 : -0.085]).map((z) => (
          <group key={z} position={[0, 0, z]}>
            <mesh material={mats.alu} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[r * 0.6, r * 0.6, 0.006, 56]} />
            </mesh>
            <mesh material={mats.dark} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[r * 0.38, r * 0.38, 0.008, 40]} />
            </mesh>
            <RoundedBox args={[0.07, 0.11, 0.045]} radius={0.012} position={[side === 'front' ? -0.02 : 0.02, r * 0.52, z > 0 ? 0.014 : -0.014]} rotation={[0, 0, side === 'front' ? 0.5 : -0.5]} material={mats.accent} castShadow />
          </group>
        ))}
    </group>
  )
}

function Engine({ x, y, layout, cylinders, cooling, mats }: { x: number; y: number; layout: EngineLayout; cylinders: number; cooling: Cooling; mats: Mats }) {
  const finned = cooling !== 'liquid'
  const n = Math.max(1, Math.min(cylinders, 4))
  const cyl = (pos: Vec3, rot: Vec3, key: string, big = 1) => (
    <group key={key} position={pos} rotation={rot}>
      <mesh material={mats.engine} castShadow>
        <cylinderGeometry args={[0.055 * big, 0.06 * big, 0.2, 28]} />
      </mesh>
      {finned &&
        Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} material={mats.engine} position={[0, -0.08 + i * 0.026, 0]}>
            <cylinderGeometry args={[0.085 * big, 0.085 * big, 0.005, 28]} />
          </mesh>
        ))}
      <mesh material={mats.alu} position={[0, 0.125, 0]}>
        <cylinderGeometry args={[0.07 * big, 0.065 * big, 0.06, 28]} />
      </mesh>
    </group>
  )

  let heads: ReactNode = null
  if (layout === 'v') {
    const perBank = n >= 4 ? 2 : 1
    const zs = perBank === 2 ? [-0.06, 0.06] : [0]
    heads = (
      <>
        {zs.map((z, i) => cyl([0.1, 0.17, z], [0, 0, -0.55], `vf${i}`))}
        {zs.map((z, i) => cyl([-0.08, 0.17, z], [0, 0, 0.55], `vr${i}`))}
      </>
    )
  } else if (layout === 'boxer') {
    heads = (
      <>
        {cyl([0.02, 0.06, 0.26], [Math.PI / 2, 0, 0], 'bl')}
        {cyl([0.02, 0.06, -0.26], [-Math.PI / 2, 0, 0], 'br')}
      </>
    )
  } else {
    const zs = n === 1 ? [0] : Array.from({ length: n }).map((_, i) => (i - (n - 1) / 2) * (n > 2 ? 0.095 : 0.12))
    heads = <>{zs.map((z, i) => cyl([0.03, 0.18, z], [0, 0, -0.22], `i${i}`, n > 2 ? 0.85 : 1))}</>
  }

  return (
    <group position={[x, y, 0]}>
      <RoundedBox args={[0.5, 0.34, layout === 'boxer' ? 0.26 : 0.36]} radius={0.045} smoothness={4} material={mats.engine} castShadow />
      <RoundedBox args={[0.3, 0.1, 0.38]} radius={0.03} smoothness={3} position={[-0.06, -0.19, 0]} material={mats.dark} castShadow />
      <mesh material={mats.alu} position={[-0.1, -0.02, 0.19]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.03, 40]} />
      </mesh>
      <mesh material={mats.alu} position={[0.08, -0.04, -0.19]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.03, 40]} />
      </mesh>
      {heads}
      {cooling === 'liquid' && (
        <group position={[0.34, 0.12, 0]}>
          <RoundedBox args={[0.05, 0.3, 0.34]} radius={0.01} material={mats.dark} castShadow />
          {Array.from({ length: 9 }).map((_, i) => (
            <mesh key={i} material={mats.alu} position={[0.027, -0.12 + i * 0.03, 0]}>
              <boxGeometry args={[0.004, 0.006, 0.3]} />
            </mesh>
          ))}
        </group>
      )}
      {cooling === 'oil' && <RoundedBox args={[0.03, 0.09, 0.2]} radius={0.008} position={[0.3, 0.14, 0]} material={mats.dark} />}
    </group>
  )
}

function Battery({ x, y, mats, hub }: { x: number; y: number; mats: Mats; hub: boolean }) {
  return (
    <group position={[x, y, 0]}>
      <RoundedBox args={[0.56, 0.38, 0.3]} radius={0.04} smoothness={4} material={mats.dark} castShadow />
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} material={mats.accent} position={[-0.2 + i * 0.1, 0, 0.152]}>
          <boxGeometry args={[0.02, 0.26, 0.004]} />
        </mesh>
      ))}
      {!hub && (
        <mesh material={mats.alu} position={[-0.2, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.2, 36]} />
        </mesh>
      )}
    </group>
  )
}

// --- the bike ---------------------------------------------------------------

function BikeModel({ spec, mats }: { spec: BikeSpec; mats: Mats }) {
  const s = useMemo(() => shapeFor(spec.category), [spec.category])
  const spin = useRef(0)
  useFrame((_, dt) => {
    spin.current += dt * 0.5
  })

  const half = s.wheelbase / 2
  const rearX = -half
  const frontX = half
  const headX = frontX - 0.3
  const headY = s.seatH + 0.16
  const pivot: Vec3 = [-0.18, s.wheelR + 0.1, 0]
  const engX = -0.02
  const engY = s.wheelR + 0.2
  const tankX = engX + 0.14
  const tankY = s.seatH + 0.03
  const seatFront = tankX - s.tankLen / 2 + 0.02
  const seatBack = seatFront - s.seatLen
  const barY = headY + 0.12 + s.barRise
  const barX = headX - 0.04
  const ev = spec.engine.electric
  const isSport = spec.category === 'sport'
  const frontBrake: 'drum' | 'single' | 'twin' = spec.frontBrake === 'drum' ? 'drum' : spec.frontBrake === 'single' ? 'single' : 'twin'
  const rearBrake: 'drum' | 'single' = spec.rearDisc ? 'single' : 'drum'
  const hasDash = spec.electronics.some((e) => /tft|dash|display|connect/i.test(e))
  const usd = spec.fork === 'usd' || spec.fork === 'semiactive'
  const forkTop = 0.028
  const forkBottom = 0.022
  const frameMat = mats.frame

  const forkTube = (z: number) => (
    <group key={z}>
      <Rod from={[headX, headY + 0.08, z]} to={[(headX + frontX) / 2, (headY + s.wheelR) / 2 + 0.04, z]} r={usd ? forkTop : forkBottom} material={usd ? mats.dark : mats.chrome} />
      <Rod from={[(headX + frontX) / 2, (headY + s.wheelR) / 2 + 0.04, z]} to={[frontX, s.wheelR, z]} r={usd ? forkBottom : forkTop} material={usd ? mats.chrome : mats.dark} />
    </group>
  )

  // frame members by type
  const frameMembers = (() => {
    const spine: Vec3[] = [
      [headX, headY, 0],
      [tankX, tankY - s.tankH * 0.45, 0],
      [seatFront - 0.05, s.seatH - 0.08, 0],
      [pivot[0], pivot[1] + 0.25, 0],
    ]
    const sub: Vec3[] = [
      [pivot[0], pivot[1] + 0.25, 0],
      [seatBack - 0.1, s.seatH - 0.06 + s.tailKick * 0.3, 0],
    ]
    switch (spec.frame) {
      case 'backbone':
        return (
          <>
            <Pipe points={spine} radius={0.04} material={frameMat} />
            <Pipe points={sub} radius={0.022} material={frameMat} />
            <Rod from={[pivot[0], pivot[1] + 0.25, 0]} to={pivot} r={0.028} material={frameMat} />
          </>
        )
      case 'cradle':
      case 'doublecradle': {
        const zs = spec.frame === 'cradle' ? [0] : [-0.1, 0.1]
        return (
          <>
            <Pipe points={spine} radius={0.03} material={frameMat} />
            <Pipe points={sub} radius={0.02} material={frameMat} />
            {zs.map((z) => (
              <Pipe key={z} points={[[headX, headY - 0.04, z], [engX + 0.26, engY - 0.1, z], [engX + 0.2, engY - 0.28, z], [engX - 0.26, engY - 0.28, z], [pivot[0], pivot[1], z]]} radius={0.02} material={frameMat} />
            ))}
            {zs.map((z) => (
              <Rod key={`u${z}`} from={[pivot[0], pivot[1], z]} to={[pivot[0], pivot[1] + 0.25, z * 0.6]} r={0.02} material={frameMat} />
            ))}
          </>
        )
      }
      case 'trellis': {
        const nodesTop: Vec3[] = [
          [headX, headY, 0.08],
          [headX - 0.25, headY - 0.05, 0.12],
          [headX - 0.5, headY - 0.14, 0.12],
          [pivot[0], pivot[1] + 0.25, 0.1],
        ]
        const nodesBot: Vec3[] = [
          [headX - 0.05, headY - 0.1, 0.1],
          [headX - 0.35, headY - 0.26, 0.14],
          [headX - 0.62, headY - 0.3, 0.13],
          [pivot[0], pivot[1] + 0.1, 0.1],
        ]
        const sides = [1, -1]
        return (
          <>
            {sides.map((sg) => (
              <group key={sg}>
                {nodesTop.slice(0, -1).map((p, i) => (
                  <Rod key={`t${i}`} from={[p[0], p[1], p[2] * sg]} to={[nodesTop[i + 1][0], nodesTop[i + 1][1], nodesTop[i + 1][2] * sg]} r={0.014} material={frameMat} />
                ))}
                {nodesBot.slice(0, -1).map((p, i) => (
                  <Rod key={`b${i}`} from={[p[0], p[1], p[2] * sg]} to={[nodesBot[i + 1][0], nodesBot[i + 1][1], nodesBot[i + 1][2] * sg]} r={0.014} material={frameMat} />
                ))}
                {nodesTop.map((p, i) => (
                  <Rod key={`z${i}`} from={[p[0], p[1], p[2] * sg]} to={[nodesBot[i][0], nodesBot[i][1], nodesBot[i][2] * sg]} r={0.012} material={frameMat} />
                ))}
                {nodesTop.slice(0, -1).map((p, i) => (
                  <Rod key={`d${i}`} from={[p[0], p[1], p[2] * sg]} to={[nodesBot[i + 1][0], nodesBot[i + 1][1], nodesBot[i + 1][2] * sg]} r={0.012} material={frameMat} />
                ))}
              </group>
            ))}
            <Pipe points={sub} radius={0.016} material={frameMat} />
            <Rod from={[pivot[0], pivot[1] + 0.25, 0.1]} to={[pivot[0], pivot[1] + 0.25, -0.1]} r={0.016} material={frameMat} />
          </>
        )
      }
      case 'perimeter':
      case 'twinspar': {
        const beamMat = spec.frameMaterial === 'steel' ? frameMat : mats.alu
        return (
          <>
            {[1, -1].map((sg) => (
              <group key={sg}>
                <Pipe points={[[headX, headY - 0.02, 0.06 * sg], [headX - 0.2, headY - 0.1, 0.17 * sg], [pivot[0] + 0.05, pivot[1] + 0.18, 0.17 * sg], [pivot[0], pivot[1], 0.15 * sg]]} radius={spec.frame === 'twinspar' ? 0.045 : 0.035} material={beamMat} segments={24} />
              </group>
            ))}
            <Pipe points={sub} radius={0.02} material={frameMat} />
            <Rod from={[pivot[0] + 0.05, pivot[1] + 0.18, 0.17]} to={[pivot[0] + 0.05, pivot[1] + 0.18, -0.17]} r={0.03} material={beamMat} />
          </>
        )
      }
      case 'monocoque':
        return (
          <>
            <RoundedBox args={[0.55, 0.26, 0.42]} radius={0.08} smoothness={5} position={[(headX + pivot[0]) / 2 - 0.05, headY - 0.18, 0]} rotation={[0, 0, -0.18]} material={mats.paint} castShadow />
            <Pipe points={sub} radius={0.02} material={frameMat} />
          </>
        )
      default:
        return <Pipe points={spine} radius={0.03} material={frameMat} />
    }
  })()

  // shocks
  const shocks = (() => {
    const mono = spec.shock !== 'dual'
    if (mono) {
      return (
        <group>
          <Rod from={[pivot[0] - 0.02, pivot[1] + 0.3, 0]} to={[pivot[0] - 0.14, pivot[1] + 0.02, 0]} r={0.02} material={mats.dark} />
          <Rod from={[pivot[0] - 0.05, pivot[1] + 0.24, 0]} to={[pivot[0] - 0.11, pivot[1] + 0.1, 0]} r={0.034} material={mats.accent} />
          {spec.shock === 'linkage' && <RoundedBox args={[0.12, 0.03, 0.06]} radius={0.01} position={[pivot[0] - 0.12, pivot[1] - 0.02, 0]} material={mats.alu} />}
          {spec.shock === 'semiactive' && <RoundedBox args={[0.05, 0.05, 0.05]} radius={0.01} position={[pivot[0] + 0.04, pivot[1] + 0.3, 0.09]} material={mats.dark} />}
        </group>
      )
    }
    return (
      <>
        {[0.15, -0.15].map((z) => (
          <group key={z}>
            <Rod from={[seatBack - 0.05, s.seatH - 0.07, z]} to={[rearX + 0.06, s.wheelR + 0.02, z]} r={0.014} material={mats.chrome} />
            <Rod from={[seatBack - 0.06, s.seatH - 0.1, z]} to={[rearX + 0.03, s.wheelR + 0.16, z]} r={0.03} material={mats.accent} />
          </group>
        ))}
      </>
    )
  })()

  // exhaust routing
  const exhaust = (() => {
    if (ev || s.scooter) return null
    const cyl = spec.engine.cylinders
    const twinPipes = spec.engine.layout === 'v' || spec.engine.layout === 'boxer' || spec.category === 'cruiser'
    const mufflerLow: Vec3 = [rearX + 0.1, s.wheelR - 0.02, 0.2]
    const mufflerHigh: Vec3 = [rearX - 0.02, s.seatH - 0.14, 0.17]
    const target = s.exhaustHigh ? mufflerHigh : mufflerLow
    const header = (startZ: number, side: number, key: string) => (
      <Pipe key={key} points={[[engX + 0.12, engY + 0.12, startZ], [engX + 0.3, engY - 0.02, 0.1 * side + startZ * 0.4], [engX + 0.26, engY - 0.26, 0.16 * side], [engX - 0.1, engY - 0.3, 0.17 * side], [target[0] - 0.25, target[1] + (s.exhaustHigh ? -0.1 : 0.02), target[2] * side], [target[0], target[1], target[2] * side]]} radius={0.022} material={mats.chrome} segments={48} />
    )
    const muffler = (side: number, key: string) => (
      <group key={key} position={[target[0] + 0.02, target[1], target[2] * side]} rotation={[0, 0, s.exhaustHigh ? 0.25 : 0.08]}>
        <mesh material={spec.quality >= 4 ? mats.carbon : mats.chrome} castShadow>
          <cylinderGeometry args={[0.055, 0.05, 0.42, 36]} />
        </mesh>
        <mesh material={mats.dark} position={[0, -0.21, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.02, 24]} />
        </mesh>
      </group>
    )
    const pipeCount = twinPipes && cyl >= 2 ? 2 : 1
    return (
      <group>
        {pipeCount === 2 ? [header(0.06, 1, 'h1'), header(-0.06, -1, 'h2'), muffler(1, 'm1'), muffler(-1, 'm2')] : [header(0, 1, 'h1'), muffler(1, 'm1')]}
      </group>
    )
  })()

  const tankGeo = useMemo(() => tankGeometry(s.tankLen, s.tankH, s.tankW), [s.tankLen, s.tankH, s.tankW])

  const seatPts: [number, number][] = [
    [seatFront + 0.02, s.seatH + 0.02],
    [seatFront - s.seatLen * 0.55, s.seatH + 0.04],
    [seatBack + 0.02, s.seatH + 0.03 + s.tailKick * 0.35],
    [seatBack, s.seatH - 0.02 + s.tailKick * 0.35],
    [seatFront - 0.02, s.seatH - 0.05],
  ]
  const tailPts: [number, number][] = [
    [seatBack + 0.08, s.seatH - 0.03 + s.tailKick * 0.3],
    [seatBack - s.tailLen, s.seatH - 0.02 + s.tailKick],
    [seatBack - s.tailLen - 0.02, s.seatH - 0.1 + s.tailKick],
    [seatBack + 0.04, s.seatH - 0.14],
  ]

  const front = { x: headX + 0.1, y: headY + 0.04 }

  return (
    <group>
      <Wheel r={s.wheelR} x={rearX} type={spec.wheels} tires={spec.tires} spin={spin} mats={mats} brake={rearBrake} side="rear" />
      <Wheel r={s.wheelR} x={frontX} type={spec.wheels} tires={spec.tires} spin={spin} mats={mats} brake={frontBrake} side="front" />

      {/* forks + triple clamps */}
      <Pop key={`fork-${spec.fork}`}>
        {[0.085, -0.085].map(forkTube)}
        <RoundedBox args={[0.1, 0.035, 0.24]} radius={0.01} position={[headX, headY + 0.07, 0]} material={mats.dark} />
        <RoundedBox args={[0.09, 0.035, 0.24]} radius={0.01} position={[headX + 0.02, headY - 0.06, 0]} material={mats.dark} />
      </Pop>
      <Rod from={[headX - 0.01, headY - 0.1, 0]} to={[headX + 0.01, headY + 0.1, 0]} r={0.04} material={frameMat} />

      {/* bars, controls, mirrors */}
      {s.clipOns ? (
        <>
          {[1, -1].map((sg) => (
            <Rod key={sg} from={[barX, barY, 0.1 * sg]} to={[barX - 0.08, barY - 0.02, (s.barWidth / 2) * sg]} r={0.014} material={mats.dark} />
          ))}
        </>
      ) : (
        <Pipe points={[[barX - 0.06, barY - 0.04, -s.barWidth / 2], [barX - 0.02, barY, -s.barWidth * 0.25], [barX, barY, 0], [barX - 0.02, barY, s.barWidth * 0.25], [barX - 0.06, barY - 0.04, s.barWidth / 2]]} radius={0.014} material={mats.dark} />
      )}
      <Rod from={[headX, headY + 0.09, 0]} to={[barX, barY - 0.01, 0]} r={0.03} material={mats.dark} />
      {[1, -1].map((sg) => (
        <group key={sg}>
          <mesh material={mats.rubber} position={[barX - 0.06, barY - 0.03, (s.barWidth / 2 - 0.04) * sg]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.019, 0.019, 0.12, 20]} />
          </mesh>
          {!isSport && (
            <>
              <Rod from={[barX - 0.04, barY, (s.barWidth / 2 - 0.1) * sg]} to={[barX - 0.1, barY + 0.14, (s.barWidth / 2 + 0.03) * sg]} r={0.006} material={mats.chrome} />
              <RoundedBox args={[0.02, 0.07, 0.1]} radius={0.01} smoothness={4} position={[barX - 0.1, barY + 0.15, (s.barWidth / 2 + 0.04) * sg]} material={mats.dark} />
            </>
          )}
        </group>
      ))}
      {/* dash */}
      <Pop key={`dash-${hasDash}`} position={[headX - 0.08, headY + 0.13, 0]}>
        {hasDash ? (
          <group rotation={[0, 0, 0.5]}>
            <RoundedBox args={[0.02, 0.09, 0.15]} radius={0.008} material={mats.dark} />
            <mesh material={mats.screen} position={[0.011, 0, 0]}>
              <boxGeometry args={[0.002, 0.07, 0.13]} />
            </mesh>
          </group>
        ) : (
          <group rotation={[0, 0, 0.6]}>
            {(s.clipOns || isSport ? [0] : [0.055, -0.055]).map((z) => (
              <mesh key={z} material={mats.chrome} position={[0, 0, z]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.045, 0.045, 0.04, 28]} />
              </mesh>
            ))}
          </group>
        )}
      </Pop>

      {/* headlight */}
      <Pop key={`light-${s.roundLight}-${spec.fairing}`} position={[front.x, front.y, 0]}>
        {s.roundLight ? (
          <group rotation={[0, 0, -Math.PI / 2]}>
            <mesh material={mats.chrome} castShadow>
              <cylinderGeometry args={[0.095, 0.085, 0.11, 40]} />
            </mesh>
            <mesh material={mats.lens} position={[0, 0.056, 0]}>
              <cylinderGeometry args={[0.085, 0.085, 0.004, 40]} />
            </mesh>
          </group>
        ) : (
          <group>
            <RoundedBox args={[0.1, 0.12, 0.3]} radius={0.03} smoothness={4} rotation={[0, 0, -0.25]} material={mats.paint} castShadow />
            {[0.08, -0.08].map((z) => (
              <mesh key={z} material={mats.lens} position={[0.05, 0.01, z]} rotation={[0, 0, Math.PI / 2 - 0.25]}>
                <cylinderGeometry args={[0.035, 0.035, 0.004, 24]} />
              </mesh>
            ))}
          </group>
        )}
      </Pop>

      {/* frame */}
      <Pop key={`frame-${spec.frame}`}>{frameMembers}</Pop>

      {/* swingarm */}
      {[0.1, -0.1].map((z) => (
        <Pipe key={z} points={[[pivot[0], pivot[1], z], [(pivot[0] + rearX) / 2, s.wheelR + 0.04, z * 1.1], [rearX, s.wheelR, z]]} radius={0.022} material={spec.frameMaterial === 'aluminum' ? mats.alu : frameMat} segments={16} />
      ))}
      <Rod from={[pivot[0], pivot[1], 0.12]} to={[pivot[0], pivot[1], -0.12]} r={0.03} material={mats.alu} />
      <Pop key={`shock-${spec.shock}`}>{shocks}</Pop>

      {/* chain / belt */}
      {!s.scooter && (
        <Pipe closed points={[[engX - 0.16, engY - 0.1, -0.13], [(engX + rearX) / 2, s.wheelR + 0.09, -0.13], [rearX, s.wheelR + 0.07, -0.13], [rearX, s.wheelR - 0.07, -0.13], [(engX + rearX) / 2, s.wheelR - 0.02, -0.13], [engX - 0.16, engY - 0.18, -0.13]]} radius={ev ? 0.008 : 0.006} material={ev ? mats.rubber : mats.dark} segments={40} />
      )}

      {/* powertrain */}
      {!s.scooter && (
        <Pop key={`eng-${ev}-${spec.engine.layout}-${spec.engine.cylinders}-${spec.engine.cooling}`}>
          {ev ? <Battery x={engX} y={engY + 0.02} mats={mats} hub={spec.engine.motorType === 'hub'} /> : <Engine x={engX} y={engY} layout={spec.engine.layout} cylinders={spec.engine.cylinders} cooling={spec.engine.cooling} mats={mats} />}
        </Pop>
      )}
      <Pop key={`exh-${s.exhaustHigh}-${spec.engine.layout}-${spec.engine.cylinders}-${spec.quality >= 4}`}>{exhaust}</Pop>

      {/* bodywork */}
      {!s.scooter && (
        <Pop key={`tank-${spec.category}`} position={[tankX, tankY, 0]}>
          <mesh geometry={tankGeo} material={mats.paint} castShadow />
          <mesh material={mats.chrome} position={[0.05, s.tankH / 2 - 0.004, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.012, 24]} />
          </mesh>
          <RoundedBox args={[s.tankLen * 0.78, 0.004, 0.07]} radius={0.002} position={[0, s.tankH / 2 - 0.006, 0]} material={mats.accent} />
        </Pop>
      )}
      <Extruded points={seatPts} depth={0.28} bevel={0.025} material={mats.leather} />
      <Pop key={`tail-${spec.category}`}>
        <Extruded points={tailPts} depth={0.26} bevel={0.025} material={mats.paint} />
        <RoundedBox args={[0.03, 0.04, 0.16]} radius={0.01} position={[seatBack - s.tailLen - 0.02, s.seatH - 0.04 + s.tailKick, 0]} material={mats.tail} />
        <RoundedBox args={[0.004, 0.08, 0.14]} radius={0.002} position={[seatBack - s.tailLen - 0.03, s.seatH - 0.16 + s.tailKick * 0.6, 0]} rotation={[0, 0, 0.3]} material={mats.alu} />
      </Pop>

      {/* fenders */}
      <mesh position={[rearX, s.wheelR, 0]} rotation={[0, 0, Math.PI * 0.22]} material={s.tall && spec.category === 'offroad' ? mats.paint : mats.paint} scale={[1, 1, 2.6]} castShadow>
        <torusGeometry args={[s.wheelR + 0.045, 0.022, 10, 36, Math.PI * 0.55]} />
      </mesh>
      <mesh position={[frontX, s.wheelR + (s.tall ? 0.09 : 0), 0]} rotation={[0, 0, Math.PI * (s.tall ? 0.42 : 0.3)]} material={mats.paint} scale={[1, 1, 2.6]} castShadow>
        <torusGeometry args={[s.wheelR + 0.045, 0.022, 10, 36, Math.PI * (s.tall ? 0.4 : 0.5)]} />
      </mesh>

      {/* scooter shell */}
      {s.scooter && (
        <Pop key="scooter">
          <RoundedBox args={[0.62, 0.07, 0.42]} radius={0.03} smoothness={4} position={[engX + 0.12, s.wheelR + 0.06, 0]} material={mats.paint} castShadow />
          <RoundedBox args={[0.08, 0.62, 0.48]} radius={0.04} smoothness={5} position={[headX + 0.02, s.wheelR + 0.38, 0]} rotation={[0, 0, -0.14]} material={mats.paint} castShadow />
          <RoundedBox args={[0.74, 0.32, 0.42]} radius={0.1} smoothness={5} position={[rearX + 0.26, s.seatH - 0.16, 0]} material={mats.paint} castShadow />
          <RoundedBox args={[0.3, 0.2, 0.3]} radius={0.06} smoothness={4} position={[rearX + 0.1, s.wheelR + 0.1, 0.05]} material={mats.engine} castShadow />
          <RoundedBox args={[0.04, 0.3, 0.3]} radius={0.015} position={[headX - 0.02, s.wheelR + 0.7, 0]} rotation={[0, 0, -0.1]} material={mats.paint} />
        </Pop>
      )}

      {/* fairings */}
      <Pop key={`fair-${spec.fairing}-${spec.category}`}>
        {spec.fairing !== 'none' && (
          <Extruded points={[[front.x + 0.08, front.y + 0.18], [front.x - 0.14, front.y + 0.3], [front.x - 0.3, front.y + 0.14], [front.x - 0.22, front.y - 0.2], [front.x + 0.04, front.y - 0.18]]} depth={0.42} bevel={0.05} material={mats.paint} position={[0, 0, 0]} />
        )}
        {spec.fairing !== 'none' && <Extruded points={[[front.x - 0.08, front.y + 0.26], [front.x - 0.2, front.y + 0.42], [front.x - 0.32, front.y + 0.36], [front.x - 0.28, front.y + 0.22]]} depth={0.34} bevel={0.01} material={mats.glass} />}
        {(spec.fairing === 'full' || spec.fairing === 'touring' || spec.fairing === 'winglets') &&
          [1, -1].map((sg) => (
            <Extruded key={sg} points={[[headX - 0.05, headY - 0.1], [engX + 0.3, engY + 0.2], [engX + 0.34, engY - 0.26], [engX - 0.1, engY - 0.3], [engX - 0.2, engY + 0.05], [tankX - 0.1, tankY - s.tankH * 0.4]]} depth={0.035} bevel={0.012} material={mats.paint} position={[0, 0, 0.21 * sg]} rotation={[0, 0.08 * sg, 0]} />
          ))}
        {spec.fairing === 'touring' &&
          [1, -1].map((sg) => (
            <RoundedBox key={sg} args={[0.46, 0.34, 0.24]} radius={0.06} smoothness={5} position={[seatBack - 0.08, s.seatH - 0.06, 0.3 * sg]} material={mats.paint} castShadow />
          ))}
        {spec.fairing === 'touring' && <RoundedBox args={[0.4, 0.3, 0.46]} radius={0.07} smoothness={5} position={[seatBack - 0.18, s.seatH + 0.2 + s.tailKick * 0.3, 0]} material={mats.paint} castShadow />}
        {spec.fairing === 'winglets' &&
          [1, -1].map((sg) => (
            <group key={sg}>
              <Extruded points={[[front.x - 0.08, front.y - 0.02], [front.x - 0.26, front.y + 0.02], [front.x - 0.3, front.y - 0.03], [front.x - 0.1, front.y - 0.07]]} depth={0.16} bevel={0.004} material={mats.carbon} position={[0, 0, 0.3 * sg]} rotation={[0.25 * sg, 0, 0]} />
              <Extruded points={[[front.x - 0.14, front.y - 0.14], [front.x - 0.3, front.y - 0.1], [front.x - 0.33, front.y - 0.15], [front.x - 0.16, front.y - 0.19]]} depth={0.14} bevel={0.004} material={mats.carbon} position={[0, 0, 0.29 * sg]} rotation={[0.25 * sg, 0, 0]} />
            </group>
          ))}
      </Pop>

      {/* footpegs & stand */}
      {[1, -1].map((sg) => (
        <Rod key={sg} from={[pivot[0] + 0.05, pivot[1] - 0.02, 0.14 * sg]} to={[pivot[0] + 0.05, pivot[1] - 0.02, 0.26 * sg]} r={0.012} material={mats.dark} />
      ))}
      <Rod from={[pivot[0] - 0.05, pivot[1] - 0.04, -0.12]} to={[pivot[0] - 0.12, 0.01, -0.2]} r={0.01} material={mats.dark} />
    </group>
  )
}

function Scene({ spec, autoRotate, interactive }: { spec: BikeSpec; autoRotate: boolean; interactive: boolean }) {
  const mats = useMaterials(spec.paint, spec.accent, spec.finish, spec.frameMaterial, spec.frame)
  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={6} position={[0, 4, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={2.5} position={[-4, 1.5, 2]} rotation={[0, Math.PI / 3, 0]} scale={[4, 1.2, 1]} color="#dfe9ff" />
        <Lightformer form="rect" intensity={2.5} position={[4, 1.5, -2]} rotation={[0, -Math.PI / 3, 0]} scale={[4, 1.2, 1]} color="#ffe9d6" />
        <Lightformer form="ring" intensity={1.8} position={[0, 1, -5]} scale={3} color="#22c8a8" />
        <Lightformer form="rect" intensity={1} position={[0, 0.3, 5]} scale={[6, 0.4, 1]} color="#ff6a1a" />
      </Environment>
      <ambientLight intensity={0.15} />
      <directionalLight position={[3, 5, 2]} intensity={1.4} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <spotLight position={[-4, 4, -2]} intensity={14} angle={0.5} penumbra={0.9} color="#cfe6ff" />
      <group position={[0, -0.42, 0]}>
        <Pop key={spec.category}>
          <BikeModel spec={spec} mats={mats} />
        </Pop>
        <ContactShadows position={[0, 0.001, 0]} opacity={0.75} scale={5} blur={2.4} far={1.6} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
          <circleGeometry args={[2.4, 64]} />
          <MeshReflectorMaterial blur={[400, 120]} resolution={512} mixBlur={1} mixStrength={14} roughness={0.9} depthScale={1} minDepthThreshold={0.4} maxDepthThreshold={1.3} color="#0f141a" metalness={0.6} mirror={0.45} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0005, 0]}>
          <ringGeometry args={[1.45, 1.47, 96]} />
          <meshBasicMaterial color="#ff6a1a" transparent opacity={0.35} />
        </mesh>
      </group>
      <OrbitControls enablePan={false} enableZoom={interactive} enableRotate={interactive} enableDamping dampingFactor={0.08} autoRotate={autoRotate} autoRotateSpeed={interactive ? 0.7 : 1.1} minDistance={1.6} maxDistance={4.5} maxPolarAngle={Math.PI / 2.03} target={[0, 0.08, 0]} />
    </>
  )
}

export function Bike3D({ spec, autoRotate = true, interactive = true, className }: { spec: BikeSpec; autoRotate?: boolean; interactive?: boolean; className?: string }) {
  return (
    <div className={className} style={{ background: 'radial-gradient(ellipse 80% 70% at 50% 60%, #1c2630 0%, #0f141a 70%)' }}>
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [1.3, 0.75, 2.5], fov: 30 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }} style={{ background: 'transparent' }}>
        <Suspense fallback={null}>
          <Scene spec={spec} autoRotate={autoRotate} interactive={interactive} />
        </Suspense>
      </Canvas>
    </div>
  )
}
