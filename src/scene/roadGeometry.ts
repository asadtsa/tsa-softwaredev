import type { RoadSpec } from '../types'

// Pure road geometry, shared by the renderer and the scenario checks.
export const LANE = 64
export const TAPER = 160

export function layout(scene: RoadSpec) {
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
export function rightExtra(scene: RoadSpec, s: number) {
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
