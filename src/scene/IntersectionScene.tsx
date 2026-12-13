import type { Approach, SceneSpec, SceneVehicle } from '../types'
import { Vehicle, VehicleDefs, VEHICLE_SIZE } from './Vehicle'
import './scene.css'

// Top-down residential intersection. Scene units: 1000 × 1000, centre at (500, 500).
// Traffic drives on the right. Each road has one lane per direction.

const C = 500
const LANE = 64
const ROAD = LANE // half-width of road from centre line to curb
const WALK = 34 // sidewalk width
const FILLET = 26 // curb-return radius
const XWALK_IN = ROAD + FILLET + 12 // crosswalk starts this far from centre
const XWALK_W = 30
const STOP_LINE = XWALK_IN + XWALK_W + 12

const ROTATION: Record<Approach, number> = { south: 0, north: 180, east: -90, west: 90 }

function vehiclePose(v: SceneVehicle) {
  const { l } = VEHICLE_SIZE[v.kind]
  const d = STOP_LINE + 6 + l / 2 + (v.distance ?? 0)
  const off = LANE / 2
  switch (v.approach) {
    case 'south':
      return { x: C + off, y: C + d }
    case 'north':
      return { x: C - off, y: C - d }
    case 'east':
      return { x: C + d, y: C - off }
    case 'west':
      return { x: C - d, y: C + off }
  }
}

interface Props {
  scene: SceneSpec
  className?: string
  /** Hide labels, e.g. on decorative previews. */
  quiet?: boolean
}

