import type { Playback, IntersectionSpec, SceneVehicle } from '../types'
import { Vehicle, VehicleDefs, VEHICLE_SIZE } from './Vehicle'
import { Pedestrian } from './Pedestrian'
import { Canopies, Ground, GroundDefs } from './Ground'
import { pedestrianPose, stopOffset, vehiclePose } from './geometry'
import { initialValues, signalsAt, valuesAt } from './timeline'
import { SignalHeads, SignalPanel } from './Signals'
import './scene.css'

interface Props {
  scene: IntersectionSpec
  /** Timeline to evaluate at `t`. Without one the scene is drawn in its starting state. */
  playback?: Playback
  t?: number
  className?: string
  /** Hide labels, e.g. on decorative previews. */
  quiet?: boolean
  /** Vehicles the user may tap, and what happens when they do. */
  selectable?: string[]
  selected?: string | null
  onSelect?: (vehicleId: string) => void
}

const turnSignal = (v: SceneVehicle) =>
  v.signal === 'none' ? undefined : v.signal ?? (v.movement === 'left' ? 'left' : v.movement === 'right' ? 'right' : undefined)

export function IntersectionScene({ scene, playback, t = 0, className, quiet, selectable = [], selected, onSelect }: Props) {
  const base = initialValues(scene)
  const tracks = playback?.tracks ?? []
  const now = valuesAt(base, tracks, t)
  const before = valuesAt(base, tracks, Math.max(0, t - 0.08))
  const earlier = valuesAt(base, tracks, Math.max(0, t - 0.16))
  const events = (playback?.events ?? []).filter((e) => t >= e.at && (e.kind === 'conflict' || t < e.at + 1.6))

  const poses = Object.fromEntries(
    scene.vehicles.map((v) => [v.id, vehiclePose(v.approach, v.movement ?? 'straight', VEHICLE_SIZE[v.kind].l, now[v.id])]),
  )
  const pedPoses = Object.fromEntries((scene.pedestrians ?? []).map((p) => [p.id, pedestrianPose(p.leg, now[p.id])]))
  const at = (id: string) => poses[id] ?? pedPoses[id]
  const lights = scene.control === 'signal' ? signalsAt(scene, playback, t) : null
  const player = scene.vehicles.find((v) => v.player)
  const [vx, vy, vw] = scene.view === 'wide' ? [40, 80, 920] : [170, 170, 660]

  return (
    <svg className={`scene ${className ?? ''}`} viewBox={`${vx} ${vy} ${vw} ${vw}`} role="img" aria-label={describe(scene)}>
      <defs>
        <VehicleDefs />
        <GroundDefs />
      </defs>

      <Ground scene={scene} />

      {(scene.pedestrians ?? []).map((p) => {
        const pose = pedPoses[p.id]
        const walking = Math.abs(now[p.id] - before[p.id]) > 0.0005
        return (
          <g key={p.id} transform={`translate(${pose.x} ${pose.y}) rotate(${pose.angle + (now[p.id] < before[p.id] ? 180 : 0)})`}>
            <Pedestrian shirt={p.shirt ?? '#3d6fb6'} walking={walking} />
          </g>
        )
      })}

      {scene.vehicles.map((v) => {
        const p = poses[v.id]
        const { w, l } = VEHICLE_SIZE[v.kind]
        const speed = now[v.id] - before[v.id]
        const prevSpeed = before[v.id] - earlier[v.id]
        const braking = speed < 0.4 || speed < prevSpeed - 0.15
        const signal = now[v.id] < stopOffset(l) - 60 ? turnSignal(v) : undefined
        const canPick = selectable.includes(v.id)
        return (
          <g key={v.id} transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`}>
            {v.player && <rect className="player-halo" x={-w / 2 - 9} y={-l / 2 - 9} width={w + 18} height={l + 18} rx={w * 0.45} />}
            {selected === v.id && <rect className="pick-ring" x={-w / 2 - 12} y={-l / 2 - 12} width={w + 24} height={l + 24} rx={w * 0.5} />}
            {v.siren && <ellipse className="siren-glow" rx={w * 1.6} ry={l * 0.9} />}
            <Vehicle kind={v.kind} color={v.color} braking={braking} signal={signal} />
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
                aria-label={`Select ${v.player ? 'your car' : `the ${v.kind} coming from the ${v.approach}`}`}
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

      {lights && <SignalHeads lights={lights} />}
      <Canopies />
      <rect x="0" y="0" width="1000" height="1000" fill="url(#vignette)" pointerEvents="none" />
      {lights && player && <SignalPanel light={lights[player.approach]} x={vx + vw - 14 * (vw / 660)} y={vy + 14 * (vw / 660)} scale={vw / 660} />}

      {events.map((e, i) => {
        const p = at(e.near)
        if (!p) return null
        const w = e.label.length * 9.4 + 28
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`} className={`event event-${e.kind}`} pointerEvents="none">
            {e.kind === 'conflict' && <circle r={46} className="event-ring" />}
            <g transform="translate(0 -62)">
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
          const a = (p.angle * Math.PI) / 180
          // tag sits just behind the vehicle
          const lx = p.x - Math.sin(a) * (l / 2 + 22)
          const ly = p.y + Math.cos(a) * (l / 2 + 22)
          const w = text.length * 9 + 22
          return (
            <g key={`t${v.id}`} transform={`translate(${lx} ${ly})`} className={v.player ? 'tag tag-player' : 'tag'} pointerEvents="none">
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

function describe(scene: IntersectionSpec) {
  const ctrl = { 'all-way-stop': 'four-way stop', 'two-way-stop': 'two-way stop', signal: 'signalled', uncontrolled: 'uncontrolled' }[scene.control]
  const cars = scene.vehicles.map((v) => `${v.player ? 'your car' : `a ${v.kind}`} coming from the ${v.approach}`).join(', ')
  const people = scene.pedestrians?.length ? `, and ${scene.pedestrians.length} pedestrian${scene.pedestrians.length > 1 ? 's' : ''} at a crosswalk` : ''
  return `Top-down view of a ${ctrl} intersection with ${cars}${people}.`
}
