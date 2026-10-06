'use client'

import { useId, useMemo, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BUILD_STAGES, FULL_BUILD, type BikeSpec, type BuildStage } from '@/lib/game/spec'
import { layoutFor, type Geo } from './three/layout'
import { cn } from '@/lib/utils'

/**
 * Side-profile 2D render of a bike, drawn from the same BikeSpec + layout the 3D stage uses.
 * Every part reacts to the chosen component, and the `stage` prop assembles the bike piece by
 * piece in BUILD_STAGES order so the 2D view mirrors the 3D build-up.
 *
 * All geometry is authored in world units (metres, y up) inside a scale(100,-100) group;
 * the viewBox is therefore in centimetres with y pointing down like a normal SVG.
 */

const INK = {
  rubber: '#17191d',
  dark: '#23262c',
  darker: '#15171b',
  metal: '#9ea4ad',
  chrome: '#e3e7ec',
  primer: '#8e949d',
  primerDark: '#6f757e',
  seat: '#1b1d21',
  seatBrown: '#6b4426',
  gold: '#d9a21b',
  ev: '#3ccb4f',
  carbon: '#2a2d33',
  titanium: '#b9b1a4',
  glass: 'rgba(190, 222, 255, 0.5)',
}

const FRAME_COLOR: Record<BikeSpec['frameMaterial'], string> = { steel: '#3a3f47', aluminum: '#b7bcc5', carbon: '#2a2d33' }
const RIM_COLOR: Record<BikeSpec['wheels'], string> = { spoke: '#d5d9df', steel: '#aab0b8', alloy: '#c4c9d0', forged: '#8c929b', carbon: '#2a2d33' }

type Pt = [number, number]
type Palette = { paint: string; accent: string; frame: string; seat: string; primer: string; painted: boolean; gradId: string; accentId: string }

const n = (v: number) => Number(v.toFixed(4))
const pt = (p: Pt) => `${n(p[0])},${n(p[1])}`
const poly = (pts: Pt[]) => pts.map(pt).join(' ')

/** Circular arc path, angles in degrees measured from +x towards +y (counter-clockwise, y up). */
function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const rad = (a: number) => (a * Math.PI) / 180
  const s: Pt = [cx + r * Math.cos(rad(a0)), cy + r * Math.sin(rad(a0))]
  const e: Pt = [cx + r * Math.cos(rad(a1)), cy + r * Math.sin(rad(a1))]
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0
  return `M ${pt(s)} A ${n(r)} ${n(r)} 0 ${large} 1 ${pt(e)}`
}

function stageIndex(s: BuildStage) {
  return BUILD_STAGES.indexOf(s)
}

/* ------------------------------------------------------------------ */
/* Parts                                                               */
/* ------------------------------------------------------------------ */

function Wheel({ x, y, r, tyre, spec, wide }: { x: number; y: number; r: number; tyre: number; spec: BikeSpec; wide?: boolean }) {
  const rim = r - tyre * 2
  const hub = 0.06
  const rimColor = RIM_COLOR[spec.wheels]
  const knobby = spec.tires === 'offroad'
  const slick = spec.tires === 'track'
  const spokes = useMemo(() => {
    const out: ReactNode[] = []
    const count = spec.wheels === 'spoke' ? 18 : spec.wheels === 'steel' ? 5 : spec.wheels === 'alloy' ? 6 : spec.wheels === 'forged' ? 10 : 5
    const width = spec.wheels === 'spoke' ? 0.006 : spec.wheels === 'steel' ? 0.045 : spec.wheels === 'alloy' ? 0.035 : spec.wheels === 'forged' ? 0.018 : 0.04
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (spec.wheels === 'spoke' ? (i % 2) * 0.12 : 0)
      const ex = Math.cos(a) * (rim - 0.02)
      const ey = Math.sin(a) * (rim - 0.02)
      out.push(<line key={i} x1={Math.cos(a) * hub} y1={Math.sin(a) * hub} x2={ex} y2={ey} stroke={spec.wheels === 'spoke' ? INK.chrome : rimColor} strokeWidth={width} strokeLinecap="round" />)
    }
    return out
  }, [spec.wheels, rim, rimColor])

  return (
    <g transform={`translate(${n(x)} ${n(y)})`}>
      <circle r={r - tyre} fill="none" stroke={INK.rubber} strokeWidth={tyre * 2 * (wide ? 1.05 : 1)} />
      {knobby && <circle r={r - 0.012} fill="none" stroke={INK.rubber} strokeWidth={0.03} strokeDasharray="0.045 0.038" />}
      {!slick && <circle r={r - tyre * 0.55} fill="none" stroke="#2a2d33" strokeWidth={0.006} strokeDasharray={knobby ? '0.03 0.05' : '0.06 0.05'} />}
      <circle r={rim} fill="#0b0d10" stroke={rimColor} strokeWidth={0.028} />
      <circle r={rim - 0.014} fill="none" stroke={INK.darker} strokeWidth={0.012} />
      {spokes}
      <circle r={hub + 0.02} fill={spec.wheels === 'carbon' ? INK.carbon : INK.metal} stroke={INK.darker} strokeWidth={0.008} />
      <circle r={0.022} fill={INK.darker} />
    </g>
  )
}

function FrontBrake({ geo, spec }: { geo: Geo; spec: BikeSpec }) {
  const r = geo.rf - geo.tyreF * 2 - 0.045
  const [x, y] = [geo.fx, geo.rf]
  if (spec.frontBrake === 'drum') {
    return (
      <g transform={`translate(${n(x)} ${n(y)})`}>
        <circle r={0.11} fill={INK.metal} stroke={INK.darker} strokeWidth={0.01} />
        <circle r={0.06} fill={INK.dark} />
        <line x1={0} y1={0.1} x2={-0.05} y2={0.22} stroke={INK.chrome} strokeWidth={0.014} strokeLinecap="round" />
      </g>
    )
  }
  const twin = spec.frontBrake !== 'single'
  const caliperColor = spec.frontBrake === 'monoblock' ? INK.gold : spec.frontBrake === 'radial' ? '#c73c3c' : INK.dark
  const caliperAngle = spec.frontBrake === 'radial' || spec.frontBrake === 'monoblock' ? 215 : 240
  return (
    <g transform={`translate(${n(x)} ${n(y)})`}>
      <circle r={r} fill="none" stroke={INK.chrome} strokeWidth={0.032} />
      <circle r={r - 0.03} fill="none" stroke={INK.darker} strokeWidth={0.006} strokeDasharray="0.02 0.03" />
      {twin && <circle r={r} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={0.05} strokeDasharray="0.012 0.05" />}
      <g transform={`rotate(${caliperAngle})`}>
        <rect x={r - 0.07} y={-0.055} width={0.095} height={0.11} rx={0.02} fill={caliperColor} stroke={INK.darker} strokeWidth={0.006} />
        {spec.frontBrake === 'monoblock' && <circle cx={r - 0.02} cy={0} r={0.012} fill={INK.darker} />}
      </g>
    </g>
  )
}