export function IntersectionScene({ scene, className, quiet }: Props) {
  const player = scene.vehicles.find((v) => v.player)
  return (
    <svg
      className={`scene ${className ?? ''}`}
      viewBox="170 170 660 660"
      role="img"
      aria-label={describe(scene)}
    >
      <defs>
        <VehicleDefs />
        <filter id="asphalt-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 -0.18" result="dots" />
          <feComposite in="dots" in2="SourceGraphic" operator="in" result="d" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="d" />
          </feMerge>
        </filter>
        <filter id="grass-tex" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.016" numOctaves="3" seed="8" result="blotch" />
          <feColorMatrix in="blotch" type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.26  0 0 0 0 0.08  0 0 0 0.9 -0.2" result="dark" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="2" result="fine" />
          <feColorMatrix in="fine" type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.42  0 0 0 0 0.16  0 0 0 0.5 -0.15" result="blades" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="dark" />
            <feMergeNode in="blades" />
          </feMerge>
        </filter>
        <filter id="tree-shadow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <radialGradient id="canopy" cx="0.38" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#6f9a45" />
          <stop offset="0.6" stopColor="#3e6b2c" />
          <stop offset="1" stopColor="#2a4d22" />
        </radialGradient>
        <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.72">
          <stop offset="0.62" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </radialGradient>
        <linearGradient id="roof-a" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#6d6660" />
          <stop offset="1" stopColor="#57504b" />
        </linearGradient>
      </defs>

      {/* ground */}
      <rect x="0" y="0" width="1000" height="1000" fill="#5d8a3a" filter="url(#grass-tex)" />

      {/* sidewalks: a cross band, later trimmed by the corner lots */}
      <g fill="#cfccc4">
        <rect x={C - ROAD - WALK} y="0" width={(ROAD + WALK) * 2} height="1000" />
        <rect x="0" y={C - ROAD - WALK} width="1000" height={(ROAD + WALK) * 2} />
      </g>
      <SidewalkJoints />

      {/* corner lots (grass) with rounded inner corners */}
      <g fill="#5d8a3a" filter="url(#grass-tex)">
        {([[1, -1], [-1, -1], [1, 1], [-1, 1]] as const).map(([dx, dy]) => {
          const inner = ROAD + WALK
          const x = dx > 0 ? C + inner : -100
          const y = dy > 0 ? C + inner : -100
          const w = dx > 0 ? 1100 - (C + inner) : C - inner + 100
          const h = dy > 0 ? 1100 - (C + inner) : C - inner + 100
          return <rect key={`${dx}${dy}`} x={x} y={y} width={w} height={h} rx={8} />
        })}
      </g>

      {/* asphalt */}
      <g fill="#3b3e42" filter="url(#asphalt-grain)">
        <rect x={C - ROAD} y="0" width={ROAD * 2} height="1000" />
        <rect x="0" y={C - ROAD} width="1000" height={ROAD * 2} />
        {([[1, -1], [-1, -1], [1, 1], [-1, 1]] as const).map(([dx, dy]) => (
          <path key={`f${dx}${dy}`} d={fillet(C + dx * ROAD, C + dy * ROAD, dx, dy, FILLET)} />
        ))}
      </g>
      {/* curb edge */}
      <g fill="none" stroke="#a9a59b" strokeWidth="3">
        {([[1, -1], [-1, -1], [1, 1], [-1, 1]] as const).map(([dx, dy]) => (
          <path key={`c${dx}${dy}`} d={curb(dx, dy)} />
        ))}
      </g>

      {/* wear: darker bands where tyres run, and oil drips at the stop lines */}
      <g fill="#000" opacity="0.07" filter="url(#soft-shadow)">
        {(['south', 'north', 'east', 'west'] as Approach[]).map((a) => {
          const p = laneSpot(a, STOP_LINE + 46)
          return <ellipse key={a} cx={p.x} cy={p.y} rx={a === 'east' || a === 'west' ? 30 : 11} ry={a === 'east' || a === 'west' ? 11 : 30} />
        })}
      </g>

      <Markings control={scene.control} />

      {/* houses and trees */}
      <Lots />

      {scene.control === 'all-way-stop' &&
        (['south', 'north', 'east', 'west'] as Approach[]).map((a) => <StopSign key={a} approach={a} />)}

      {/* player highlight under the car */}
      {player && <PlayerHalo v={player} />}

      {scene.vehicles.map((v) => {
        const p = vehiclePose(v)
        return (
          <g key={v.id} transform={`translate(${p.x} ${p.y}) rotate(${ROTATION[v.approach]})`}>
            <Vehicle kind={v.kind} color={v.color} braking={v.braking} signal={v.signal} />
          </g>
        )
      })}

      <Canopies />

      <rect x="0" y="0" width="1000" height="1000" fill="url(#vignette)" pointerEvents="none" />

      {!quiet &&
        scene.vehicles.map((v) => {
          const p = vehiclePose(v)
          const text = v.player ? 'You' : v.tag
          if (!text) return null
          const { l } = VEHICLE_SIZE[v.kind]
          const vertical = v.approach === 'north' || v.approach === 'south'
          const lx = vertical ? p.x : p.x
          const ly = vertical ? p.y + (v.approach === 'south' ? l / 2 + 24 : -l / 2 - 24) : p.y - 40
          const w = text.length * 9 + 22
          return (
            <g key={`t${v.id}`} transform={`translate(${lx} ${ly})`} className={v.player ? 'tag tag-player' : 'tag'}>
              <rect x={-w / 2} y={-13} width={w} height={26} rx={13} />
              <text y={5} textAnchor="middle">
                {text}
              </text>
            </g>
          )
        })}
    </svg>
  )
}

/* ---------- pieces ---------- */

function fillet(cx: number, cy: number, dx: number, dy: number, r: number) {
  const sweep = dx * dy < 0 ? 1 : 0
  return `M${cx} ${cy + dy * r} L${cx} ${cy} L${cx + dx * r} ${cy} A${r} ${r} 0 0 ${sweep} ${cx} ${cy + dy * r} Z`
}

function curb(dx: number, dy: number) {
  const cx = C + dx * ROAD
  const cy = C + dy * ROAD
  const r = FILLET
  const sweep = dx * dy < 0 ? 1 : 0
  // vertical curb run → arc → horizontal curb run
  return `M${cx} ${dy > 0 ? 1000 : 0} L${cx} ${cy + dy * r} A${r} ${r} 0 0 ${1 - sweep} ${cx + dx * r} ${cy} L${dx > 0 ? 1000 : 0} ${cy}`
}

function laneSpot(a: Approach, d: number) {
  const off = LANE / 2
  return a === 'south'
    ? { x: C + off, y: C + d }
    : a === 'north'
      ? { x: C - off, y: C - d }
      : a === 'east'
        ? { x: C + d, y: C - off }
        : { x: C - d, y: C + off }
}

