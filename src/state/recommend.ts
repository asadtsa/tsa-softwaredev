import { SCENARIOS } from '../data/scenarios'
import { categoryById, MISTAKE_LABELS } from '../data/categories'
import type { Attempt, Stats } from './progress'

export interface Recommendation {
  scenarioId: string
  reason: string
}

/**
 * Up to `max` scenarios to practise next, each with the reason it was picked:
 * recent misses first, then the user's most common mistake, then their weakest category,
 * then anything they have not tried yet.
 */
export function recommend(attempts: Attempt[], stats: Stats, max = 3): Recommendation[] {
  const latest = new Map<string, Attempt>()
  attempts.forEach((a) => latest.set(a.scenarioId, a))
  const passed = (id: string) => latest.get(id)?.correct === true
  const out: Recommendation[] = []
  const add = (scenarioId: string | undefined, reason: string) => {
    if (scenarioId && out.length < max && !out.some((r) => r.scenarioId === scenarioId)) out.push({ scenarioId, reason })
  }

  // 1. the most recent miss
  const missed = [...latest.values()].filter((a) => !a.correct).sort((a, b) => b.at - a.at)
  add(missed[0]?.scenarioId, 'You missed this one last time.')

  // 2. another scenario that trains the most common mistake
  const top = stats.mistakes[0]
  if (top) {
    const trains = SCENARIOS.filter((s) => !passed(s.id) && s.choices.some((c) => c.mistake === top.tag))
    const fresh = trains.find((s) => !latest.has(s.id)) ?? trains[0]
    add(fresh?.id, `Works on your most common mistake: ${MISTAKE_LABELS[top.tag].toLowerCase()}.`)
  }

  // 3. the weakest category
  if (stats.weakest) {
    const s = SCENARIOS.find((x) => x.categoryId === stats.weakest && !passed(x.id) && !out.some((r) => r.scenarioId === x.id))
    add(s?.id, `${categoryById(stats.weakest).name} is your weakest category.`)
  }

  // 4. something new, spreading across categories
  const untried = SCENARIOS.filter((s) => !latest.has(s.id))
  const byCategory = new Map<string, typeof untried>()
  untried.forEach((s) => byCategory.set(s.categoryId, [...(byCategory.get(s.categoryId) ?? []), s]))
  const firsts = [...byCategory.values()].map((list) => list[0])
  for (const s of firsts) add(s.id, `New to you: ${categoryById(s.categoryId).name.toLowerCase()}.`)
  for (const s of untried) add(s.id, 'Not tried yet.')

  return out
}
