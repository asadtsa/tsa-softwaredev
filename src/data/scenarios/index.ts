import type { CategoryId, Scenario } from '../../types'
import { INTERSECTIONS } from './intersections'

// One file per category. To add a category's scenarios, import its list here.
export const SCENARIOS: Scenario[] = [...INTERSECTIONS]

export const scenarioById = (id: string) => SCENARIOS.find((s) => s.id === id)
export const scenariosIn = (categoryId: CategoryId) => SCENARIOS.filter((s) => s.categoryId === categoryId)