function RearBrake({ geo, spec }: { geo: Geo; spec: BikeSpec }) {
  const [x, y] = [geo.rx, geo.rr]
  if (!spec.rearDisc) {
    return (
      <g transform={`translate(${n(x)} ${n(y)})`}>
        <circle r={0.1} fill={INK.metal} stroke={INK.darker} strokeWidth={0.01} />
        <circle r={0.05} fill={INK.dark} />
      </g>
    )
  }
  const r = geo.rr - geo.tyreR * 2 - 0.08
  return (
    <g transform={`translate(${n(x)} ${n(y)})`}>
      <circle r={r} fill="none" stroke={INK.chrome} strokeWidth={0.026} />
      <g transform="rotate(-20)">
        <rect x={r - 0.06} y={-0.04} width={0.08} height={0.08} rx={0.016} fill={spec.frontBrake === 'monoblock' ? INK.gold : INK.dark} />
      </g>
    </g>
  )
}

function Engine({ spec, geo }: { spec: BikeSpec; geo: Geo }) {
  const [cx, cy] = geo.crank
  const e = spec.engine
  if (e.electric) {
    const hub = e.motorType === 'hub'
    return (
      <g>
        <rect x={cx - 0.3} y={cy + 0.02} width={0.56} height={0.38} rx={0.05} fill={INK.darker} stroke="#3b4048" strokeWidth={0.012} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={cx - 0.3 + 0.14 * (i + 1) - 0.02} y1={cy + 0.05} x2={cx - 0.3 + 0.14 * (i + 1) - 0.02} y2={cy + 0.37} stroke="#30343b" strokeWidth={0.008} />
        ))}
        <rect x={cx - 0.26} y={cy + 0.3} width={0.22} height={0.05} rx={0.01} fill={INK.ev} opacity={0.85} />
        {!hub && (
          <g transform={`translate(${n(cx + 0.04)} ${n(cy - 0.05)})`}>
            <circle r={0.15} fill={INK.metal} stroke={INK.darker} strokeWidth={0.01} />
            <circle r={0.1} fill={INK.dark} />
            <circle r={0.1} fill="none" stroke={INK.ev} strokeWidth={0.012} strokeDasharray="0.03 0.03" />
            <circle r={0.03} fill={INK.ev} />
          </g>
        )}
        {e.motorType === 'dual' && (
          <g transform={`translate(${n(cx - 0.28)} ${n(cy - 0.05)})`}>
            <circle r={0.11} fill={INK.metal} stroke={INK.darker} strokeWidth={0.01} />
            <circle r={0.07} fill={INK.dark} />
            <circle r={0.02} fill={INK.ev} />
          </g>
        )}
        {hub && (
          <g transform={`translate(${n(geo.rx)} ${n(geo.rr)})`}>
            <circle r={0.14} fill={INK.metal} stroke={INK.darker} strokeWidth={0.01} />
            <circle r={0.1} fill={INK.dark} />
            <circle r={0.1} fill="none" stroke={INK.ev} strokeWidth={0.012} strokeDasharray="0.03 0.03" />
          </g>
        )}
      </g>
    )
  }

  const banks: { lean: number; w: number }[] =
    e.layout === 'single'
      ? [{ lean: 8, w: 0.15 }]
      : e.layout === 'parallel'
        ? [{ lean: 12, w: 0.22 }]
        : e.layout === 'v'
          ? [
              { lean: -38, w: 0.15 },
              { lean: 42, w: 0.15 },
            ]
          : e.layout === 'inline3'
            ? [{ lean: 16, w: 0.28 }]
            : e.layout === 'inline'
              ? [{ lean: 20, w: 0.34 }]
              : []
  const finned = e.cooling !== 'liquid'
  const scooter = spec.category === 'scooter'
  const h = scooter ? 0.22 : 0.3

  return (
    <g>
      {e.cooling === 'liquid' && !scooter && (
        <g transform={`translate(${n(cx + 0.32)} ${n(cy + 0.08)})`}>
          <rect x={0} y={0} width={0.09} height={0.4} rx={0.02} fill={INK.darker} stroke="#3b4048" strokeWidth={0.01} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <line key={i} x1={0.015} y1={0.04 + i * 0.05} x2={0.075} y2={0.04 + i * 0.05} stroke="#3b4048" strokeWidth={0.008} />
          ))}
        </g>
      )}
      {e.cooling === 'oil' && !scooter && (
        <g transform={`translate(${n(cx + 0.3)} ${n(cy + 0.36)})`}>
          <rect width={0.16} height={0.08} rx={0.015} fill={INK.darker} stroke="#3b4048" strokeWidth={0.008} />
          {[0, 1, 2].map((i) => (
            <line key={i} x1={0.02 + i * 0.05} y1={0.01} x2={0.02 + i * 0.05} y2={0.07} stroke="#3b4048" strokeWidth={0.008} />
          ))}
        </g>
      )}
      <rect x={cx - 0.26} y={cy - 0.15} width={0.52} height={0.3} rx={0.1} fill={INK.dark} stroke="#3b4048" strokeWidth={0.012} />
      <circle cx={cx + 0.1} cy={cy - 0.02} r={0.09} fill={INK.metal} stroke={INK.darker} strokeWidth={0.008} />
      <circle cx={cx + 0.1} cy={cy - 0.02} r={0.03} fill={INK.darker} />
      <circle cx={cx - 0.16} cy={cy} r={0.05} fill={INK.metal} stroke={INK.darker} strokeWidth={0.006} />
      {e.layout === 'boxer' ? (
        <g>
          <rect x={cx - 0.1} y={cy - 0.07} width={0.46} height={0.17} rx={0.04} fill={INK.dark} stroke="#3b4048" strokeWidth={0.012} />
          <circle cx={cx + 0.34} cy={cy + 0.015} r={0.1} fill={INK.metal} stroke={INK.darker} strokeWidth={0.01} />
          {finned && [0, 1, 2, 3, 4].map((i) => <line key={i} x1={cx + 0.02 + i * 0.06} y1={cy - 0.09} x2={cx + 0.02 + i * 0.06} y2={cy + 0.12} stroke={INK.metal} strokeWidth={0.008} />)}
        </g>
      ) : (
        banks.map((b, bi) => (
          <g key={bi} transform={`translate(${n(cx + (banks.length > 1 ? (bi === 0 ? -0.07 : 0.07) : 0.02))} ${n(cy + 0.08)}) rotate(${-b.lean})`}>
            <rect x={-b.w / 2} y={0} width={b.w} height={h} rx={0.02} fill={INK.dark} stroke="#3b4048" strokeWidth={0.012} />
            {finned && [1, 2, 3, 4, 5].map((i) => <line key={i} x1={-b.w / 2 - 0.02} y1={(h / 6) * i} x2={b.w / 2 + 0.02} y2={(h / 6) * i} stroke={INK.metal} strokeWidth={0.008} />)}
            <rect x={-b.w / 2 - 0.02} y={h} width={b.w + 0.04} height={0.08} rx={0.02} fill="#363b43" stroke="#444a53" strokeWidth={0.01} />
            {Array.from({ length: Math.max(1, Math.min(4, Math.ceil(e.cylinders / banks.length))) }).map((_, i, arr) => (
              <circle key={i} cx={-b.w / 2 + (b.w / (arr.length + 1)) * (i + 1)} cy={h + 0.09} r={0.014} fill={INK.chrome} />
            ))}
          </g>
        ))
      )}
    </g>
  )
}