function SidewalkJoints() {
  const lines: string[] = []
  for (let t = 0; t <= 1000; t += 34) {
    if (Math.abs(t - C) < ROAD + WALK) continue
    lines.push(`M${C - ROAD - WALK} ${t}h${WALK}M${C + ROAD} ${t}h${WALK}`)
    lines.push(`M${t} ${C - ROAD - WALK}v${WALK}M${t} ${C + ROAD}v${WALK}`)
  }
  return <path d={lines.join('')} stroke="#b3afa6" strokeWidth="1.2" fill="none" />
}

function Markings({ control }: { control: SceneSpec['control'] }) {
  const paint = '#F2F1EC'
  const yellow = '#E8B923'
  const parts: React.ReactNode[] = []

  // double yellow centre lines, from the edge of the scene to the stop line
  const yl = (key: string, x1: number, y1: number, x2: number, y2: number, vertical: boolean) =>
    [-3.5, 3.5].map((o) => (
      <line
        key={key + o}
        x1={vertical ? x1 + o : x1}
        y1={vertical ? y1 : y1 + o}
        x2={vertical ? x2 + o : x2}
        y2={vertical ? y2 : y2 + o}
        stroke={yellow}
        strokeWidth="3"
      />
    ))
  parts.push(yl('ys', C, C + STOP_LINE, C, 1000, true))
  parts.push(yl('yn', C, 0, C, C - STOP_LINE, true))
  parts.push(yl('ye', C + STOP_LINE, C, 1000, C, false))
  parts.push(yl('yw', 0, C, C - STOP_LINE, C, false))

  // continental crosswalks on all four legs
  const bars: React.ReactNode[] = []
  for (let i = 0; i < 6; i++) {
    const t = C - ROAD + 6 + i * 21
    bars.push(<rect key={`s${i}`} x={t} y={C + XWALK_IN} width={11} height={XWALK_W} />)
    bars.push(<rect key={`n${i}`} x={t} y={C - XWALK_IN - XWALK_W} width={11} height={XWALK_W} />)
    bars.push(<rect key={`e${i}`} x={C + XWALK_IN} y={t} width={XWALK_W} height={11} />)
    bars.push(<rect key={`w${i}`} x={C - XWALK_IN - XWALK_W} y={t} width={XWALK_W} height={11} />)
  }
  parts.push(
    <g key="xw" fill={paint} opacity="0.92">
      {bars}
    </g>,
  )

  // stop lines across the approach lane
  if (control === 'all-way-stop' || control === 'two-way-stop' || control === 'signal') {
    parts.push(
      <g key="sl" fill={paint}>
        <rect x={C} y={C + STOP_LINE - 3} width={ROAD} height={7} />
        <rect x={C - ROAD} y={C - STOP_LINE - 4} width={ROAD} height={7} />
        <rect x={C + STOP_LINE - 3} y={C - ROAD} width={7} height={ROAD} />
        <rect x={C - STOP_LINE - 4} y={C} width={7} height={ROAD} />
      </g>,
    )
  }
  return <g className="markings">{parts}</g>
}

function StopSign({ approach }: { approach: Approach }) {
  // On the driver's right, just before the crosswalk.
  const side = ROAD + WALK / 2
  const along = STOP_LINE + 14
  const pos =
    approach === 'south'
      ? { x: C + side, y: C + along }
      : approach === 'north'
        ? { x: C - side, y: C - along }
        : approach === 'east'
          ? { x: C + along, y: C - side }
          : { x: C - along, y: C + side }
  const oct = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * i + Math.PI / 8
    return `${(15 * Math.cos(a)).toFixed(2)},${(15 * Math.sin(a)).toFixed(2)}`
  }).join(' ')
  return (
    <g transform={`translate(${pos.x} ${pos.y}) rotate(${ROTATION[approach]})`}>
      <polygon points={oct} transform="translate(6 8)" fill="#000" opacity="0.3" filter="url(#soft-shadow)" />
      <rect x={-1.5} y={0} width={3} height={14} fill="#7b7d80" />
      <polygon points={oct} fill="#C1121F" stroke="#fff" strokeWidth="1.6" />
      <text y={3} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff" style={{ letterSpacing: '0.2px' }}>
        STOP
      </text>
    </g>
  )
}

