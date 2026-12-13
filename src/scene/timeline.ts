import { useEffect, useRef, useState } from 'react'
import type { Approach, IntersectionSpec, Light, Playback, SceneSpec, Track } from '../types'

const EASE: Record<NonNullable<Track['ease']>, (t: number) => number> = {
  linear: (t) => t,
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  inout: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  // hard stop: fast early, then a sharp finish
  brake: (t) => 1 - (1 - t) ** 3,
}

/** Starting value of every vehicle (path position) and pedestrian (crosswalk position). */
export function initialValues(scene: SceneSpec): Record<string, number> {
  const v: Record<string, number> = {}
  if (scene.layout === 'road') {
    // `id` tracks position along the road; `id.lane` tracks the lane
    scene.vehicles.forEach((x) => {
      v[x.id] = x.s
      v[`${x.id}.lane`] = x.lane
    })
    scene.pedestrians?.forEach((p) => {
      v[p.id] = p.x
      v[`${p.id}.s`] = p.s
    })
    return v
  }
  scene.vehicles.forEach((x) => (v[x.id] = -(x.distance ?? 0)))
  scene.pedestrians?.forEach((x) => (v[x.id] = x.at))
  return v
}

/** Resolves all tracks at time t (seconds). Tracks for one id play in start order, each from where the last left off. */
export function valuesAt(base: Record<string, number>, tracks: Track[], t: number) {
  const out = { ...base }
  const sorted = [...tracks].sort((a, b) => a.start - b.start)
  for (const tr of sorted) {
    if (t < tr.start) continue
    const from = out[tr.id] ?? 0
    const k = tr.dur <= 0 ? 1 : Math.min(1, (t - tr.start) / tr.dur)
    out[tr.id] = from + (tr.to - from) * EASE[tr.ease ?? 'inout'](k)
  }
  return out
}

export const playbackEnd = (pb?: Playback) =>
  Math.max(
    0,
    ...(pb?.tracks ?? []).map((t) => t.start + t.dur),
    // a near miss ends the replay on that moment, with both vehicles in view; other labels get a moment on screen
    ...(pb?.events ?? []).map((e) => (e.kind === 'conflict' ? e.at + 0.15 : e.at + 0.6)),
    ...(pb?.signals ?? []).map((s) => s.at + 0.4),
  )

/** Every approach's light at time t. */
export function signalsAt(scene: IntersectionSpec, pb: Playback | undefined, t: number) {
  const out: Partial<Record<Approach, Light>> = { ...scene.signals }
  for (const ch of [...(pb?.signals ?? [])].sort((a, b) => a.at - b.at)) {
    if (ch.at > t) break
    Object.assign(out, ch.set)
  }
  return out
}

/**
 * Joins the intro and an outcome into one timeline; the outcome starts when the intro ends.
 * Given the scene, vehicles that are cruising at a steady speed when their part of the
 * timeline runs out keep cruising to the end, instead of freezing in the middle of the road.
 */
export function joinPlayback(intro: Playback | undefined, outcome: Playback | undefined, scene?: SceneSpec) {
  const offset = playbackEnd(intro)
  const playback: Playback = {
    tracks: [...(intro?.tracks ?? []), ...(outcome?.tracks ?? []).map((t) => ({ ...t, start: t.start + offset }))],
    events: [...(intro?.events ?? []), ...(outcome?.events ?? []).map((e) => ({ ...e, at: e.at + offset }))],
    signals: [...(intro?.signals ?? []), ...(outcome?.signals ?? []).map((s) => ({ ...s, at: s.at + offset }))],
  }
  if (scene) playback.tracks = withCruising(scene, playback.tracks, playbackEnd(playback))
  return { offset, playback }
}

function withCruising(scene: SceneSpec, tracks: Track[], end: number): Track[] {
  const base = initialValues(scene)
  const extra: Track[] = []
  for (const v of scene.vehicles) {
    const mine = tracks.filter((t) => t.id === v.id).sort((a, b) => a.start - b.start)
    const last = mine[mine.length - 1]
    if (!last || (last.ease ?? 'inout') !== 'linear' || last.dur <= 0) continue
    const stop = last.start + last.dur
    if (stop >= end - 0.01) continue
    const from = valuesAt(base, tracks, last.start)[v.id]
    const speed = (last.to - from) / last.dur
    extra.push({ id: v.id, start: stop, dur: end - stop, to: last.to + speed * (end - stop), ease: 'linear' })
  }
  return [...tracks, ...extra]
}

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * A clock that runs from `from` to `to` seconds when `runKey` changes.
 * With reduced motion it jumps straight to the end.
 */
export function useClock(from: number, to: number, runKey: string | number) {
  const [t, setT] = useState(from)
  const [playing, setPlaying] = useState(true)
  const raf = useRef(0)

  useEffect(() => {
    if (reducedMotion() || to <= from) {
      setT(to)
      setPlaying(false)
      return
    }
    setT(from)
    setPlaying(true)
    const startedAt = performance.now()
    const tick = (now: number) => {
      const next = from + (now - startedAt) / 1000
      if (next >= to) {
        setT(to)
        setPlaying(false)
        return
      }
      setT(next)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [from, to, runKey])

  return { t, playing }
}