function Exhaust({ spec, geo, grad }: { spec: BikeSpec; geo: Geo; grad: string }) {
  const [cx, cy] = geo.crank
  if (spec.engine.electric) return null
  const scooter = spec.category === 'scooter'
  const t = spec.exhaust
  const pipe = t === 'titanium' ? `url(#${grad})` : t === 'full' || t === 'slipon' ? INK.metal : INK.chrome
  const headStart: Pt = spec.engine.layout === 'boxer' ? [cx + 0.3, cy - 0.08] : [cx + 0.1, cy + 0.36]
  const under: Pt = [cx + 0.16, cy - 0.24]
  const header = scooter ? `M ${pt([cx + 0.1, cy + 0.1])} C ${pt([cx + 0.3, cy + 0.1])} ${pt([cx + 0.25, cy - 0.2])} ${pt([cx, cy - 0.2])}` : `M ${pt(headStart)} C ${pt([cx + 0.3, cy + 0.32])} ${pt([cx + 0.34, cy - 0.18])} ${pt(under)}`
  const canColor = t === 'titanium' ? INK.titanium : t === 'full' || t === 'slipon' ? INK.carbon : t === 'stock' ? '#5a6068' : INK.chrome

  const tailX = geo.rx - 0.12
  const can = (() => {
    switch (t) {
      case 'slipon':
      case 'full':
        return (
          <g transform={`translate(${n(-0.28)} ${n(0.3)}) rotate(-14)`}>
            <rect x={-0.42} y={-0.06} width={0.46} height={0.12} rx={0.05} fill={canColor} stroke={INK.darker} strokeWidth={0.008} />
            <rect x={-0.44} y={-0.065} width={0.06} height={0.13} rx={0.02} fill={INK.chrome} />
            <circle cx={-0.44} cy={0} r={0.035} fill={INK.darker} />
          </g>
        )
      case 'megaphone':
        return (
          <g transform={`translate(${n(-0.12)} ${n(0.3)}) rotate(-7)`}>
            <polygon points={poly([[0, -0.03], [0, 0.03], [-0.62, 0.065], [-0.62, -0.065]])} fill={INK.chrome} stroke={INK.darker} strokeWidth={0.008} />
            <ellipse cx={-0.62} cy={0} rx={0.012} ry={0.065} fill={INK.darker} />
          </g>
        )
      case 'underseat':
        return (
          <g>
            <path d={`M ${pt(under)} C ${pt([cx - 0.3, cy - 0.26])} ${pt([-0.45, geo.seatY - 0.3])} ${pt([tailX + 0.1, geo.seatY - 0.12])}`} fill="none" stroke={pipe} strokeWidth={0.045} strokeLinecap="round" />
            <rect x={tailX - 0.18} y={geo.seatY - 0.19} width={0.3} height={0.12} rx={0.045} fill={canColor} stroke={INK.darker} strokeWidth={0.008} />
            <circle cx={tailX - 0.18} cy={geo.seatY - 0.13} r={0.04} fill={INK.darker} />
          </g>
        )
      case 'titanium':
        return (
          <g transform={`translate(${n(-0.3)} ${n(0.32)}) rotate(-16)`}>
            <polygon points={poly([[0, -0.05], [0, 0.05], [-0.4, 0.075], [-0.4, -0.075]])} fill={canColor} stroke={INK.darker} strokeWidth={0.008} />
            <rect x={-0.43} y={-0.08} width={0.05} height={0.16} rx={0.015} fill={INK.carbon} />
            <circle cx={-0.43} cy={0} r={0.04} fill={INK.darker} />
          </g>
        )
      case 'twin':
        return (
          <g>
            <g transform={`translate(${n(-0.1)} ${n(0.36)}) rotate(-8)`}>
              <rect x={-0.66} y={-0.05} width={0.68} height={0.1} rx={0.05} fill={INK.chrome} stroke={INK.darker} strokeWidth={0.008} />
              <circle cx={-0.66} cy={0} r={0.03} fill={INK.darker} />
            </g>
            <g transform={`translate(${n(-0.12)} ${n(0.24)}) rotate(-8)`}>
              <rect x={-0.62} y={-0.05} width={0.64} height={0.1} rx={0.05} fill={INK.chrome} stroke={INK.darker} strokeWidth={0.008} />
              <circle cx={-0.62} cy={0} r={0.03} fill={INK.darker} />
            </g>
          </g>
        )
      default:
        return (
          <g transform={`translate(${n(-0.12)} ${n(0.26)}) rotate(-7)`}>
            <rect x={-0.66} y={-0.06} width={0.68} height={0.12} rx={0.05} fill={canColor} stroke={INK.darker} strokeWidth={0.008} />
            <rect x={-0.4} y={-0.07} width={0.2} height={0.14} rx={0.03} fill="none" stroke={INK.chrome} strokeWidth={0.006} />
            <circle cx={-0.66} cy={0} r={0.035} fill={INK.darker} />
          </g>
        )
    }
  })()

  return (
    <g>
      <path d={header} fill="none" stroke={pipe} strokeWidth={t === 'full' || t === 'titanium' ? 0.05 : 0.04} strokeLinecap="round" />
      {(t === 'full' || t === 'titanium') && spec.engine.cylinders > 1 && (
        <path d={`M ${pt([headStart[0] + 0.08, headStart[1] - 0.02])} C ${pt([cx + 0.42, cy + 0.3])} ${pt([cx + 0.46, cy - 0.2])} ${pt(under)}`} fill="none" stroke={pipe} strokeWidth={0.04} strokeLinecap="round" />
      )}
      {t !== 'underseat' && <path d={`M ${pt(under)} L ${pt([-0.12, 0.27])}`} fill="none" stroke={pipe} strokeWidth={0.045} strokeLinecap="round" />}
      {can}
    </g>
  )
}

