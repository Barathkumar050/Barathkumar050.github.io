'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BikeCategory, Fairing, Finish, WheelType } from '@/lib/game/types'

interface BikeShape {
  wheelR: number
  wheelbase: number
  tankLen: number
  tankH: number
  seatH: number
  rake: number
  barRise: number
  fenderFront: boolean
  tall: boolean
  electric: boolean
  cylinders: number
  exhaustHigh: boolean
  scooter: boolean
}

function shapeFor(category: BikeCategory, cylinders: number, electric: boolean): BikeShape {
  const base: BikeShape = { wheelR: 0.32, wheelbase: 1.45, tankLen: 0.5, tankH: 0.26, seatH: 0.78, rake: 0.45, barRise: 0.1, fenderFront: true, tall: false, electric, cylinders, exhaustHigh: false, scooter: false }
  switch (category) {
    case 'scooter':
      return { ...base, wheelR: 0.22, wheelbase: 1.3, tankLen: 0.2, tankH: 0.1, seatH: 0.75, rake: 0.5, barRise: 0.35, scooter: true }
    case 'cruiser':
      return { ...base, wheelR: 0.33, wheelbase: 1.7, tankLen: 0.55, tankH: 0.22, seatH: 0.66, rake: 0.6, barRise: 0.3 }
    case 'touring':
      return { ...base, wheelR: 0.33, wheelbase: 1.68, tankLen: 0.6, tankH: 0.3, seatH: 0.76, rake: 0.5, barRise: 0.25 }
    case 'sport':
      return { ...base, wheelR: 0.31, wheelbase: 1.42, tankLen: 0.5, tankH: 0.3, seatH: 0.82, rake: 0.4, barRise: -0.05 }
    case 'offroad':
      return { ...base, wheelR: 0.36, wheelbase: 1.48, tankLen: 0.38, tankH: 0.22, seatH: 0.95, rake: 0.48, barRise: 0.3, tall: true, exhaustHigh: true }
    case 'adventure':
      return { ...base, wheelR: 0.35, wheelbase: 1.55, tankLen: 0.6, tankH: 0.34, seatH: 0.9, rake: 0.48, barRise: 0.28, tall: true, exhaustHigh: true }
    case 'cafe':
      return { ...base, wheelR: 0.32, wheelbase: 1.42, tankLen: 0.58, tankH: 0.24, seatH: 0.78, rake: 0.42, barRise: -0.08 }
    case 'electric':
      return { ...base, wheelR: 0.31, wheelbase: 1.45, tankLen: 0.55, tankH: 0.3, seatH: 0.8, rake: 0.44, barRise: 0.05, electric: true }
    default:
      return base
  }
}

function Wheel({ r, x, type, spin }: { r: number; x: number; type: WheelType; spin: React.MutableRefObject<number> }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    if (ref.current) ref.current.rotation.z = -spin.current / r
  })
  const spokes = type === 'spoke' ? 12 : type === 'steel' ? 0 : type === 'alloy' ? 5 : type === 'forged' ? 6 : 3
  const rimColor = type === 'carbon' ? '#1b1f24' : type === 'steel' ? '#7a848e' : '#b8c0c8'
  return (
    <group position={[x, r, 0]}>
      <group ref={ref}>
        <mesh castShadow>
          <torusGeometry args={[r - 0.045, 0.045, 12, 40]} />
          <meshStandardMaterial color="#1a1c1f" roughness={0.95} />
        </mesh>
        <mesh>
          <torusGeometry args={[r - 0.09, 0.012, 8, 40]} />
          <meshStandardMaterial color={rimColor} metalness={0.8} roughness={0.3} />
        </mesh>
        {spokes === 0 ? (
          <mesh>
            <cylinderGeometry args={[r - 0.1, r - 0.1, 0.03, 32]} />
            <meshStandardMaterial color={rimColor} metalness={0.7} roughness={0.35} />
          </mesh>
        ) : (
          Array.from({ length: spokes }).map((_, i) => (
            <mesh key={i} rotation={[0, 0, (i / spokes) * Math.PI * 2]} position={[0, (r - 0.1) / 2, 0]}>
              <boxGeometry args={[spokes > 8 ? 0.008 : 0.03, r - 0.1, spokes > 8 ? 0.008 : 0.025]} />
              <meshStandardMaterial color={rimColor} metalness={0.8} roughness={0.3} />
            </mesh>
          ))
        )}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.12, 16]} />
          <meshStandardMaterial color="#8a939c" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
      {/* brake disc */}
      <mesh position={[0, 0, 0.07]}>
        <cylinderGeometry args={[r * 0.55, r * 0.55, 0.01, 32]} />
        <meshStandardMaterial color="#9aa3ab" metalness={0.9} roughness={0.35} />
      </mesh>
    </group>
  )
}

