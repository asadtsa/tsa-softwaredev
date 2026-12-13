import type { CategoryId, Scenario } from '../../types'
import { INTERSECTIONS } from './intersections'
import { SIGNALS } from './signals'
import { LANES } from './lanes'

// One file per category. To add a category's scenarios, import its list here.
export const SCENARIOS: Scenario[] = [...INTERSECTIONS, ...LANES, ...SIGNALS]

export const scenarioById = (id: string) => SCENARIOS.find((s) => s.id === id)
export const scenariosIn = (categoryId: CategoryId) => SCENARIOS.filter((s) => s.categoryId === categoryId)