function Frame({ spec, geo, pal }: { spec: BikeSpec; geo: Geo; pal: Palette }) {
  const [hx, hy] = geo.head
  const [px, py] = geo.pivot
  const [cx, cy] = geo.crank
  const col = pal.frame
  const scooter = spec.category === 'scooter'
  const tail: Pt = [geo.rx - 0.08, geo.seatY - 0.08]
  const seatRail = `M ${pt([px + 0.02, py + 0.24])} L ${pt(tail)} M ${pt([px - 0.02, py])} L ${pt([tail[0] + 0.1, tail[1] - 0.02])}`
  const stand = <line x1={px + 0.02} y1={py - 0.08} x2={px - 0.1} y2={0.02} stroke={INK.metal} strokeWidth={0.02} strokeLinecap="round" />

  if (scooter) {
    return (
      <g stroke={col} strokeWidth={0.04} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M ${pt([hx - 0.02, hy - 0.1])} L ${pt([hx - 0.1, 0.32])} L ${pt([-0.1, 0.3])} L ${pt([-0.25, geo.seatY - 0.05])} L ${pt([geo.rx, geo.seatY - 0.08])}`} />
        {stand}
      </g>
    )
  }

  const top = `M ${pt([hx - 0.04, hy - 0.04])} L ${pt([-0.05, geo.tankTop - 0.2])} L ${pt([px + 0.02, py + 0.24])} L ${pt([px, py])}`
  const down = `M ${pt([hx - 0.02, hy - 0.12])} L ${pt([cx + 0.36, cy + 0.02])} L ${pt([cx + 0.3, cy - 0.26])} L ${pt([cx - 0.3, cy - 0.26])} L ${pt([px, py])}`
  const body = (() => {
    switch (spec.frame) {
      case 'backbone':
        return <path d={`${top} ${seatRail}`} strokeWidth={0.05} />
      case 'cradle':
        return <path d={`${top} ${down} ${seatRail}`} strokeWidth={0.03} />
      case 'doublecradle':
        return (
          <>
            <path d={`${top} ${down} ${seatRail}`} strokeWidth={0.03} />
            <path d={down} strokeWidth={0.03} transform="translate(0.025 -0.02)" opacity={0.7} />
          </>
        )
      case 'trellis': {
        const a: Pt[] = [
          [hx - 0.04, hy - 0.05],
          [hx - 0.25, hy - 0.08],
          [hx - 0.45, hy - 0.2],
          [px + 0.02, py + 0.24],
        ]
        const b: Pt[] = [
          [hx - 0.02, hy - 0.16],
          [hx - 0.2, hy - 0.3],
          [hx - 0.4, hy - 0.4],
          [px, py],
        ]
        const zig: Pt[] = []
        for (let i = 0; i < 4; i++) {
          zig.push(a[i], b[i])
        }
        return (
          <>
            <polyline points={poly(a)} strokeWidth={0.022} />
            <polyline points={poly(b)} strokeWidth={0.022} />
            <polyline points={poly(zig)} strokeWidth={0.016} />
            <path d={seatRail} strokeWidth={0.02} />
          </>
        )
      }
      case 'perimeter':
        return (
          <>
            <path d={`M ${pt([hx - 0.04, hy - 0.08])} Q ${pt([hx - 0.3, hy - 0.08])} ${pt([px + 0.03, py + 0.22])} L ${pt([px, py - 0.02])}`} strokeWidth={0.075} />
            <path d={seatRail} strokeWidth={0.024} />
          </>
        )
      case 'twinspar':
        return (
          <>
            <path d={`M ${pt([hx - 0.04, hy - 0.1])} L ${pt([px + 0.04, py + 0.18])} L ${pt([px, py - 0.04])}`} strokeWidth={0.1} />
            <path d={`M ${pt([hx - 0.1, hy - 0.1])} L ${pt([px + 0.02, py + 0.16])}`} strokeWidth={0.03} stroke={INK.darker} opacity={0.5} />
            <path d={seatRail} strokeWidth={0.024} />
          </>
        )
      case 'monocoque':
        return (
          <>
            <path d={`M ${pt([hx - 0.04, hy - 0.1])} L ${pt([px + 0.05, py + 0.2])} L ${pt([px, py - 0.05])}`} strokeWidth={0.13} stroke={pal.painted ? pal.paint : col} />
            <path d={seatRail} strokeWidth={0.024} />
          </>
        )
    }
  })()

  return (
    <g stroke={col} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {body}
      {stand}
      <circle cx={px} cy={py} r={0.035} fill={INK.metal} stroke={INK.darker} strokeWidth={0.008} />
    </g>
  )
}

function Swingarm({ spec, geo, pal }: { spec: BikeSpec; geo: Geo; pal: Palette }) {
  const [px, py] = geo.pivot
  const banana = spec.shock === 'linkage' || spec.shock === 'semiactive'
  const d = banana ? `M ${pt([px, py])} Q ${pt([(px + geo.rx) / 2, py + 0.06])} ${pt([geo.rx, geo.rr])}` : `M ${pt([px, py])} L ${pt([geo.rx, geo.rr])}`
  return <path d={d} fill="none" stroke={pal.frame} strokeWidth={0.055} strokeLinecap="round" />
}

function Forks({ spec, geo }: { spec: BikeSpec; geo: Geo }) {
  const [hx, hy] = geo.head
  const axle: Pt = [geo.fx, geo.rf]
  const top: Pt = [hx + 0.02, hy + 0.12]
  const dx = axle[0] - top[0]
  const dy = axle[1] - top[1]
  const mid: Pt = [top[0] + dx * 0.5, top[1] + dy * 0.5]
  const usd = spec.fork === 'usd' || spec.fork === 'semiactive'
  const upperW = usd ? 0.06 : 0.038
  const lowerW = usd ? 0.038 : 0.055
  const upperC = usd ? (spec.fork === 'semiactive' ? INK.gold : INK.dark) : INK.chrome
  const lowerC = usd ? INK.chrome : spec.fork === 'cartridge' ? INK.gold : INK.dark
  const len = Math.hypot(dx, dy)
  const nx = -dy / len
  const ny = dx / len
  const clamp = (p: Pt, w: number) => <rect x={p[0] - w / 2} y={p[1] - 0.03} width={w} height={0.06} rx={0.015} fill={INK.darker} transform={`rotate(${(Math.atan2(dy, dx) * 180) / Math.PI - 90} ${n(p[0])} ${n(p[1])})`} />
  return (
    <g strokeLinecap="round">
      <line x1={top[0] + nx * 0.015} y1={top[1] + ny * 0.015} x2={mid[0] + nx * 0.015} y2={mid[1] + ny * 0.015} stroke={upperC} strokeWidth={upperW} />
      <line x1={mid[0]} y1={mid[1]} x2={axle[0]} y2={axle[1]} stroke={lowerC} strokeWidth={lowerW} />
      <line x1={mid[0]} y1={mid[1]} x2={axle[0]} y2={axle[1]} stroke="rgba(255,255,255,0.18)" strokeWidth={lowerW * 0.3} transform="translate(-0.008 0)" />
      {clamp([hx, hy - 0.02], 0.14)}
      {clamp([hx + 0.02, hy + 0.11], 0.12)}
      {spec.fork === 'semiactive' && <rect x={mid[0] - 0.02} y={mid[1] + 0.06} width={0.06} height={0.08} rx={0.01} fill={INK.darker} stroke={INK.ev} strokeWidth={0.006} />}
    </g>
  )
}

function RearSuspension({ spec, geo }: { spec: BikeSpec; geo: Geo }) {
  const [px, py] = geo.pivot
  const spring = (a: Pt, b: Pt, color: string, coils = 6) => {
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy)
    const nx = -dy / len
    const ny = dx / len
    const pts: Pt[] = [a]
    for (let i = 1; i < coils * 2; i++) {
      const t = i / (coils * 2)
      const s = i % 2 === 0 ? 1 : -1
      pts.push([a[0] + dx * t + nx * 0.03 * s, a[1] + dy * t + ny * 0.03 * s])
    }
    pts.push(b)
    return (
      <g>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK.darker} strokeWidth={0.035} strokeLinecap="round" />
        <polyline points={poly(pts)} fill="none" stroke={color} strokeWidth={0.014} strokeLinejoin="round" />
      </g>
    )
  }
  if (spec.shock === 'dual') {
    const top: Pt = [geo.rx + 0.3, geo.seatY - 0.04]
    const bot: Pt = [geo.rx + 0.14, geo.rr + 0.02]
    return <g>{spring(top, bot, INK.chrome, 7)}</g>
  }
  const color = spec.shock === 'semiactive' ? INK.ev : spec.shock === 'linkage' ? INK.gold : '#c73c3c'
  const top: Pt = [px - 0.06, py + 0.3]
  const bot: Pt = [px - 0.14, py - 0.06]
  return (
    <g>
      {spring(top, bot, color, 5)}
      {(spec.shock === 'linkage' || spec.shock === 'semiactive') && <polygon points={poly([bot, [bot[0] + 0.1, bot[1] - 0.05], [bot[0] - 0.04, bot[1] - 0.08]])} fill={INK.metal} stroke={INK.darker} strokeWidth={0.006} />}
    </g>
  )
}

function Body({ spec, geo, pal }: { spec: BikeSpec; geo: Geo; pal: Palette }) {
  const [hx, hy] = geo.head
  const c = spec.category
  const fill = pal.painted ? `url(#${pal.gradId})` : pal.primer
  const stroke = pal.painted ? 'rgba(0,0,0,0.35)' : INK.primerDark
  const accent = pal.painted ? pal.accent : INK.primerDark
  const scooter = c === 'scooter'
  const seatFront = scooter ? -0.15 : -0.28
  const tailX = geo.rx - 0.12
  const seatY = geo.seatY
  const tall = geo.tall
  const sporty = c === 'sport' || (c === 'naked' && spec.fairing !== 'none')

  const tank = (() => {
    if (scooter) return null
    const x0 = hx - 0.04
    const x1 = seatFront
    const tt = geo.tankTop
    const low = c === 'cruiser' ? 0.1 : 0.14
    return (
      <path
        d={`M ${pt([x0, tt - low - 0.06])} Q ${pt([x0 + 0.04, tt - 0.02])} ${pt([x0 - 0.08, tt])} C ${pt([x0 - 0.25, tt + 0.03])} ${pt([x1 + 0.25, tt + 0.02])} ${pt([x1 + 0.08, tt - 0.03])} Q ${pt([x1 - 0.03, tt - 0.07])} ${pt([x1, seatY + 0.01])} L ${pt([x1 + 0.12, seatY - 0.1])} L ${pt([x0 - 0.02, seatY - 0.06])} Z`}
        fill={fill}
        stroke={stroke}
        strokeWidth={0.01}
      />
    )
  })()

  const seat = (() => {
    const front = scooter ? -0.05 : seatFront
    const back = c === 'cruiser' ? tailX + 0.12 : tailX
    const thick = c === 'cruiser' || c === 'touring' || scooter ? 0.11 : 0.08
    const top = tall ? seatY + 0.02 : seatY
    const path =
      c === 'cruiser'
        ? `M ${pt([front, top + 0.02])} Q ${pt([front - 0.15, top - 0.1])} ${pt([front - 0.3, top - 0.12])} L ${pt([back - 0.05, top - 0.12])} Q ${pt([back + 0.05, top - 0.08])} ${pt([back - 0.02, top + 0.04])} Q ${pt([front - 0.3, top - 0.01])} ${pt([front, top + 0.02])} Z`
        : `M ${pt([front, top + 0.02])} L ${pt([back, top - 0.02 + (sporty ? 0.08 : 0)])} L ${pt([back - 0.02, top - thick])} L ${pt([front - 0.02, top - thick + 0.02])} Z`
    return (
      <g>
        <path d={path} fill={pal.seat} stroke="rgba(0,0,0,0.5)" strokeWidth={0.008} />
        {sporty && !scooter && <path d={`M ${pt([back - 0.3, top - 0.03])} L ${pt([back + 0.08, top + 0.1])} L ${pt([back + 0.02, top - 0.1])} L ${pt([back - 0.3, top - 0.1])} Z`} fill={fill} stroke={stroke} strokeWidth={0.01} />}
        {(c === 'touring' || c === 'adventure') && <rect x={back - 0.1} y={top - 0.02} width={0.32} height={0.2} rx={0.04} fill={pal.painted ? pal.paint : pal.primer} stroke={stroke} strokeWidth={0.01} />}
      </g>
    )
  })()

  const fenders = (() => {
    const frontR = geo.rf + (tall ? 0.16 : 0.05)
    const frontArc = tall ? arc(geo.fx, geo.rf, frontR, 55, 135) : c === 'cruiser' ? arc(geo.fx, geo.rf, frontR, 15, 145) : arc(geo.fx, geo.rf, frontR, 35, 135)
    const rearArc = c === 'cruiser' || c === 'cafe' || scooter ? arc(geo.rx, geo.rr, geo.rr + 0.05, 25, 150) : c === 'touring' ? arc(geo.rx, geo.rr, geo.rr + 0.05, 30, 120) : null
    return (
      <g fill="none" stroke={fill} strokeWidth={0.05} strokeLinecap="round">
        <path d={frontArc} />
        <path d={frontArc} stroke={stroke} strokeWidth={0.062} opacity={0.5} style={{ mixBlendMode: 'multiply' }} />
        {rearArc && <path d={rearArc} />}
      </g>
    )
  })()

  const scooterBody = scooter ? (
    <g>
      <path d={`M ${pt([hx - 0.02, hy - 0.08])} Q ${pt([hx - 0.08, 0.5])} ${pt([hx - 0.14, 0.3])} L ${pt([-0.05, 0.27])} L ${pt([-0.08, 0.26])} L ${pt([-0.02, 0.36])} Q ${pt([-0.3, 0.42])} ${pt([-0.4, seatY - 0.1])} L ${pt([geo.rx - 0.1, seatY - 0.1])} Q ${pt([geo.rx - 0.2, 0.3])} ${pt([geo.rx, 0.3])} L ${pt([geo.rx + 0.3, 0.26])} L ${pt([-0.02, 0.24])} L ${pt([hx - 0.1, 0.22])} L ${pt([hx + 0.08, hy - 0.1])} Z`} fill={fill} stroke={stroke} strokeWidth={0.01} />
      <rect x={-0.05} y={0.24} width={0.36} height={0.03} rx={0.01} fill={INK.rubber} />
    </g>
  ) : null

  const fairing = (() => {
    if (scooter || spec.fairing === 'none') return null
    const nose: Pt[] = [
      [hx + 0.14, hy + 0.14],
      [hx + 0.24, hy - 0.02],
      [hx + 0.16, hy - 0.32],
      [hx - 0.05, hy - 0.36],
      [hx - 0.14, hy - 0.08],
      [hx - 0.1, hy + 0.1],
    ]
    const upper = <polygon points={poly(nose)} fill={fill} stroke={stroke} strokeWidth={0.01} strokeLinejoin="round" />
    const lowerFull = <path d={`M ${pt([hx + 0.16, hy - 0.32])} Q ${pt([hx + 0.1, hy - 0.6])} ${pt([geo.crank[0] + 0.42, geo.crank[1] - 0.08])} L ${pt([geo.crank[0] + 0.36, geo.crank[1] - 0.3])} L ${pt([geo.crank[0] - 0.12, geo.crank[1] - 0.3])} L ${pt([geo.crank[0] - 0.08, geo.crank[1] + 0.02])} L ${pt([hx - 0.05, hy - 0.36])} Z`} fill={fill} stroke={stroke} strokeWidth={0.01} strokeLinejoin="round" />
    const screenH = spec.fairing === 'touring' ? 0.3 : spec.fairing === 'half' ? 0.1 : 0.16
    const screen = <polygon points={poly([[hx + 0.12, hy + 0.14], [hx - 0.1, hy + 0.1], [hx - 0.12 - screenH * 0.4, hy + 0.12 + screenH], [hx + 0.06, hy + 0.16 + screenH * 0.7]])} fill={INK.glass} stroke="rgba(255,255,255,0.6)" strokeWidth={0.008} />
    return (
      <g>
        {(spec.fairing === 'full' || spec.fairing === 'touring' || spec.fairing === 'winglets') && lowerFull}
        {upper}
        {screen}
        {spec.fairing === 'winglets' && (
          <g fill={pal.painted ? pal.accent : INK.primerDark} stroke={stroke} strokeWidth={0.008}>
            <polygon points={poly([[hx + 0.12, hy - 0.08], [hx + 0.34, hy - 0.1], [hx + 0.3, hy - 0.14], [hx + 0.1, hy - 0.12]])} />
            <polygon points={poly([[hx + 0.1, hy - 0.2], [hx + 0.3, hy - 0.22], [hx + 0.26, hy - 0.26], [hx + 0.08, hy - 0.24]])} />
          </g>
        )}
        {spec.fairing === 'touring' && (
          <g fill={fill} stroke={stroke} strokeWidth={0.01}>
            <rect x={geo.rx - 0.25} y={0.3} width={0.42} height={0.36} rx={0.06} />
            <rect x={geo.rx - 0.2} y={0.46} width={0.32} height={0.02} fill={accent} stroke="none" />
          </g>
        )}
        <polygon points={poly([[hx + 0.1, hy - 0.02], [hx + 0.2, hy - 0.04], [hx + 0.16, hy - 0.2], [hx + 0.02, hy - 0.16]])} fill={accent} opacity={0.9} />
      </g>
    )
  })()

  const headlight = (() => {
    if (scooter) {
      return <ellipse cx={hx + 0.04} cy={hy - 0.02} rx={0.05} ry={0.08} fill={INK.glass} stroke={INK.chrome} strokeWidth={0.012} />
    }
    if (spec.fairing === 'none' || spec.fairing === 'half') {
      const r = c === 'cruiser' || c === 'cafe' ? 0.1 : 0.085
      return (
        <g transform={`translate(${n(hx + 0.1)} ${n(hy + 0.01)})`}>
          <circle r={r + 0.015} fill={INK.chrome} />
          <circle r={r} fill="#dbe9ff" />
          <circle r={r * 0.6} fill="rgba(255,255,255,0.8)" />
        </g>
      )
    }
    return <polygon points={poly([[hx + 0.2, hy + 0.06], [hx + 0.25, hy - 0.04], [hx + 0.2, hy - 0.16], [hx + 0.14, hy - 0.1]])} fill="#dbe9ff" stroke="rgba(255,255,255,0.6)" strokeWidth={0.006} />
  })()

  const stripe = !scooter && pal.painted && spec.finish !== 'chrome' ? <path d={`M ${pt([hx - 0.1, geo.tankTop - 0.05])} L ${pt([seatFront + 0.1, geo.tankTop - 0.08])}`} stroke={accent} strokeWidth={0.025} strokeLinecap="round" fill="none" opacity={0.9} /> : null

  const taillight = <rect x={tailX - 0.02} y={seatY - 0.08 + (sporty ? 0.06 : 0)} width={0.04} height={0.05} rx={0.01} fill="#ff4d4d" />

  return (
    <g>
      {fenders}
      {scooterBody}
      {fairing}
      {tank}
      {stripe}
      {seat}
      {headlight}
      {taillight}
    </g>
  )
}

function Controls({ spec, geo }: { spec: BikeSpec; geo: Geo }) {
  const [hx, hy] = geo.head
  const c = spec.category
  const scooter = c === 'scooter'
  const rise = c === 'cruiser' ? 0.3 : c === 'sport' ? 0.06 : scooter ? 0.14 : geo.tall ? 0.18 : 0.14
  const back = c === 'cruiser' ? -0.3 : c === 'sport' ? -0.08 : -0.12
  const barEnd: Pt = [hx + back, hy + 0.12 + rise]
  const electronics = spec.electronics.length
  const tft = electronics >= 3
  const dash: Pt = [hx - 0.08, hy + 0.14]
  return (
    <g>
      <path d={`M ${pt([hx + 0.02, hy + 0.12])} Q ${pt([hx + 0.02, barEnd[1]])} ${pt(barEnd)}`} fill="none" stroke={INK.metal} strokeWidth={0.028} strokeLinecap="round" />
      <line x1={barEnd[0]} y1={barEnd[1]} x2={barEnd[0] - 0.12} y2={barEnd[1] - 0.01} stroke={INK.rubber} strokeWidth={0.04} strokeLinecap="round" />
      <line x1={barEnd[0] - 0.02} y1={barEnd[1]} x2={barEnd[0] + 0.1} y2={barEnd[1] + 0.03} stroke={INK.metal} strokeWidth={0.014} strokeLinecap="round" />
      <line x1={hx + 0.04} y1={hy + 0.16} x2={hx + 0.12} y2={hy + 0.34} stroke={INK.metal} strokeWidth={0.012} />
      <ellipse cx={hx + 0.13} cy={hy + 0.36} rx={0.05} ry={0.03} fill={INK.darker} stroke={INK.metal} strokeWidth={0.006} />
      {tft ? (
        <g transform={`translate(${n(dash[0])} ${n(dash[1])}) rotate(-12)`}>
          <rect x={-0.1} y={0} width={0.2} height={0.1} rx={0.015} fill={INK.darker} stroke={INK.metal} strokeWidth={0.006} />
          <rect x={-0.085} y={0.015} width={0.17} height={0.07} rx={0.008} fill="#1b3f7a" />
          <rect x={-0.07} y={0.03} width={0.08} height={0.012} fill={INK.ev} />
          <rect x={-0.07} y={0.05} width={0.11} height={0.012} fill="#8fb3ff" />
        </g>
      ) : (
        <g transform={`translate(${n(dash[0])} ${n(dash[1] + 0.03)})`}>
          <circle cx={-0.04} cy={0} r={0.045} fill={INK.darker} stroke={INK.chrome} strokeWidth={0.008} />
          {electronics >= 1 && <circle cx={0.05} cy={0} r={0.035} fill={INK.darker} stroke={INK.chrome} strokeWidth={0.008} />}
          <line x1={-0.04} y1={0} x2={-0.02} y2={0.03} stroke="#ff8a3d" strokeWidth={0.006} />
        </g>
      )}
      {electronics >= 2 && <rect x={geo.pivot[0] + 0.1} y={geo.pivot[1] + 0.3} width={0.08} height={0.06} rx={0.01} fill={INK.darker} stroke={INK.ev} strokeWidth={0.006} />}
      {electronics >= 5 && <rect x={hx + 0.2} y={hy - 0.2} width={0.05} height={0.08} rx={0.01} fill={INK.darker} stroke="#8fb3ff" strokeWidth={0.006} />}
      {!scooter && (
        <g>
          <line x1={geo.crank[0] - 0.02} y1={geo.crank[1] - 0.1} x2={geo.crank[0] + 0.12} y2={geo.crank[1] - 0.16} stroke={INK.metal} strokeWidth={0.018} strokeLinecap="round" />
          <circle cx={geo.crank[0] + 0.14} cy={geo.crank[1] - 0.17} r={0.025} fill={INK.rubber} />
        </g>
      )}
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* Stage wrapper                                                       */
/* ------------------------------------------------------------------ */

function Part({ children, delay = 0, enter = true }: { children: ReactNode; delay?: number; enter?: boolean }) {
  return (
    <motion.g
      initial={enter ? { opacity: 0, y: -34, scale: 0.92 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.96, transition: { duration: 0.16 } }}
      transition={{ delay, type: 'spring', stiffness: 300, damping: 20, mass: 0.8 }}
      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
    >
      <g transform="scale(100 -100)">{children}</g>
    </motion.g>
  )
}

export function Bike2D({ spec, stage = FULL_BUILD, animate = true, className, swapKey }: { spec: BikeSpec; stage?: number; animate?: boolean; className?: string; swapKey?: string }) {
  const geo = useMemo(() => layoutFor(spec), [spec])
  const uid = useId().replace(/:/g, '')
  const gradId = `paint-${uid}`
  const accentId = `accent-${uid}`
  const tiId = `ti-${uid}`
  const painted = stage >= stageIndex('paint')
  const seatBrown = spec.category === 'cafe' || spec.category === 'cruiser'
  const pal: Palette = { paint: spec.paint, accent: spec.accent, frame: FRAME_COLOR[spec.frameMaterial], seat: seatBrown ? INK.seatBrown : INK.seat, primer: INK.primer, painted, gradId, accentId }
  const show = (s: BuildStage) => stage >= stageIndex(s)
  const e = spec.engine
  const finishHi = spec.finish === 'matte' ? 0.08 : spec.finish === 'satin' ? 0.18 : spec.finish === 'chrome' ? 0.7 : spec.finish === 'metallic' ? 0.42 : 0.32

  const engineKey = `engine-${e.layout}-${e.cylinders}-${e.cooling}-${e.electric}-${e.motorType ?? ''}-${spec.category}`
  const exhaustKey = `exhaust-${spec.exhaust}-${e.layout}-${spec.category}`
  const frameKey = `frame-${spec.frame}-${spec.frameMaterial}-${spec.category}`
  const suspKey = `susp-${spec.fork}-${spec.shock}-${spec.category}`
  const brakeKey = `brakes-${spec.frontBrake}-${spec.rearDisc}-${spec.category}`
  const wheelKey = `wheels-${spec.wheels}-${spec.tires}-${spec.category}`
  const bodyKey = `body-${spec.fairing}-${spec.category}-${painted ? `${spec.paint}-${spec.accent}-${spec.finish}` : 'primer'}`
  const ctrlKey = `ctrl-${spec.electronics.length}-${spec.category}`

  return (
    <svg viewBox="-128 -128 256 142" className={cn('h-full w-full overflow-visible', className)} role="img" aria-label={`${spec.category} motorcycle, ${painted ? 'painted' : 'unpainted'}`} data-swap={swapKey}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={spec.paint} />
          <stop offset="0.55" stopColor={spec.paint} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={finishHi} />
        </linearGradient>
        <linearGradient id={tiId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9b89a" />
          <stop offset="0.5" stopColor="#8c6fd1" />
          <stop offset="1" stopColor="#4d8fe0" />
        </linearGradient>
        <radialGradient id={`shadow-${uid}`}>
          <stop offset="0" stopColor="#000" stopOpacity={0.55} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
      </defs>

      <ellipse cx={0} cy={4} rx={118} ry={10} fill={`url(#shadow-${uid})`} />

      <AnimatePresence initial={false}>
        {show('wheels') && (
          <Part key={`${wheelKey}-rear`} enter={animate}>
            <Wheel x={geo.rx} y={geo.rr} r={geo.rr} tyre={geo.tyreR} spec={spec} wide />
          </Part>
        )}
        {show('brakes') && (
          <Part key={`${brakeKey}-rear`} enter={animate} delay={0.04}>
            <RearBrake geo={geo} spec={spec} />
          </Part>
        )}
        {show('chassis') && (
          <Part key={`${frameKey}-swing`} enter={animate}>
            <Swingarm spec={spec} geo={geo} pal={pal} />
          </Part>
        )}
        {show('suspension') && (
          <Part key={`${suspKey}-rear`} enter={animate} delay={0.04}>
            <RearSuspension spec={spec} geo={geo} />
          </Part>
        )}
        {show('engine') && (
          <Part key={engineKey} enter={animate}>
            <Engine spec={spec} geo={geo} />
          </Part>
        )}
        {show('chassis') && (
          <Part key={frameKey} enter={animate} delay={0.06}>
            <Frame spec={spec} geo={geo} pal={pal} />
          </Part>
        )}
        {show('exhaust') && (
          <Part key={exhaustKey} enter={animate} delay={0.04}>
            <Exhaust spec={spec} geo={geo} grad={tiId} />
          </Part>
        )}
        {show('wheels') && (
          <Part key={`${wheelKey}-front`} enter={animate} delay={0.08}>
            <Wheel x={geo.fx} y={geo.rf} r={geo.rf} tyre={geo.tyreF} spec={spec} />
          </Part>
        )}
        {show('brakes') && (
          <Part key={`${brakeKey}-front`} enter={animate}>
            <FrontBrake geo={geo} spec={spec} />
          </Part>
        )}
        {show('suspension') && (
          <Part key={`${suspKey}-front`} enter={animate}>
            <Forks spec={spec} geo={geo} />
          </Part>
        )}
        {show('body') && (
          <Part key={bodyKey} enter={animate} delay={0.05}>
            <Body spec={spec} geo={geo} pal={pal} />
          </Part>
        )}
        {show('electronics') && (
          <Part key={ctrlKey} enter={animate} delay={0.08}>
            <Controls spec={spec} geo={geo} />
          </Part>
        )}
      </AnimatePresence>
    </svg>
  )
}