function PlayerHalo({ v }: { v: SceneVehicle }) {
  const p = vehiclePose(v)
  const { w, l } = VEHICLE_SIZE[v.kind]
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${ROTATION[v.approach]})`} className="player-halo">
      <rect x={-w / 2 - 9} y={-l / 2 - 9} width={w + 18} height={l + 18} rx={w * 0.45} />
    </g>
  )
}

const HOUSES = [
  { x: 640, y: 195, w: 150, h: 120, color: '#8b5e48' },
  { x: 205, y: 205, w: 140, h: 125, color: '#5f6a72' },
  { x: 655, y: 655, w: 135, h: 135, color: '#6c6058' },
  { x: 200, y: 650, w: 150, h: 125, color: '#7a6a5a' },
]

function Lots() {
  return (
    <g>
      {/* driveways */}
      <g fill="#c4c0b7">
        <rect x={692} y={315} width={40} height={C - ROAD - WALK - 315} />
        <rect x={252} y={330} width={40} height={C - ROAD - WALK - 330} />
        <rect x={C + ROAD + WALK} y={700} width={655 - (C + ROAD + WALK)} height={40} />
        <rect x={350} y={690} width={C - ROAD - WALK - 350} height={40} />
      </g>
      {HOUSES.map((h, i) => (
        <g key={i}>
          <rect x={h.x + 10} y={h.y + 14} width={h.w} height={h.h} fill="#000" opacity="0.32" filter="url(#tree-shadow)" />
          <HipRoof {...h} />
        </g>
      ))}
    </g>
  )
}

function HipRoof({ x, y, w, h, color }: { x: number; y: number; w: number; h: number; color: string }) {
  const ridge = Math.min(w, h) / 2
  const x1 = x + ridge
  const x2 = x + w - ridge
  const my = y + h / 2
  return (
    <g stroke="#00000033" strokeWidth="1">
      <polygon points={`${x},${y} ${x + w},${y} ${x2},${my} ${x1},${my}`} fill={color} style={{ filter: 'brightness(1.15)' }} />
      <polygon points={`${x},${y + h} ${x + w},${y + h} ${x2},${my} ${x1},${my}`} fill={color} style={{ filter: 'brightness(0.78)' }} />
      <polygon points={`${x},${y} ${x1},${my} ${x},${y + h}`} fill={color} style={{ filter: 'brightness(1.02)' }} />
      <polygon points={`${x + w},${y} ${x2},${my} ${x + w},${y + h}`} fill={color} style={{ filter: 'brightness(0.88)' }} />
      <line x1={x1} y1={my} x2={x2} y2={my} stroke="#00000055" />
    </g>
  )
}

const TREES = [
  { x: 628, y: 368, r: 24 },
  { x: 378, y: 360, r: 22 },
  { x: 815, y: 370, r: 30 },
  { x: 385, y: 185, r: 30 },
  { x: 632, y: 628, r: 22 },
  { x: 815, y: 620, r: 28 },
  { x: 380, y: 822, r: 30 },
  { x: 188, y: 385, r: 24 },
  { x: 625, y: 825, r: 26 },
]

function Canopies() {
  return (
    <g>
      {TREES.map((t, i) => (
        <g key={i}>
          <circle cx={t.x + 12} cy={t.y + 15} r={t.r} fill="#000" opacity="0.35" filter="url(#tree-shadow)" />
          {[0, 1, 2, 3].map((k) => {
            const a = (k / 4) * Math.PI * 2 + i
            return <circle key={k} cx={t.x + Math.cos(a) * t.r * 0.38} cy={t.y + Math.sin(a) * t.r * 0.38} r={t.r * 0.66} fill="url(#canopy)" />
          })}
          <circle cx={t.x - t.r * 0.15} cy={t.y - t.r * 0.18} r={t.r * 0.5} fill="url(#canopy)" />
        </g>
      ))}
    </g>
  )
}

function describe(scene: SceneSpec) {
  const ctrl = { 'all-way-stop': 'four-way stop', 'two-way-stop': 'two-way stop', signal: 'signalled', uncontrolled: 'uncontrolled' }[scene.control]
  const cars = scene.vehicles.map((v) => `${v.player ? 'your car' : `a ${v.kind}`} on the ${v.approach} approach`).join(', ')
  return `Top-down view of a ${ctrl} intersection with ${cars}.`
}
