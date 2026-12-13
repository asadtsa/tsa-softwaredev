import { SCENARIOS, scenariosIn } from '../data/scenarios'
import type { CategoryId, Mode } from '../types'
import type { Stats } from './progress'

/** Picks the scenario that should follow `currentId` in the given mode, or null when the run is over. */
export function nextScenarioId(mode: Mode, currentId: string | null, stats: Stats, categoryId?: CategoryId): string | null {
  if (mode === 'review') {
    return stats.toReview.find((id) => id !== currentId) ?? null
  }
  if (mode === 'challenge') {
    const pool = SCENARIOS.filter((s) => s.id !== currentId)
    if (!pool.length) return null
    // Lean towards the weakest category, without making it predictable.
    const weighted = pool.flatMap((s) => (s.categoryId === stats.weakest ? [s, s] : [s]))
    return weighted[Math.floor(Math.random() * weighted.length)].id
  }
  // practice: walk through the category in order
  if (!categoryId) return null
  const list = scenariosIn(categoryId)
  const i = list.findIndex((s) => s.id === currentId)
  return list[i + 1]?.id ?? null
}

export const scenarioHref = (id: string, mode: Mode) => `/scenario/${id}?mode=${mode}`
