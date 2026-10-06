'use client'

import { useMemo } from 'react'
import * as THREE from 'three'

import type { Finish, FrameMaterial } from '@/lib/game/types'

export type Vec3 = [number, number, number]

const UP = new THREE.Vector3(0, 1, 0)

/** Straight tube between two points. */
export function Bar({ from, to, r, material, seg = 20, cap = true }: { from: Vec3; to: Vec3; r: number; material: THREE.Material; seg?: number; cap?: boolean }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const len = dir.length()
    const quat = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize())
    return { pos: a.clone().add(b).multiplyScalar(0.5), quat, len }
  }, [from, to])
  return (
    <mesh position={pos} quaternion={quat} material={material} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, len, seg, 1, !cap]} />
    </mesh>
  )
}

/** Smooth tube following a Catmull-Rom curve through the points. */
export function Tube({ pts, r, material, seg = 48, radial = 16, closed = false }: { pts: Vec3[]; r: number; material: THREE.Material; seg?: number; radial?: number; closed?: boolean }) {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.5)
    return new THREE.TubeGeometry(curve, seg, r, radial, closed)
  }, [pts, r, seg, radial, closed])
  return <mesh geometry={geo} material={material} castShadow receiveShadow />
}

/** Coil spring between two points. */
export function Coil({ from, to, coilR, wireR = 0.009, turns = 7, material }: { from: Vec3; to: Vec3; coilR: number; wireR?: number; turns?: number; material: THREE.Material }) {
  const geo = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const axis = b.clone().sub(a)
    const len = axis.length()
    const n = axis.clone().normalize()
    const quat = new THREE.Quaternion().setFromUnitVectors(UP, n)
    const steps = turns * 16
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const ang = t * turns * Math.PI * 2
      const local = new THREE.Vector3(Math.cos(ang) * coilR, t * len, Math.sin(ang) * coilR)
      pts.push(local.applyQuaternion(quat).add(a))
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps, wireR, 8, false)
  }, [from, to, coilR, wireR, turns])
  return <mesh geometry={geo} material={material} castShadow />
}

/** Lathe solid. Profile is [radius, height] pairs along the local Y axis. */
export function Lathe({ profile, material, segments = 48, smooth = false, ...rest }: { profile: [number, number][]; material: THREE.Material; segments?: number; smooth?: boolean; position?: Vec3; rotation?: Vec3; scale?: Vec3 | number }) {
  const geo = useMemo(() => {
  const raw = profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y))
  // Smooth runs the control points through a spline so bodywork reads as sheet metal, not a polyline.
  // centripetal Catmull-Rom does not overshoot between unevenly spaced points, so the tips stay pointed instead of folding into a flat disc
  const pts = smooth
    ? new THREE.CatmullRomCurve3(raw.map((p) => new THREE.Vector3(p.x, p.y, 0)), false, 'centripetal').getPoints(48).map((p) => new THREE.Vector2(Math.max(0.0001, p.x), p.y))
    : raw
  const g = new THREE.LatheGeometry(pts, segments)
  g.computeVertexNormals()
  return g
  }, [profile, segments, smooth])
  return <mesh geometry={geo} material={material} castShadow receiveShadow {...rest} />
}

/** Curved sheet wrapped around the Z axis (mudguards, fairing skirts). */
export function Arc({ r, width, thick = 0.01, start, length, material, segments = 48, ...rest }: { r: number; width: number; thick?: number; start: number; length: number; material: THREE.Material; segments?: number; position?: Vec3; rotation?: Vec3; scale?: Vec3 }) {
  const geo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.absarc(0, 0, r + thick, start, start + length, false)
    shape.absarc(0, 0, r, start + length, start, true)
    const g = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: segments })
    g.translate(0, 0, -width / 2)
    return g
  }, [r, width, thick, start, length, segments])
  return <mesh geometry={geo} material={material} castShadow receiveShadow {...rest} />
}

/** Extruded 2D outline — used for frame spars, tank sides, fairing panels. */
export function Panel({ outline, depth, material, bevel = 0.012, ...rest }: { outline: [number, number][]; depth: number; material: THREE.Material; bevel?: number; position?: Vec3; rotation?: Vec3; scale?: Vec3 }) {
  const geo = useMemo(() => {
    const shape = new THREE.Shape()
    outline.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)))
    shape.closePath()
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 12 })
    g.translate(0, 0, -depth / 2)
    g.computeVertexNormals()
    return g
  }, [outline, depth, material, bevel])
  return <mesh geometry={geo} material={material} castShadow receiveShadow {...rest} />
}

/** Smooth rounded box with many bevel segments. */
export function Blob({ size, radius = 0.04, material, ...rest }: { size: Vec3; radius?: number; material: THREE.Material; position?: Vec3; rotation?: Vec3; scale?: Vec3 }) {
  const geo = useMemo(() => {
    const [w, h, d] = size
    const r = Math.min(radius, w / 2, h / 2, d / 2)
    const shape = new THREE.Shape()
    const x = -w / 2
    const y = -h / 2
    shape.moveTo(x + r, y)
    shape.lineTo(x + w - r, y)
    shape.quadraticCurveTo(x + w, y, x + w, y + r)
    shape.lineTo(x + w, y + h - r)
    shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    shape.lineTo(x + r, y + h)
    shape.quadraticCurveTo(x, y + h, x, y + h - r)
    shape.lineTo(x, y + r)
    shape.quadraticCurveTo(x, y, x + r, y)
    const g = new THREE.ExtrudeGeometry(shape, { depth: d - r * 2, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 6, curveSegments: 10 })
    g.translate(0, 0, -(d - r * 2) / 2)
    g.computeVertexNormals()
    return g
  }, [size, radius])
  return <mesh geometry={geo} material={material} castShadow receiveShadow {...rest} />
}

