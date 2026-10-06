'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial, OrbitControls } from '@react-three/drei'
import { Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'

import { BUILD_STAGES, FULL_BUILD, type BikeSpec, type BuildStage } from '@/lib/game/spec'
import { Controls, Fairing, Fenders, Headlight, Seat, Stand, Tank } from './three/body'
import { Forks, Frame, RearSuspension, Swingarm } from './three/chassis'
import { Engine, Exhaust } from './three/engine'
import { layoutFor } from './three/layout'
import { useMaterials } from './three/prims'
import { FrontBrakes, Drum, Disc, Caliper, Rim, Tyre } from './three/wheel'

export type { BikeSpec }

/** Drops a part in from above with a little overshoot when it first appears. */
function DropIn({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<THREE.Group>(null)
  const t = useRef(-delay)
  useFrame((_, dt) => {
    if (!ref.current) return
    t.current = Math.min(1.2, t.current + dt * 2.2)
    const k = Math.max(0, t.current)
    const ease = 1 - Math.pow(1 - Math.min(1, k), 3)
    const over = Math.sin(Math.min(1, k) * Math.PI) * 0.03
    ref.current.position.y = (1 - ease) * 0.45 - over
    ref.current.scale.setScalar(0.85 + ease * 0.15)
    ref.current.visible = k > 0
  })
  return <group ref={ref}>{children}</group>
}

function stageIndex(s: BuildStage) {
  return BUILD_STAGES.indexOf(s)
}

export function BikeModel({ spec, stage = FULL_BUILD, animate = true }: { spec: BikeSpec; stage?: number; animate?: boolean }) {
  const geo = useMemo(() => layoutFor(spec), [spec])
  const painted = stage >= stageIndex('paint')
  const seatBrown = spec.category === 'cafe' || spec.category === 'cruiser'
  const mats = useMaterials(spec.paint, spec.accent, spec.finish, spec.frameMaterial, painted, seatBrown)
  const show = (s: BuildStage) => stage >= stageIndex(s)
  const Wrap = animate ? DropIn : ({ children }: { children: ReactNode }) => <>{children}</>

  return (
    <group>
      {show('engine') && (
        <Wrap key={`engine-${spec.engine.layout}-${spec.engine.cylinders}-${spec.engine.cooling}`}>
          <Engine spec={spec} mats={mats} geo={geo} />
        </Wrap>
      )}
      {show('chassis') && (
        <Wrap key={`frame-${spec.frame}-${spec.frameMaterial}`} delay={0.05}>
          <Frame spec={spec} mats={mats} geo={geo} />
          <Swingarm spec={spec} mats={mats} geo={geo} />
          <Stand mats={mats} geo={geo} />
        </Wrap>
      )}
      {show('exhaust') && (
        <Wrap key={`exhaust-${spec.exhaust}-${spec.engine.layout}`} delay={0.05}>
          <Exhaust spec={spec} mats={mats} geo={geo} />
        </Wrap>
      )}
      {show('suspension') && (
        <Wrap key={`susp-${spec.fork}-${spec.shock}`} delay={0.05}>
          <Forks spec={spec} mats={mats} geo={geo} />
          <RearSuspension spec={spec} mats={mats} geo={geo} />
        </Wrap>
      )}
      {show('brakes') && (
        <Wrap key={`brakes-${spec.frontBrake}-${spec.rearDisc}`} delay={0.05}>
          <group position={[geo.fx, geo.rf, 0]}>
            <FrontBrakes r={geo.rf} type={spec.frontBrake} mats={mats} />
          </group>
          <group position={[geo.rx, geo.rr, 0]}>
            {spec.rearDisc ? (
              <>
                <Disc r={geo.rr} side={1} mats={mats} />
                <Caliper r={geo.rr} side={1} mats={mats} color={spec.frontBrake === 'monoblock' ? 'gold' : 'dark'} />
              </>
            ) : (
              <Drum mats={mats} side={1} />
            )}
          </group>
        </Wrap>
      )}
      {show('wheels') && (
        <Wrap key={`wheels-${spec.wheels}-${spec.tires}`} delay={0.05}>
          <group position={[geo.fx, geo.rf, 0]}>
            <Tyre r={geo.rf} tube={geo.tyreF} type={spec.tires} mats={mats} />
            <Rim r={geo.rf - geo.tyreF * 2} type={spec.wheels} mats={mats} />
          </group>
          <group position={[geo.rx, geo.rr, 0]}>
            <Tyre r={geo.rr} tube={geo.tyreR} type={spec.tires} width={spec.category === 'sport' || spec.category === 'cruiser' ? 1.35 : 1.15} mats={mats} />
            <Rim r={geo.rr - geo.tyreR * 2} type={spec.wheels} mats={mats} wide />
          </group>
        </Wrap>
      )}
      {show('body') && (
        <Wrap key={`body-${spec.fairing}-${spec.category}`} delay={0.05}>
          <Tank spec={spec} mats={mats} geo={geo} />
          <Seat spec={spec} mats={mats} geo={geo} />
          <Fenders spec={spec} mats={mats} geo={geo} />
          <Fairing spec={spec} mats={mats} geo={geo} />
          <Headlight spec={spec} mats={mats} geo={geo} />
        </Wrap>
      )}
      {show('electronics') && (
        <Wrap key={`ctrl-${spec.electronics.join('.')}`} delay={0.05}>
          <Controls spec={spec} mats={mats} geo={geo} />
        </Wrap>
      )}
    </group>
  )
}

function Studio({ spec, stage, autoRotate, interactive, swapKey }: { spec: BikeSpec; stage: number; autoRotate: boolean; interactive: boolean; swapKey?: string }) {
  const bounce = useRef<THREE.Group>(null)
  const kick = useRef(0)
  useEffect(() => {
    kick.current = 1
  }, [swapKey])
  useFrame((_, dt) => {
    if (!bounce.current) return
    kick.current = Math.max(0, kick.current - dt * 3)
    const k = kick.current
    bounce.current.position.y = -0.42 - Math.sin(k * Math.PI) * 0.05
    bounce.current.scale.setScalar(1 - Math.sin(k * Math.PI) * 0.02)
  })
  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={7} position={[0, 4, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[7, 3, 1]} />
        <Lightformer form="rect" intensity={3} position={[-4, 1.5, 2.5]} rotation={[0, Math.PI / 3, 0]} scale={[4, 1.4, 1]} color="#dbe9ff" />
        <Lightformer form="rect" intensity={3} position={[4, 1.5, -2.5]} rotation={[0, -Math.PI / 3, 0]} scale={[4, 1.4, 1]} color="#fff1dd" />
        <Lightformer form="ring" intensity={1.6} position={[0, 1, -5]} scale={3.5} color="#8ec5ff" />
        <Lightformer form="rect" intensity={1.2} position={[0, 0.3, 5]} scale={[6, 0.5, 1]} color="#ffffff" />
      </Environment>
      <ambientLight intensity={0.18} />
      <directionalLight position={[3, 5, 2]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <spotLight position={[-4, 4, -2]} intensity={16} angle={0.5} penumbra={0.9} color="#d6e8ff" />
      <group ref={bounce} position={[0, -0.42, 0]}>
        <BikeModel spec={spec} stage={stage} />
        <ContactShadows position={[0, 0.001, 0]} opacity={0.7} scale={5} blur={2.4} far={1.6} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
          <circleGeometry args={[2.4, 64]} />
          <MeshReflectorMaterial blur={[400, 120]} resolution={512} mixBlur={1} mixStrength={12} roughness={0.85} depthScale={1} minDepthThreshold={0.4} maxDepthThreshold={1.3} color="#12264a" metalness={0.5} mirror={0.4} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0005, 0]}>
          <ringGeometry args={[1.45, 1.47, 96]} />
          <meshBasicMaterial color="#9fd0ff" transparent opacity={0.35} />
        </mesh>
      </group>
      <OrbitControls enablePan={false} enableZoom={interactive} enableRotate={interactive} enableDamping dampingFactor={0.08} autoRotate={autoRotate} autoRotateSpeed={interactive ? 0.7 : 1.1} minDistance={2} maxDistance={5} maxPolarAngle={Math.PI / 2.03} target={[0, 0.08, 0]} />
    </>
  )
}

export function Bike3D({
  spec,
  stage = FULL_BUILD,
  autoRotate = true,
  interactive = true,
  className,
  swapKey,
}: {
  spec: BikeSpec
  stage?: number
  autoRotate?: boolean
  interactive?: boolean
  className?: string
  swapKey?: string
}) {
  return (
    <div className={className} style={{ background: 'radial-gradient(ellipse 80% 70% at 50% 60%, #1d4ed8 0%, #0f2a66 55%, #0a1d47 100%)' }}>
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [1.9, 0.8, 3.2], fov: 30 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }} style={{ background: 'transparent' }}>
        <Suspense fallback={null}>
          <Studio spec={spec} stage={stage} autoRotate={autoRotate} interactive={interactive} swapKey={swapKey} />
        </Suspense>
      </Canvas>
    </div>
  )
}
