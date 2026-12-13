import { describe, expect, it } from 'vitest'
import { SCENARIOS } from '../data/scenarios'
import type { Playback, Scenario } from '../types'
import { VEHICLE_SIZE } from './Vehicle'
import { pedestrianPose, vehiclePose } from './geometry'
import { LANE, layout, rightExtra } from './roadGeometry'
import { initialValues, joinPlayback, playbackEnd, valuesAt } from './timeline'

// Plays every scenario's intro and every choice's outcome frame by frame and checks that
// no two vehicles overlap, no vehicle runs over a pedestrian, and no road vehicle leaves the road.
// Near misses are fine (that is the point of a wrong answer); actual overlaps look broken.

interface Box {
  id: string
  x: number
  y: number
  angle: number // degrees, 0 = facing up the screen
  hw: number
  hl: number
}
interface Dot {
  id: string
  x: number
  y: number
  r: number
}

const STEP = 0.04
const MARGIN = 1.5 // let bodies touch without counting as overlap

function corners(b: Box) {
  const a = (b.angle * Math.PI) / 180
  const ux = { x: Math.cos(a), y: Math.sin(a) } // across the vehicle
  const uy = { x: -Math.sin(a), y: Math.cos(a) } // along the vehicle
  const hw = b.hw - MARGIN
  const hl = b.hl - MARGIN
  return [
    [-hw, -hl],
    [hw, -hl],
    [hw, hl],
    [-hw, hl],
  ].map(([i, j]) => ({ x: b.x + ux.x * i + uy.x * j, y: b.y + ux.y * i + uy.y * j }))
}

function boxesOverlap(a: Box, b: Box) {
  const ca = corners(a)
  const cb = corners(b)
  for (const poly of [ca, cb]) {
    for (let i = 0; i < 4; i++) {
      const p = poly[i]
      const q = poly[(i + 1) % 4]
      const nx = q.y - p.y
      const ny = p.x - q.x
      const pa = ca.map((c) => c.x * nx + c.y * ny)
      const pb = cb.map((c) => c.x * nx + c.y * ny)
      if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false
    }
  }
  return true
}

function dotHitsBox(d: Dot, b: Box) {
  const a = (-b.angle * Math.PI) / 180
  const dx = d.x - b.x
  const dy = d.y - b.y
  const lx = dx * Math.cos(a) - dy * Math.sin(a)
  const ly = dx * Math.sin(a) + dy * Math.cos(a)
  const cx = Math.max(-b.hw, Math.min(b.hw, lx))
  const cy = Math.max(-b.hl, Math.min(b.hl, ly))
  return Math.hypot(lx - cx, ly - cy) < d.r - 1
}

const PED_RADIUS = { adult: 12, child: 9, ball: 7 }

/** Every body in the scene at time t, plus any road-edge problems. */
function frame(s: Scenario, pb: Playback | undefined, t: number) {
  const base = initialValues(s.scene)
  const now = valuesAt(base, pb?.tracks ?? [], t)
  const prev = valuesAt(base, pb?.tracks ?? [], Math.max(0, t - 0.08))
  const boxes: Box[] = []
  const dots: Dot[] = []
  const offRoad: string[] = []
  const scene = s.scene

  if (scene.layout === 'intersection') {
    for (const v of scene.vehicles) {
      const { w, l } = VEHICLE_SIZE[v.kind]
      const p = vehiclePose(v.approach, v.movement ?? 'straight', l, now[v.id])
      boxes.push({ id: v.id, x: p.x, y: p.y, angle: p.angle, hw: w / 2, hl: l / 2 })
    }
    for (const p of scene.pedestrians ?? []) {
      const pose = pedestrianPose(p.leg, now[p.id])
      dots.push({ id: p.id, x: pose.x, y: pose.y, r: PED_RADIUS.adult })
    }
  } else {
    const L = layout(scene)
    for (const v of scene.vehicles) {
      const { w, l } = VEHICLE_SIZE[v.kind]
      const sPos = now[v.id]
      const lane = now[`${v.id}.lane`]
      const ds = (sPos - prev[v.id]) / 0.08
      const dl = ((lane - prev[`${v.id}.lane`]) / 0.08) * LANE
      const oncoming = v.lane < 0
      const fwd = oncoming ? -ds : ds
      const tilt = fwd > 5 ? Math.max(-14, Math.min(14, (Math.atan2(oncoming ? -dl : dl, fwd) * 180) / Math.PI)) : 0
      boxes.push({ id: v.id, x: L.laneX(lane), y: -sPos, angle: (oncoming ? 180 : 0) + tilt, hw: w / 2, hl: l / 2 })
      if (!oncoming) {
        // the lane the vehicle is in must exist along its whole length
        const worst = Math.min(rightExtra(scene, sPos - l / 2), rightExtra(scene, sPos), rightExtra(scene, sPos + l / 2))
        const maxLane = scene.lanes - 1 + worst
        if (lane > maxLane + 0.08 || lane < -0.05) offRoad.push(`${v.id} (lane ${lane.toFixed(2)} at s=${sPos.toFixed(0)})`)
      }
    }
    for (const p of scene.pedestrians ?? []) {
      dots.push({ id: p.id, x: L.xOf(now[p.id]), y: -now[`${p.id}.s`], r: PED_RADIUS[p.kind ?? 'adult'] })
    }
  }
  return { boxes, dots, offRoad }
}