function Tube({ from, to, radius = 0.02, color = '#2e3640' }: { from: [number, number, number]; to: [number, number, number]; radius?: number; color?: string }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const length = dir.length()
    const position = a.clone().add(b).multiplyScalar(0.5)
    const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
    return { position, quaternion, length }
  }, [from, to])
  return (
    <mesh position={position} quaternion={quaternion} castShadow>
      <cylinderGeometry args={[radius, radius, length, 10]} />
      <meshStandardMaterial color={color} metalness={0.6} roughness={0.4} />
    </mesh>
  )
}

function BikeModel({ shape, paint, accent, finish, fairing, wheels, autoRotate }: { shape: BikeShape; paint: string; accent: string; finish: Finish; fairing: Fairing; wheels: WheelType; autoRotate: boolean }) {
  const group = useRef<THREE.Group>(null)
  const spin = useRef(0)
  useFrame((_, dt) => {
    spin.current += dt * 0.6
    if (autoRotate && group.current) group.current.rotation.y += dt * 0.35
  })
  const paintMat = useMemo(
    () => ({
      color: paint,
      metalness: finish === 'metallic' ? 0.85 : finish === 'gloss' ? 0.3 : 0.05,
      roughness: finish === 'matte' ? 0.9 : finish === 'metallic' ? 0.25 : 0.2,
    }),
    [paint, finish],
  )
  const half = shape.wheelbase / 2
  const rearX = -half
  const frontX = half
  const headY = shape.seatH + 0.12
  const headX = frontX - 0.22
  const engineY = shape.wheelR + 0.22
  const engineX = -0.05
  const swingY = shape.wheelR

  return (
    <group ref={group} position={[0, 0, 0]}>
      <Wheel r={shape.wheelR} x={rearX} type={wheels} spin={spin} />
      <Wheel r={shape.wheelR} x={frontX} type={wheels} spin={spin} />

      {/* fork */}
      <Tube from={[headX, headY, 0.07]} to={[frontX, shape.wheelR, 0.07]} radius={0.022} color="#9aa3ab" />
      <Tube from={[headX, headY, -0.07]} to={[frontX, shape.wheelR, -0.07]} radius={0.022} color="#9aa3ab" />
      {/* handlebars */}
      <Tube from={[headX - 0.05, headY + 0.12 + shape.barRise, -0.32]} to={[headX - 0.05, headY + 0.12 + shape.barRise, 0.32]} radius={0.015} color="#1b1f24" />
      <Tube from={[headX, headY, 0]} to={[headX - 0.05, headY + 0.12 + shape.barRise, 0]} radius={0.03} color="#2e3640" />
      {/* headlight */}
      <mesh position={[headX + 0.06, headY + 0.02, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.08, 20]} />
        <meshStandardMaterial color="#e9eef2" emissive="#f7f3d0" emissiveIntensity={0.5} />
      </mesh>

      {/* frame */}
      <Tube from={[headX, headY, 0]} to={[rearX + 0.35, shape.seatH - 0.1, 0]} radius={0.028} />
      <Tube from={[headX, headY - 0.05, 0]} to={[engineX - 0.1, engineY - 0.15, 0]} radius={0.026} />
      <Tube from={[rearX + 0.35, shape.seatH - 0.1, 0]} to={[engineX + 0.1, engineY - 0.15, 0]} radius={0.026} />
      <Tube from={[rearX + 0.35, shape.seatH - 0.1, 0]} to={[rearX - 0.05, shape.seatH - 0.08, 0]} radius={0.024} />
      {/* swingarm */}
      <Tube from={[engineX + 0.1, swingY + 0.02, 0.08]} to={[rearX, swingY, 0.08]} radius={0.02} color="#3a434d" />
      <Tube from={[engineX + 0.1, swingY + 0.02, -0.08]} to={[rearX, swingY, -0.08]} radius={0.02} color="#3a434d" />
      {/* rear shock */}
      <Tube from={[rearX + 0.3, shape.seatH - 0.12, 0.1]} to={[rearX + 0.1, swingY + 0.04, 0.1]} radius={0.018} color={accent} />

      {/* engine or battery */}
      {shape.electric ? (
        <mesh position={[engineX, engineY, 0]} castShadow>
          <boxGeometry args={[0.55, 0.36, 0.26]} />
          <meshStandardMaterial color="#20262d" metalness={0.5} roughness={0.5} />
        </mesh>
      ) : (
        <group position={[engineX, engineY, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.36, 0.28, 0.3]} />
            <meshStandardMaterial color="#5b6670" metalness={0.8} roughness={0.35} />
          </mesh>
          {Array.from({ length: Math.min(shape.cylinders, 4) }).map((_, i) => {
            const n = Math.min(shape.cylinders, 4)
            const z = n === 1 ? 0 : (i - (n - 1) / 2) * 0.1
            return (
              <mesh key={i} position={[0.06, 0.2, z]} rotation={[0, 0, 0.25]}>
                <cylinderGeometry args={[0.055, 0.065, 0.2, 14]} />
                <meshStandardMaterial color="#8d969f" metalness={0.8} roughness={0.3} />
              </mesh>
            )
          })}
        </group>
      )}
      {/* exhaust */}
      {!shape.electric && (
        <Tube
          from={[engineX + 0.15, engineY - 0.05, 0.14]}
          to={shape.exhaustHigh ? [rearX - 0.05, shape.seatH - 0.15, 0.16] : [rearX + 0.05, shape.wheelR - 0.05, 0.18]}
          radius={0.035}
          color="#c3c9cf"
        />
      )}

      {/* tank */}
      <mesh position={[engineX + 0.1, shape.seatH + 0.02, 0]} scale={[shape.tankLen * 0.55, shape.tankH * 0.55, 0.17]} castShadow>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial {...paintMat} />
      </mesh>
      {/* seat */}
      <mesh position={[rearX + 0.35, shape.seatH + 0.02, 0]} castShadow>
        <boxGeometry args={[0.6, 0.08, 0.3]} />
        <meshStandardMaterial color="#17191c" roughness={1} />
      </mesh>
      {/* tail */}
      <mesh position={[rearX + 0.02, shape.seatH, 0]} rotation={[0, 0, 0.3]} castShadow>
        <boxGeometry args={[0.3, 0.07, 0.26]} />
        <meshStandardMaterial {...paintMat} />
      </mesh>
      {/* rear fender */}
      <mesh position={[rearX, shape.wheelR + 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[shape.wheelR + 0.03, 0.02, 8, 24, Math.PI * 0.6]} />
        <meshStandardMaterial {...paintMat} />
      </mesh>
      {/* front fender */}
      {shape.fenderFront && (
        <mesh position={[frontX, shape.wheelR + 0.02, 0]} rotation={[Math.PI / 2, 0, Math.PI * 0.2]}>
          <torusGeometry args={[shape.wheelR + 0.03, 0.02, 8, 24, Math.PI * 0.5]} />
          <meshStandardMaterial {...paintMat} />
        </mesh>
      )}

      {shape.scooter && (
        <>
          {/* floorboard */}
          <mesh position={[engineX + 0.1, shape.wheelR + 0.05, 0]} castShadow>
            <boxGeometry args={[0.6, 0.06, 0.4]} />
            <meshStandardMaterial {...paintMat} />
          </mesh>
          {/* leg shield */}
          <mesh position={[headX + 0.02, shape.wheelR + 0.35, 0]} rotation={[0, 0, -0.15]} castShadow>
            <boxGeometry args={[0.06, 0.6, 0.46]} />
            <meshStandardMaterial {...paintMat} />
          </mesh>
          {/* rear body */}
          <mesh position={[rearX + 0.2, shape.seatH - 0.14, 0]} castShadow>
            <boxGeometry args={[0.7, 0.3, 0.4]} />
            <meshStandardMaterial {...paintMat} />
          </mesh>
        </>
      )}

      {/* fairings */}
      {(fairing === 'half' || fairing === 'full' || fairing === 'touring' || fairing === 'winglets') && (
        <mesh position={[headX + 0.02, headY + 0.08, 0]} rotation={[0, 0, -0.25]} castShadow>
          <boxGeometry args={[0.2, 0.3, 0.5]} />
          <meshStandardMaterial {...paintMat} />
        </mesh>
      )}
      {(fairing === 'full' || fairing === 'touring' || fairing === 'winglets') && (
        <>
          <mesh position={[engineX + 0.05, engineY + 0.02, 0.2]} rotation={[0, 0.1, 0.05]} castShadow>
            <boxGeometry args={[0.7, 0.42, 0.03]} />
            <meshStandardMaterial {...paintMat} />
          </mesh>
          <mesh position={[engineX + 0.05, engineY + 0.02, -0.2]} rotation={[0, -0.1, 0.05]} castShadow>
            <boxGeometry args={[0.7, 0.42, 0.03]} />
            <meshStandardMaterial {...paintMat} />
          </mesh>
        </>
      )}
      {fairing === 'touring' && (
        <>
          <mesh position={[headX - 0.02, headY + 0.32, 0]} rotation={[0, 0, -0.35]}>
            <boxGeometry args={[0.02, 0.3, 0.5]} />
            <meshStandardMaterial color="#9ec6d8" transparent opacity={0.45} />
          </mesh>
          <mesh position={[rearX - 0.05, shape.seatH + 0.05, 0.28]}>
            <boxGeometry args={[0.45, 0.3, 0.22]} />
            <meshStandardMaterial {...paintMat} />
          </mesh>
          <mesh position={[rearX - 0.05, shape.seatH + 0.05, -0.28]}>
            <boxGeometry args={[0.45, 0.3, 0.22]} />
            <meshStandardMaterial {...paintMat} />
          </mesh>
        </>
      )}
      {fairing === 'winglets' && (
        <>
          <mesh position={[headX + 0.05, headY - 0.05, 0.32]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[0.18, 0.015, 0.14]} />
            <meshStandardMaterial color={accent} metalness={0.3} roughness={0.5} />
          </mesh>
          <mesh position={[headX + 0.05, headY - 0.05, -0.32]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[0.18, 0.015, 0.14]} />
            <meshStandardMaterial color={accent} metalness={0.3} roughness={0.5} />
          </mesh>
        </>
      )}
      {/* accent stripe on tank */}
      <mesh position={[engineX + 0.1, shape.seatH + 0.02 + shape.tankH * 0.55, 0]} scale={[shape.tankLen * 0.5, 0.012, 0.06]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={accent} roughness={0.5} />
      </mesh>
    </group>
  )
}

export function Bike3D({
  category,
  paint,
  accent,
  finish,
  fairing,
  wheels,
  cylinders,
  electric,
  autoRotate = true,
  className,
}: {
  category: BikeCategory
  paint: string
  accent: string
  finish: Finish
  fairing: Fairing
  wheels: WheelType
  cylinders: number
  electric: boolean
  autoRotate?: boolean
  className?: string
}) {
  const shape = useMemo(() => shapeFor(category, cylinders, electric), [category, cylinders, electric])
  return (
    <div className={className}>
      <Canvas shadows dpr={[1, 1.5]} camera={{ position: [2.4, 1.1, 2.6], fov: 32 }} gl={{ antialias: true, alpha: true }} style={{ background: 'transparent' }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.4} />
          <directionalLight position={[3, 5, 2]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
          <directionalLight position={[-3, 2, -2]} intensity={0.5} color="#22c8a8" />
          <hemisphereLight args={['#dfe8f0', '#20272f', 0.7]} />
          <group position={[0, -0.45, 0]}>
            <BikeModel shape={shape} paint={paint} accent={accent} finish={finish} fairing={fairing} wheels={wheels} autoRotate={autoRotate} />
            <ContactShadows position={[0, 0, 0]} opacity={0.6} scale={5} blur={2.2} far={1.5} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
              <circleGeometry args={[1.6, 48]} />
              <meshStandardMaterial color="#1a222b" roughness={1} />
            </mesh>
          </group>
          <OrbitControls enablePan={false} minDistance={2} maxDistance={5} maxPolarAngle={Math.PI / 2.05} target={[0, 0.1, 0]} />
        </Suspense>
      </Canvas>
    </div>
  )
}
