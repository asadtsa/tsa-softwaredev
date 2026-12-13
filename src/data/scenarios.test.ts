import { describe, expect, it } from 'vitest'
import { SCENARIOS } from './scenarios'
import { CATEGORIES, MISTAKE_LABELS } from './categories'
import type { Playback, Scenario } from '../types'

// Every scenario is hand-written data, so these checks catch typos that would
// otherwise show up as a broken scene or a wrong answer in front of a judge.

/** Ids a timeline may move in this scenario. */
function movableIds(s: Scenario): Set<string> {
  const ids = new Set<string>()
  if (s.scene.layout === 'road') {
    s.scene.vehicles.forEach((v) => (ids.add(v.id), ids.add(`${v.id}.lane`)))
    s.scene.pedestrians?.forEach((p) => (ids.add(p.id), ids.add(`${p.id}.s`)))
  } else {
    s.scene.vehicles.forEach((v) => ids.add(v.id))
    s.scene.pedestrians?.forEach((p) => ids.add(p.id))
  }
  return ids
}

const entityIds = (s: Scenario) => new Set([...s.scene.vehicles.map((v) => v.id), ...(s.scene.pedestrians ?? []).map((p) => p.id)])

const playbacks = (s: Scenario): [string, Playback][] => [
  ...(s.scene.intro ? [['intro', s.scene.intro] as [string, Playback]] : []),
  ...s.choices.filter((c) => c.outcome).map((c) => [`choice ${c.id}`, c.outcome!] as [string, Playback]),
]

describe('scenario data', () => {
  it('has unique scenario ids', () => {
    const ids = SCENARIOS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has 5 to 8 scenarios in every category', () => {
    for (const c of CATEGORIES) {
      const n = SCENARIOS.filter((s) => s.categoryId === c.id).length
      expect(n, c.id).toBeGreaterThanOrEqual(5)
      expect(n, c.id).toBeLessThanOrEqual(8)
    }
  })

  describe.each(SCENARIOS.map((s) => [s.id, s] as const))('%s', (_, s) => {
    it('belongs to a known category', () => {
      expect(CATEGORIES.some((c) => c.id === s.categoryId)).toBe(true)
    })

    it('has exactly one player vehicle', () => {
      expect(s.scene.vehicles.filter((v) => v.player)).toHaveLength(1)
    })

    it('has exactly one correct choice, and at least two others', () => {
      expect(s.choices.filter((c) => c.verdict === 'correct')).toHaveLength(1)
      expect(s.choices.length).toBeGreaterThanOrEqual(3)
    })

    it('tags every wrong choice with a known mistake, and never the correct one', () => {
      for (const c of s.choices) {
        if (c.verdict === 'correct') expect(c.mistake, c.id).toBeUndefined()
        else expect(MISTAKE_LABELS[c.mistake!], c.id).toBeDefined()
      }
    })

    it('has unique choice ids and a written explanation for each', () => {
      expect(new Set(s.choices.map((c) => c.id)).size).toBe(s.choices.length)
      for (const c of s.choices) expect(c.explanation.length, c.id).toBeGreaterThan(40)
    })

    it('shows what happens after every choice', () => {
      for (const c of s.choices) expect(c.outcome, c.id).toBeDefined()
    })

    it('only links choices to vehicles that exist, one choice per vehicle', () => {
      const linked = s.choices.filter((c) => c.vehicleId).map((c) => c.vehicleId!)
      expect(new Set(linked).size).toBe(linked.length)
      for (const id of linked) expect(s.scene.vehicles.some((v) => v.id === id), id).toBe(true)
    })

    it('only animates things that are in the scene', () => {
      const ids = movableIds(s)
      for (const [where, pb] of playbacks(s)) {
        for (const t of pb.tracks) {
          expect(ids.has(t.id), `${where}: track ${t.id}`).toBe(true)
          expect(t.dur, `${where}: track ${t.id}`).toBeGreaterThanOrEqual(0)
          expect(Number.isFinite(t.to), `${where}: track ${t.id}`).toBe(true)
        }
      }
    })

    it('only places event labels on things in the scene', () => {
      const ids = entityIds(s)
      for (const [where, pb] of playbacks(s)) {
        for (const e of pb.events ?? []) expect(ids.has(e.near), `${where}: event near ${e.near}`).toBe(true)
      }
    })

    it('marks every unsafe or illegal outcome with a warning in the scene', () => {
      for (const c of s.choices) {
        if (c.verdict === 'unsafe' || c.verdict === 'illegal') {
          expect(c.outcome?.events?.some((e) => e.kind === 'conflict' || e.kind === 'horn'), c.id).toBe(true)
        }
      }
    })

    const scene = s.scene
    if (scene.layout === 'intersection' && scene.control === 'signal') {
      it('gives the player a traffic light', () => {
        const player = scene.vehicles.find((v) => v.player)!
        expect(scene.signals?.[player.approach]).toBeTruthy()
      })
    }

    it('keeps pedestrians on their crosswalk', () => {
      if (s.scene.layout !== 'intersection') return
      for (const [where, pb] of playbacks(s)) {
        for (const t of pb.tracks) {
          if (s.scene.pedestrians?.some((p) => p.id === t.id)) {
            expect(t.to, `${where}: ${t.id}`).toBeGreaterThanOrEqual(0)
            expect(t.to, `${where}: ${t.id}`).toBeLessThanOrEqual(1)
          }
        }
      }
    })
  })
})
