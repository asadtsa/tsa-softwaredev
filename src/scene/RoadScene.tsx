import { useMemo } from 'react'
import type { Playback, RoadSpec, RoadVehicle } from '../types'
import { Vehicle, VehicleDefs, VEHICLE_SIZE } from './Vehicle'
import { GroundDefs } from './Ground'
import { Pedestrian } from './Pedestrian'
import { initialValues, valuesAt } from './timeline'
import './scene.css'

// A straight road seen from above, scrolling so your car stays in view.
// World: `s` runs forward (up the screen). Screen y = PLAYER_Y - (s - camera).

const LANE = 64
const VIEW = { x: 170, y: 170, w: 660 }
const PLAYER_Y = 480
const TAPER = 160

interface Props {
  scene: RoadSpec
  playback?: Playback
  t?: number
  quiet?: boolean
  selectable?: string[]
  selected?: string | null
  onSelect?: (id: string) => void
}

function layout(scene: RoadSpec) {
  const onc = scene.oncomingLanes ?? 0
  const median = scene.kind === 'highway' ? 46 : onc ? 14 : 0
  const total = (scene.lanes + onc) * LANE + median
  // centre the carriageway, nudged right so the on-ramp has room on screen
  const left = 500 - total / 2 - (scene.ramp ? 40 : 0)
  const xL = left + onc * LANE + median // left edge of your direction
  /** x of a point `u` lane-widths from your direction's left edge (negative = oncoming side, past the median). */
  const xOf = (u: number) => (u >= 0 ? xL + u * LANE : xL - median + u * LANE)
  const laneX = (lane: number) => xOf(lane + 0.5)
  return { onc, median, left, xL, laneX, xOf }
}

/** Extra width on the right of your direction at s: +1 lane along the ramp, -1 lane after a lane ends. */
function rightExtra(scene: RoadSpec, s: number) {
  let extra = 0
  if (scene.ramp) {
    const { start, end } = scene.ramp
    if (s >= start && s <= end) extra += s > end - TAPER ? (end - s) / TAPER : 1
  }
  if (scene.laneEnds) {
    const { at } = scene.laneEnds
    if (s >= at) extra -= 1
    else if (s > at - TAPER) extra -= (s - (at - TAPER)) / TAPER
  }
  return extra
}

