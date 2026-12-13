import { describe, expect, it } from 'vitest'
import { computeStats, type Attempt } from './progress'
import { recommend } from './recommend'
import { SCENARIOS } from '../data/scenarios'

let clock = 0
const attempt = (scenarioId: string, correct: boolean, sessionId = 's1'): Attempt => {
  const s = SCENARIOS.find((x) => x.id === scenarioId)!
  const choice = s.choices.find((c) => (c.verdict === 'correct') === correct)!
  return {
    scenarioId,
    categoryId: s.categoryId,
    choiceId: choice.id,
    verdict: choice.verdict,
    correct,
    mistake: choice.mistake,
    mode: 'practice',
    sessionId,
    at: ++clock,
  }
}

describe('progress statistics', () => {
  it('starts empty', () => {
    const s = computeStats([])
    expect(s.total).toBe(0)
    expect(s.accuracy).toBeNull()
    expect(s.weakest).toBeNull()
  })

  it('computes accuracy overall and by category', () => {
    const s = computeStats([attempt('int-4way-simultaneous', true), attempt('int-left-vs-straight', false), attempt('sig-yellow-stop', true)])
    expect(s.accuracy).toBe(67)
    expect(s.byCategory.intersections).toMatchObject({ total: 2, correct: 1, accuracy: 50 })
    expect(s.byCategory.signals.accuracy).toBe(100)
    expect(s.byCategory.lanes.accuracy).toBeNull()
  })

  it('counts mistakes by type, most common first', () => {
    const s = computeStats([attempt('int-left-vs-straight', false), attempt('int-two-way-gap', false), attempt('lane-blind-spot', false)])
    expect(s.mistakes[0]).toEqual({ tag: 'failed-to-yield', count: 2 })
  })

  it('puts a scenario in review only while its latest attempt is wrong', () => {
    expect(computeStats([attempt('int-two-way-gap', false)]).toReview).toEqual(['int-two-way-gap'])
    expect(computeStats([attempt('int-two-way-gap', false), attempt('int-two-way-gap', true)]).toReview).toEqual([])
  })

  it('finds the weakest category once there is enough evidence', () => {
    const s = computeStats([
      attempt('lane-blind-spot', false),
      attempt('lane-ends', false),
      attempt('int-4way-simultaneous', true),
      attempt('int-two-way-gap', true),
    ])
    expect(s.weakest).toBe('lanes')
  })

  it('tracks accuracy per session', () => {
    const s = computeStats([attempt('lane-ends', false, 'a'), attempt('lane-ends', true, 'b'), attempt('lane-blind-spot', true, 'b')])
    expect(s.sessions.map((x) => x.accuracy)).toEqual([0, 100])
  })
})

describe('recommendations', () => {
  it('suggests new scenarios across categories for a new user', () => {
    const recs = recommend([], computeStats([]))
    expect(recs).toHaveLength(3)
    const cats = recs.map((r) => SCENARIOS.find((s) => s.id === r.scenarioId)!.categoryId)
    expect(new Set(cats).size).toBe(3)
  })

  it('puts the latest miss first, then a scenario that trains the most common mistake', () => {
    const list = [attempt('int-two-way-gap', false), attempt('int-left-vs-straight', false)]
    const recs = recommend(list, computeStats(list))
    expect(recs[0].scenarioId).toBe('int-left-vs-straight')
    const second = SCENARIOS.find((s) => s.id === recs[1].scenarioId)!
    expect(second.choices.some((c) => c.mistake === 'failed-to-yield')).toBe(true)
    expect(recs[1].reason).toMatch(/most common mistake/)
  })

  it('never recommends the same scenario twice or one already passed', () => {
    const list = [attempt('int-4way-simultaneous', true), attempt('lane-ends', false)]
    const recs = recommend(list, computeStats(list), 5)
    const ids = recs.map((r) => r.scenarioId)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).not.toContain('int-4way-simultaneous')
  })
})
