import type { Approach, Movement } from '../types'

// Scene units: 1000 × 1000, intersection centre at (500, 500). Traffic drives on the right.
export const C = 500
export const LANE = 64
export const ROAD = LANE // centre line to curb
export const WALK = 34 // sidewalk width
export const FILLET = 26 // curb-return radius
export const XWALK_IN = ROAD + FILLET + 12 // crosswalk starts this far from centre
export const XWALK_W = 30
export const STOP_LINE = XWALK_IN + XWALK_W + 12

/** Visual rotation (clockwise, degrees) that maps the south approach onto each approach. */
export const ROTATION: Record<Approach, number> = { south: 0, west: 90, north: 180, east: 270 }

export function rotate(x: number, y: number, deg: number) {
  const a = (deg * Math.PI) / 180
  const dx = x - C
  const dy = y - C
  return { x: C + dx * Math.cos(a) - dy * Math.sin(a), y: C + dx * Math.sin(a) + dy * Math.cos(a) }
}

export interface Pose {
  x: number
  y: number
  /** Heading in degrees, 0 = up the screen. */
  angle: number
}

export const LANE_X = C + LANE / 2 // northbound lane in the south-approach frame
const TURN_Y = C + LANE / 2 + LANE // where turns start (south frame)
const R_RIGHT = LANE
const R_LEFT = LANE * 2

/** Position of the stop pose's centre, measured from the intersection centre. */
export const stopOffset = (length: number) => STOP_LINE + 6 + length / 2

/**
 * Pose of a vehicle `p` units along its path. p = 0 is stopped with the front at the stop line;
 * negative p is further back, positive p is through the intersection.
 */
export function vehiclePose(approach: Approach, movement: Movement, length: number, p: number): Pose {
  const y0 = C + stopOffset(length)
  const toTurn = y0 - TURN_Y
  let x: number
  let y: number
  let angle = 0

  if (movement === 'straight' || p <= toTurn) {
    x = LANE_X
    y = y0 - p
  } else {
    const r = movement === 'right' ? R_RIGHT : R_LEFT
    const arc = (r * Math.PI) / 2
    const u = p - toTurn
    const dir = movement === 'right' ? 1 : -1
    const cx = LANE_X + dir * r
    if (u <= arc) {
      const t = u / r
      x = cx - dir * r * Math.cos(t)
      y = TURN_Y - r * Math.sin(t)
      angle = (dir * t * 180) / Math.PI
    } else {
      const v = u - arc
      x = cx + dir * v
      y = TURN_Y - r
      angle = dir * 90
    }
  }
  const pt = rotate(x, y, ROTATION[approach])
  return { x: pt.x, y: pt.y, angle: angle + ROTATION[approach] }
}

/** Pedestrian position on the crosswalk of `leg`; `at` runs 0..1 left to right for a driver on that leg. */
export function pedestrianPose(leg: Approach, at: number): Pose {
  const x0 = C - ROAD - WALK / 2
  const x1 = C + ROAD + WALK / 2
  const pt = rotate(x0 + (x1 - x0) * at, C + XWALK_IN + XWALK_W / 2, ROTATION[leg])
  return { ...pt, angle: ROTATION[leg] + 90 }
}

/** A point on an approach lane, `d` units from the centre (used for road wear marks). */
export function laneSpot(a: Approach, d: number) {
  return rotate(LANE_X, C + d, ROTATION[a])
}
