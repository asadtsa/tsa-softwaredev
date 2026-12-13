import { SCENARIOS, scenariosIn } from '../data/scenarios'
import type { CategoryId, Mode } from '../types'
import type { Stats } from './progress'

export const CHALLENGE_LENGTH = 10

/* ---------- Challenge runs: a fixed, shuffled set of scenarios with a score at the end ---------- */

export interface ChallengeRun {
  ids: string[]
  /** scenario id -> whether the first answer was correct */
  results: Record<string, boolean>
}

const RUN_KEY = 'dps.challenge.v1'
let run: ChallengeRun | null = loadRun()

function loadRun(): ChallengeRun | null {
  try {
    const raw = sessionStorage.getItem(RUN_KEY)
    return raw ? (JSON.parse(raw) as ChallengeRun) : null
  } catch {
    return null
  }
}
function saveRun() {
  try {
    sessionStorage.setItem(RUN_KEY, JSON.stringify(run))
  } catch {
    /* storage unavailable: the run lasts until the page is reloaded */
  }
}

/** Starts a new run that mixes every category and leans toward the weakest one. Returns the first scenario id. */
export function startChallenge(stats: Stats): string {
  const shuffled = [...SCENARIOS].sort(() => Math.random() - 0.5)
  const weak = shuffled.filter((s) => s.categoryId === stats.weakest).slice(0, 4)
  const rest = shuffled.filter((s) => !weak.includes(s))
  const picked = [...weak, ...rest].slice(0, CHALLENGE_LENGTH).sort(() => Math.random() - 0.5)
  run = { ids: picked.map((s) => s.id), results: {} }
  saveRun()
  return run.ids[0]
}

export function currentChallenge() {
  return run
}

/** Records only the first answer to each scenario in the run, so retries don't change the score. */
export function recordChallengeResult(id: string, correct: boolean) {
  if (!run || !run.ids.includes(id) || id in run.results) return
  run = { ...run, results: { ...run.results, [id]: correct } }
  saveRun()
}

/** 1-based position of a scenario in the current run. */
export function challengePosition(id: string) {
  return run ? run.ids.indexOf(id) + 1 : 0
}

/* ---------- Next scenario for each mode ---------- */

/** Picks the scenario that should follow `currentId` in the given mode, or null when the run is over. */
export function nextScenarioId(mode: Mode, currentId: string | null, stats: Stats, categoryId?: CategoryId): string | null {
  if (mode === 'review') {
    return stats.toReview.find((id) => id !== currentId) ?? null
  }
  if (mode === 'challenge') {
    if (!run) return null
    const i = currentId ? run.ids.indexOf(currentId) : -1
    return run.ids[i + 1] ?? null
  }
  // practice: walk through the category in order
  if (!categoryId) return null
  const list = scenariosIn(categoryId)
  const i = list.findIndex((s) => s.id === currentId)
  return list[i + 1]?.id ?? null
}

export const scenarioHref = (id: string, mode: Mode) => `/scenario/${id}?mode=${mode}`