function physical(p: THREE.MeshPhysicalMaterialParameters) {
  return new THREE.MeshPhysicalMaterial({ envMapIntensity: 1.1, ...p })
}

export function paintFor(color: string, finish: Finish) {
  switch (finish) {
    case 'matte':
      return physical({ color, roughness: 0.78, metalness: 0.05, clearcoat: 0, envMapIntensity: 0.6 })
    case 'metallic':
      return physical({ color, roughness: 0.32, metalness: 0.75, clearcoat: 0.9, clearcoatRoughness: 0.1 })
    case 'satin':
      return physical({ color, roughness: 0.5, metalness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.4 })
    case 'chrome':
      return physical({ color: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.55), roughness: 0.06, metalness: 1, clearcoat: 1, envMapIntensity: 1.6 })
    default:
      return physical({ color, roughness: 0.16, metalness: 0.08, clearcoat: 1, clearcoatRoughness: 0.06 })
  }
}

export function useMaterials(paint: string, accent: string, finish: Finish, frameMaterial: FrameMaterial, painted: boolean, seatBrown: boolean) {
  return useMemo(() => {
    const primer = physical({ color: '#aeb6bf', roughness: 0.85, metalness: 0.05, envMapIntensity: 0.5 })
    const body = painted ? paintFor(paint, finish) : primer
    const trim = painted ? paintFor(accent, finish === 'chrome' ? 'gloss' : finish) : physical({ color: '#8e979f', roughness: 0.85 })
    const frame =
      frameMaterial === 'aluminum'
        ? physical({ color: '#b8bec6', roughness: 0.38, metalness: 0.95 })
        : frameMaterial === 'carbon'
          ? physical({ color: '#17191d', roughness: 0.22, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.08 })
          : physical({ color: '#202428', roughness: 0.3, metalness: 0.5, clearcoat: 0.8, clearcoatRoughness: 0.15 })
    return {
      body,
      trim,
      primer,
      frame,
      chrome: physical({ color: '#eef2f6', roughness: 0.07, metalness: 1, envMapIntensity: 1.7 }),
      alloy: physical({ color: '#c3c9cf', roughness: 0.36, metalness: 0.9 }),
      alloyDark: physical({ color: '#7d858d', roughness: 0.45, metalness: 0.9 }),
      dark: physical({ color: '#2a2e34', roughness: 0.5, metalness: 0.75 }),
      black: physical({ color: '#141619', roughness: 0.6, metalness: 0.3 }),
      rubber: physical({ color: '#1b1c1e', roughness: 0.95, metalness: 0 }),
      rubberSide: physical({ color: '#26282b', roughness: 0.9, metalness: 0 }),
      seat: physical({ color: seatBrown ? '#6a4530' : '#1f2124', roughness: 0.7, metalness: 0, sheen: 0.6, sheenColor: new THREE.Color(seatBrown ? '#a77a5a' : '#555') }),
      seatStitch: physical({ color: seatBrown ? '#e2c7a8' : '#8a8f95', roughness: 0.9 }),
      disc: physical({ color: '#aeb4ba', roughness: 0.3, metalness: 1 }),
      discCarrier: physical({ color: '#3a3f46', roughness: 0.5, metalness: 0.8 }),
      gold: physical({ color: '#d4a74a', roughness: 0.25, metalness: 1 }),
      titanium: physical({ color: '#8f8aa6', roughness: 0.3, metalness: 1, iridescence: 0.9, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 620] }),
      carbon: physical({ color: '#1c1e22', roughness: 0.25, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.1 }),
      glass: physical({ color: '#cfe2ff', roughness: 0.04, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }),
      lamp: new THREE.MeshStandardMaterial({ color: '#fff6dc', emissive: '#ffe9b0', emissiveIntensity: 1.6, roughness: 0.3 }),
      led: new THREE.MeshStandardMaterial({ color: '#eaf6ff', emissive: '#bfe4ff', emissiveIntensity: 3, roughness: 0.2 }),
      tail: new THREE.MeshStandardMaterial({ color: '#ff3b3b', emissive: '#ff1f1f', emissiveIntensity: 1.3, roughness: 0.3 }),
      amber: new THREE.MeshStandardMaterial({ color: '#ffb02e', emissive: '#ff9a00', emissiveIntensity: 0.6, roughness: 0.4 }),
      screen: new THREE.MeshStandardMaterial({ color: '#0e2a4a', emissive: '#2d8cff', emissiveIntensity: 0.9, roughness: 0.2 }),
      radiator: physical({ color: '#2e3338', roughness: 0.9, metalness: 0.6 }),
      hose: physical({ color: '#1a1a1a', roughness: 0.85 }),
    }
  }, [paint, accent, finish, frameMaterial, painted, seatBrown])
}

export type Mats = ReturnType<typeof useMaterials>