/** Is this vehicle inside the visible part of the scene at time t? */
function onScreen(s: Scenario, pb: Playback | undefined, t: number, id: string) {
  const { boxes } = frame(s, pb, t)
  const b = boxes.find((x) => x.id === id)
  if (!b) return false
  if (s.scene.layout === 'intersection') {
    const [vx, vy, vw] = s.scene.view === 'wide' ? [40, 80, 920] : [170, 170, 660]
    return b.x > vx - 20 && b.x < vx + vw + 20 && b.y > vy - 20 && b.y < vy + vw + 20
  }
  const player = boxes.find((x) => s.scene.vehicles.find((v) => v.id === x.id)?.player)!
  const ds = player.y - b.y // positive = ahead of the player
  return ds < 310 && ds > -350
}

function problems(s: Scenario) {
  const runs: [string, Playback | undefined, number, number][] = [['intro', s.scene.intro, 0, playbackEnd(s.scene.intro)]]
  for (const c of s.choices) {
    const { playback, offset } = joinPlayback(s.scene.intro, c.outcome, s.scene)
    runs.push([`choice "${c.id}"`, playback, offset, playbackEnd(playback)])
  }
  const found = new Set<string>()
  for (const [where, pb, from, to] of runs) {
    for (let t = from; t <= to + 1e-9; t += STEP) {
      const { boxes, dots, offRoad } = frame(s, pb, t)
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++)
          if (boxesOverlap(boxes[i], boxes[j])) found.add(`${where}: ${boxes[i].id} overlaps ${boxes[j].id} (first at t=${t.toFixed(2)})`)
      for (const d of dots) for (const b of boxes) if (dotHitsBox(d, b)) found.add(`${where}: ${b.id} runs over ${d.id} (first at t=${t.toFixed(2)})`)
      for (const o of offRoad) found.add(`${where}: off the road: ${o.replace(/ \(lane.*/, '')}`)
    }
  }
  // nothing should freeze mid-motion while it is on screen (a sudden, unexplained stop)
  for (const [where, pb, from, to] of runs) {
    if (where === 'intro' && s.scene.pauseForDecision) continue
    const tracks = pb?.tracks ?? []
    const ids = new Set(tracks.map((t) => t.id))
    for (const id of ids) {
      const mine = tracks.filter((t) => t.id === id).sort((a, b) => a.start - b.start)
      const last = mine[mine.length - 1]
      const end = last.start + last.dur
      if (end >= to - 0.05 || end < from) continue
      const base = initialValues(s.scene)
      const v1 = valuesAt(base, tracks, end - 0.05)[id]
      const v2 = valuesAt(base, tracks, end)[id]
      const speed = Math.abs(v2 - v1) / 0.05
      const isPed = s.scene.pedestrians?.some((p) => p.id === id) || id.endsWith('.lane') || id.endsWith('.s')
      if (isPed || speed < 40) continue
      if (onScreen(s, pb, end, id.replace(/\.lane$/, ''))) found.add(`${where}: ${id} stops suddenly on screen (first at t=${end.toFixed(2)})`)
    }
  }

  // keep only the first time each problem appears
  const firsts = new Map<string, string>()
  for (const f of found) {
    const key = f.replace(/ \(first at.*\)/, '')
    if (!firsts.has(key)) firsts.set(key, f)
  }
  return [...firsts.values()]
}

describe('scenes play out without overlaps', () => {
  it.each(SCENARIOS.map((s) => [s.id, s] as const))('%s', (_, s) => {
    expect(problems(s)).toEqual([])
  })
})