export function RoadScene({ scene, playback, t = 0, quiet, selectable = [], selected, onSelect }: Props) {
  const base = useMemo(() => initialValues(scene), [scene])
  const tracks = playback?.tracks ?? []
  const now = valuesAt(base, tracks, t)
  const before = valuesAt(base, tracks, Math.max(0, t - 0.08))
  const earlier = valuesAt(base, tracks, Math.max(0, t - 0.16))
  const player = scene.vehicles.find((v) => v.player)
  const cam = player ? now[player.id] : 0
  const Y = (s: number) => PLAYER_Y - (s - cam)
  const L = layout(scene)
  const xR = (s: number) => L.xL + (scene.lanes + rightExtra(scene, s)) * LANE

  // visible world range, with a margin
  const sMin = cam - (VIEW.y + VIEW.w - PLAYER_Y) - 200
  const sMax = cam + (PLAYER_Y - VIEW.y) + 200
  const samples: number[] = []
  for (let s = Math.floor(sMin / 20) * 20; s <= sMax; s += 20) samples.push(s)

  const events = (playback?.events ?? []).filter((e) => t >= e.at && (e.kind === 'conflict' || t < e.at + 1.6))

  const pose = (v: RoadVehicle) => {
    const s = now[v.id]
    const lane = now[`${v.id}.lane`]
    const ds = (s - before[v.id]) / 0.08
    const dl = ((lane - before[`${v.id}.lane`]) / 0.08) * LANE
    const oncoming = v.lane < 0
    const fwd = oncoming ? -ds : ds
    const tilt = fwd > 5 ? Math.max(-14, Math.min(14, (Math.atan2(oncoming ? -dl : dl, fwd) * 180) / Math.PI)) : 0
    return { x: L.laneX(lane), y: Y(s), angle: (oncoming ? 180 : 0) + tilt, s, lane, speed: fwd }
  }
  const poses = Object.fromEntries(scene.vehicles.map((v) => [v.id, pose(v)]))

  // asphalt of your direction, following lane taper
  const roadPoly = [
    ...samples.map((s) => `${L.xL},${Y(s)}`),
    ...[...samples].reverse().map((s) => `${xR(s)},${Y(s)}`),
  ].join(' ')

  return (
    <svg className="scene" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.w}`} role="img" aria-label={describe(scene)}>
      <defs>
        <VehicleDefs />
        <GroundDefs />
      </defs>

      <rect x="0" y="0" width="1000" height="1000" fill="#5d8a3a" filter="url(#grass-tex)" />
      <RoadsideTrees cam={cam} Y={Y} left={L.left} right={xR} sMin={sMin} sMax={sMax} highway={scene.kind === 'highway'} />

      {/* shoulders */}
      <g fill="#55585c" filter="url(#asphalt-grain)">
        <rect x={L.left - (scene.kind === 'highway' ? 22 : 30)} y="0" width={scene.kind === 'highway' ? 22 : 30} height="1000" fill={scene.kind === 'highway' ? '#55585c' : '#cfccc4'} />
        <polygon points={[...samples.map((s) => `${xR(s)},${Y(s)}`), ...[...samples].reverse().map((s) => `${xR(s) + 26},${Y(s)}`)].join(' ')} fill={scene.kind === 'highway' ? '#55585c' : '#cfccc4'} />
      </g>

      {/* on-ramp coming in from the right before it joins */}
      {scene.ramp && <RampApproach ramp={scene.ramp} Y={Y} laneX={L.laneX(scene.lanes)} />}

      <g fill="#3b3e42" filter="url(#asphalt-grain)">
        {L.onc > 0 && <rect x={L.left} y="0" width={L.onc * LANE + L.median} height="1000" />}
        <polygon points={roadPoly} />
      </g>

      {scene.kind === 'highway' && (
        <g>
          <rect x={L.left + L.onc * LANE} y="0" width={L.median} height="1000" fill="#8f9296" />
          <rect x={L.left + L.onc * LANE + L.median / 2 - 7} y="0" width={14} height="1000" fill="#c9c7c0" />
          <rect x={L.left + L.onc * LANE + L.median / 2 - 7} y="0" width={4} height="1000" fill="#e4e2db" />
        </g>
      )}

      <RoadMarkings scene={scene} L={L} Y={Y} xR={xR} samples={samples} cam={cam} />

      {(scene.signs ?? [])
        .filter((g) => g.s > sMin && g.s < sMax)
        .map((g, i) => (
          <RoadSign key={i} x={g.side === 'left' ? L.left - 50 : xR(g.s) + 50} y={Y(g.s)} kind={g.kind} text={g.text} />
        ))}

      {(scene.crosswalks ?? [])
        .filter((c) => c > sMin && c < sMax)
        .map((c) => (
          <Crosswalk key={c} y={Y(c)} x1={L.left} x2={xR(c)} />
        ))}

      {(scene.pedestrians ?? []).map((p) => {
        const x = L.xOf(now[p.id])
        const y = Y(now[`${p.id}.s`])
        const dx = now[p.id] - before[p.id]
        const ds = now[`${p.id}.s`] - before[`${p.id}.s`]
        const moving = Math.abs(dx) > 0.0005 || Math.abs(ds) > 0.05
        const angle = moving ? (Math.atan2(dx * LANE, ds) * 180) / Math.PI : p.x > scene.lanes / 2 ? -90 : 90
        return (
          <g key={p.id} transform={`translate(${x} ${y}) rotate(${angle})`}>
            <Pedestrian shirt={p.shirt ?? '#3d6fb6'} walking={moving && p.kind !== 'ball'} kind={p.kind} />
          </g>
        )
      })}

      {player && scene.showBlindSpots && <BlindSpots x={poses[player.id].x} y={poses[player.id].y} l={VEHICLE_SIZE[player.kind].l} />}

      {scene.vehicles.map((v) => {
        const p = poses[v.id]
        const { w, l } = VEHICLE_SIZE[v.kind]
        const prevSpeed = (Math.abs(before[v.id] - earlier[v.id]) / 0.08)
        // parked cars (never animated) keep their brake lights off
        const moves = tracks.some((tr) => tr.id === v.id)
        const braking = moves && (p.speed < prevSpeed - 12 || p.speed < 5)
        const moving = Math.abs(p.lane - Math.round(p.lane)) > 0.02
        const startedLane = base[`${v.id}.lane`]
        const showSignal = v.signal && (moving || Math.abs(p.lane - startedLane) < 0.02)
        const canPick = selectable.includes(v.id)
        return (
          <g key={v.id} transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`}>
            {v.player && <rect className="player-halo" x={-w / 2 - 9} y={-l / 2 - 9} width={w + 18} height={l + 18} rx={w * 0.45} />}
            {selected === v.id && <rect className="pick-ring" x={-w / 2 - 12} y={-l / 2 - 12} width={w + 24} height={l + 24} rx={w * 0.5} />}
            <Vehicle kind={v.kind} color={v.color} braking={braking} signal={showSignal ? v.signal : undefined} stopArm={v.stopArm} />
            {canPick && (
              <rect
                className="hit"
                x={-w / 2 - 12}
                y={-l / 2 - 12}
                width={w + 24}
                height={l + 24}
                rx={12}
                role="button"
                tabIndex={0}
                aria-label={`Select ${v.player ? 'your car' : `the ${v.kind}`}`}
                aria-pressed={selected === v.id}
                onClick={() => onSelect?.(v.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelect?.(v.id)
                  }
                }}
              />
            )}
          </g>
        )
      })}

      <rect x="0" y="0" width="1000" height="1000" fill="url(#vignette)" pointerEvents="none" />

      {events.map((e, i) => {
        const ped = scene.pedestrians?.find((x) => x.id === e.near)
        const p = ped ? { x: L.xOf(now[ped.id]), y: Y(now[`${ped.id}.s`]) } : poses[e.near]
        if (!p) return null
        const w = e.label.length * 9.4 + 28
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`} className={`event event-${e.kind}`} pointerEvents="none">
            {e.kind === 'conflict' && <circle r={50} className="event-ring" />}
            <g transform={`translate(${Math.min(Math.max(p.x, VIEW.x + w / 2 + 8), VIEW.x + VIEW.w - w / 2 - 8) - p.x} -66)`}>
              <rect x={-w / 2} y={-15} width={w} height={30} rx={15} />
              <text y={5.5} textAnchor="middle">
                {e.label}
              </text>
            </g>
          </g>
        )
      })}

      {!quiet &&
        scene.vehicles.map((v) => {
          const text = v.player ? 'You' : v.tag
          if (!text) return null
          const p = poses[v.id]
          const { l } = VEHICLE_SIZE[v.kind]
          const w = text.length * 9 + 22
          return (
            <g key={`t${v.id}`} transform={`translate(${p.x} ${p.y + l / 2 + 22})`} className={v.player ? 'tag tag-player' : 'tag'} pointerEvents="none">
              <rect x={-w / 2} y={-13} width={w} height={26} rx={13} />
              <text y={5} textAnchor="middle">
                {text}
              </text>
            </g>
          )
        })}
      {player && scene.speedometer && <Speedometer
          mph={Math.round(Math.max(0, poses[player.id].speed) * 0.125)}
          limit={scene.speedometer.zone && cam >= scene.speedometer.zone.start ? scene.speedometer.zone.limit : scene.speedometer.limit}
        />}
    </svg>
  )
}

/* ---------- pieces ---------- */

/** 1 scene unit is about 5.6 cm, so 1 unit per second is about 0.125 mph. */
function Speedometer({ mph, limit }: { mph: number; limit?: number }) {
  const over = limit !== undefined && mph > limit + 1
  return (
    <g transform={`translate(${VIEW.x + 14} ${VIEW.y + VIEW.w - 14 - 76})`} pointerEvents="none" className="speedo">
      <rect width={150} height={76} rx={10} fill="rgba(22,25,29,0.9)" />
      <text x={14} y={22} className="panel-caption">
        Your speed
      </text>
      <text x={14} y={62} className={over ? 'speedo-num over' : 'speedo-num'}>
        {mph}
      </text>
      <text x={64} y={62} className="panel-caption">
        mph
      </text>
      {limit !== undefined && (
        <g transform="translate(104 10)">
          <rect width={36} height={56} rx={4} fill="#fff" stroke="#1f2226" strokeWidth="2" />
          <text x={18} y={17} textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#1f2226">
            LIMIT
          </text>
          <text x={18} y={44} textAnchor="middle" fontSize="21" fontWeight="800" fill="#1f2226">
            {limit}
          </text>
        </g>
      )}
    </g>
  )
}

function Crosswalk({ y, x1, x2 }: { y: number; x1: number; x2: number }) {
  const bars: React.ReactNode[] = []
  for (let x = x1 + 6; x < x2 - 8; x += 21) bars.push(<rect key={x} x={x} y={y - 17} width={11} height={34} />)
  return (
    <g fill="#F2F1EC" opacity="0.92">
      {bars}
    </g>
  )
}

type Layout = ReturnType<typeof layout>

function RoadMarkings({ scene, L, Y, xR, samples, cam }: { scene: RoadSpec; L: Layout; Y: (s: number) => number; xR: (s: number) => number; samples: number[]; cam: number }) {
  const paint = '#F2F1EC'
  const yellow = '#E8B923'
  // dashes are fixed to the road, so they slide past as you drive
  const dashOffset = -(cam % 80)
  const top = -200
  const bottom = 1200
  const lines: React.ReactNode[] = []

  // dashed lines between your direction's lanes
  // (the line beside an ending lane is drawn separately, so it stops where the lane ends)
  for (let i = 1; i < scene.lanes - (scene.laneEnds || scene.parking ? 1 : 0); i++) {
    const x = L.xL + i * LANE
    lines.push(<line key={`d${i}`} x1={x} x2={x} y1={top} y2={bottom} stroke={paint} strokeWidth="4" strokeDasharray="34 46" strokeDashoffset={dashOffset} />)
  }
  if (scene.parking) {
    const x = L.xL + (scene.lanes - 1) * LANE
    lines.push(<line key="park" x1={x} x2={x} y1={top} y2={bottom} stroke={paint} strokeWidth="4" />)
    lines.push(
      <line key="ticks" x1={x + LANE - 14} x2={x + LANE - 14} y1={top} y2={bottom} stroke={paint} strokeWidth="28" strokeDasharray="3 117" strokeDashoffset={-(cam % 120)} />,
    )
  }
  // oncoming lanes
  for (let i = 1; i < L.onc; i++) {
    const x = L.left + i * LANE
    lines.push(<line key={`o${i}`} x1={x} x2={x} y1={top} y2={bottom} stroke={paint} strokeWidth="4" strokeDasharray="34 46" strokeDashoffset={dashOffset} />)
  }
  // centre: double yellow on city roads, single yellow edge on highways
  if (scene.kind === 'city' && L.onc) {
    const c = L.left + L.onc * LANE + L.median / 2
    lines.push(<line key="y1" x1={c - 4} x2={c - 4} y1={top} y2={bottom} stroke={yellow} strokeWidth="3" />)
    lines.push(<line key="y2" x1={c + 4} x2={c + 4} y1={top} y2={bottom} stroke={yellow} strokeWidth="3" />)
  } else {
    lines.push(<line key="ye" x1={L.xL + 3} x2={L.xL + 3} y1={top} y2={bottom} stroke={yellow} strokeWidth="4" />)
  }

  // right edge line, following tapers; the boundary with an ending lane or ramp is drawn dashed
  const mainEdge = L.xL + scene.lanes * LANE
  lines.push(
    <polyline key="edge" points={samples.map((s) => `${Math.min(xR(s), mainEdge + 200) - 3},${Y(s)}`).join(' ')} fill="none" stroke={paint} strokeWidth="4" />,
  )
  if (scene.ramp) {
    const { start, end } = scene.ramp
    const y1 = Y(end - TAPER)
    const y2 = Y(start)
    lines.push(<line key="rampjoin" x1={mainEdge} x2={mainEdge} y1={y1} y2={y2} stroke={paint} strokeWidth="5" strokeDasharray="14 22" strokeDashoffset={dashOffset} />)
    // solid line in the gore before the ramp opens
    lines.push(<line key="gore" x1={mainEdge} x2={mainEdge} y1={y2} y2={Y(start - 400)} stroke={paint} strokeWidth="4" />)
  }
  if (scene.laneEnds) {
    const x = L.xL + (scene.lanes - 1) * LANE
    lines.push(<line key="endlane" x1={x} x2={x} y1={Y(scene.laneEnds.at - TAPER)} y2={bottom} stroke={paint} strokeWidth="4" strokeDasharray="34 46" strokeDashoffset={dashOffset} />)
  }
  return <g>{lines}</g>
}

function RampApproach({ ramp, Y, laneX }: { ramp: NonNullable<RoadSpec['ramp']>; Y: (s: number) => number; laneX: number }) {
  // ramp curves in from the right over 500 units before it runs alongside
  const pts: { s: number; x: number }[] = []
  for (let s = ramp.start - 700; s <= ramp.start + 4; s += 20) {
    const k = Math.max(0, (ramp.start - s) / 500)
    pts.push({ s, x: laneX + k ** 1.7 * 300 })
  }
  const edgeL = pts.map((p) => `${p.x - LANE / 2},${Y(p.s)}`)
  const edgeR = [...pts].reverse().map((p) => `${p.x + LANE / 2},${Y(p.s)}`)
  return (
    <g>
      <polygon points={[...pts.map((p) => `${p.x - LANE / 2 - 18},${Y(p.s)}`), ...[...pts].reverse().map((p) => `${p.x + LANE / 2 + 22},${Y(p.s)}`)].join(' ')} fill="#55585c" />
      <polygon points={[...edgeL, ...edgeR].join(' ')} fill="#3b3e42" filter="url(#asphalt-grain)" />
      <polyline points={pts.map((p) => `${p.x - LANE / 2 + 3},${Y(p.s)}`).join(' ')} fill="none" stroke="#F2F1EC" strokeWidth="4" />
      <polyline points={pts.map((p) => `${p.x + LANE / 2 - 3},${Y(p.s)}`).join(' ')} fill="none" stroke="#F2F1EC" strokeWidth="4" />
    </g>
  )
}

type SignKind = NonNullable<RoadSpec['signs']>[number]['kind']

function RoadSign({ x, y, kind, text }: { x: number; y: number; kind: SignKind; text?: string }) {
  if (kind === 'crosswalk') {
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x={-1.5} y={0} width={3} height={18} fill="#7b7d80" />
        <rect x={-16} y={-16} width={32} height={32} rx={3} fill="#C5E125" stroke="#1f2226" strokeWidth="2" transform="rotate(45)" />
        <g fill="#1f2226">
          <circle cx={1} cy={-11} r={3} />
          <path d="M-2 -7h5l2 8 4 8h-4l-3-6-2 3-3 3h-4l4-5 1-5-3 2-3-1z" />
        </g>
      </g>
    )
  }
  if (kind === 'school-zone') {
    return (
      <g transform={`translate(${x} ${y}) scale(1.25)`}>
        <rect x={-1.5} y={0} width={3} height={22} fill="#7b7d80" />
        <g className="lamp-flash">
          <circle cx={-12} cy={-38} r={9} fill="#ffc21a" opacity="0.4" />
          <circle cx={-12} cy={-38} r={3.6} fill="#ffc21a" />
        </g>
        <g className="lamp-flash" style={{ animationDelay: '0.5s' }}>
          <circle cx={12} cy={-38} r={9} fill="#ffc21a" opacity="0.4" />
          <circle cx={12} cy={-38} r={3.6} fill="#ffc21a" />
        </g>
        <path d="M0 -32 L15 -21 V-10 H-15 V-21 Z" fill="#C5E125" stroke="#1f2226" strokeWidth="1.5" />
        <rect x={-15} y={-10} width={30} height={30} rx={2} fill="#fff" stroke="#1f2226" strokeWidth="1.5" />
        <text y={-1} textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#1f2226">
          SPEED LIMIT
        </text>
        <text y={15} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1f2226">
          {text}
        </text>
      </g>
    )
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-1.5} y={0} width={3} height={18} fill="#7b7d80" />
      <g transform="translate(6 9)" opacity="0.3" filter="url(#soft-shadow)">
        <rect x={-16} y={-16} width={32} height={32} fill="#000" transform={kind === 'speed' ? undefined : 'rotate(45)'} />
      </g>
      {kind === 'speed' ? (
        <g>
          <rect x={-16} y={-21} width={32} height={40} rx={3} fill="#fff" stroke="#1f2226" strokeWidth="2" />
          <text y={-8} textAnchor="middle" fontSize="7" fontWeight="800" fill="#1f2226">
            SPEED
          </text>
          <text y={12} textAnchor="middle" fontSize="15" fontWeight="800" fill="#1f2226">
            {text}
          </text>
        </g>
      ) : (
        <g>
          <rect x={-16} y={-16} width={32} height={32} rx={3} fill="#FFC72C" stroke="#1f2226" strokeWidth="2" transform="rotate(45)" />
          {kind === 'lane-ends' ? (
            <g stroke="#1f2226" strokeWidth="3" fill="none">
              <path d="M-6 13V-12" />
              <path d="M6 13V2L-2 -6" />
            </g>
          ) : (
            <g stroke="#1f2226" strokeWidth="3" fill="none">
              <path d="M-3 14V-13" />
              <path d="M-3 4C-3 0 6 -2 8 -8" />
            </g>
          )}
        </g>
      )}
    </g>
  )
}

function BlindSpots({ x, y, l }: { x: number; y: number; l: number }) {
  // mirrors cover the lanes behind you; the blind spot is the area beside and just behind your rear doors
  return (
    <g pointerEvents="none">
      {[-1, 1].map((side) => (
        <g key={side}>
          <polygon
            className="mirror-zone"
            points={`${x + side * 22},${y - l * 0.15} ${x + side * 92},${y + l * 1.9} ${x + side * 36},${y + l * 1.9}`}
          />
          <rect className="blind-zone" x={side > 0 ? x + 34 : x - 94} y={y - l * 0.35} width={60} height={l * 1.05} rx={8} />
        </g>
      ))}
    </g>
  )
}

function RoadsideTrees({ Y, left, right, sMin, sMax, highway }: { cam: number; Y: (s: number) => number; left: number; right: (s: number) => number; sMin: number; sMax: number; highway: boolean }) {
  const trees: React.ReactNode[] = []
  const step = 130
  for (let s = Math.floor(sMin / step) * step; s < sMax; s += step) {
    // deterministic scatter so trees stay put as the road scrolls
    const h = Math.abs(Math.sin(s * 12.9898) * 43758.5453) % 1
    const h2 = Math.abs(Math.sin(s * 78.233) * 12543.123) % 1
    const sideOff = highway ? 70 : 60
    const lx = left - sideOff - h * 70
    const rx = right(s) + sideOff + 30 + h2 * 70
    const r = 22 + h * 14
    for (const [x, rr, ss] of [
      [lx, r, s],
      [rx, 20 + h2 * 16, s + 60],
    ] as const) {
      const y = Y(ss)
      trees.push(
        <g key={`${x}-${ss}`}>
          <circle cx={x + 10} cy={y + 13} r={rr} fill="#000" opacity="0.32" filter="url(#tree-shadow)" />
          <circle cx={x} cy={y} r={rr} fill="url(#canopy)" />
          <circle cx={x - rr * 0.25} cy={y - rr * 0.25} r={rr * 0.55} fill="url(#canopy)" />
        </g>,
      )
    }
  }
  return <g>{trees}</g>
}

function describe(scene: RoadSpec) {
  const road = scene.kind === 'highway' ? 'highway' : 'city street'
  const extra = scene.ramp ? ' with an on-ramp joining on the right' : scene.laneEnds ? ' where the right lane ends ahead' : ''
  const cars = scene.vehicles.map((v) => `${v.player ? 'your car' : `a ${v.kind}`} in lane ${v.lane + 1}`).join(', ')
  return `Top-down view of a ${scene.lanes}-lane ${road}${extra}: ${cars}. Lanes are numbered from the left.`
}
