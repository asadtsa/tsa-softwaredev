import { useSyncExternalStore } from 'react'
import type { CategoryId, MistakeTag, Mode, Verdict } from '../types'
import { SCENARIOS } from '../data/scenarios'

export interface Attempt {
  scenarioId: string
  categoryId: CategoryId
  choiceId: string
  verdict: Verdict
  correct: boolean
  mistake?: MistakeTag
  mode: Mode
  sessionId: string
  at: number
}

const KEY = 'dps.attempts.v1'
// One session = one visit to the app. Used for "improvement across sessions".
const SESSION_ID = `s${Date.now().toString(36)}`

let attempts: Attempt[] = load()
const listeners = new Set<() => void>()

function load(): Attempt[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Attempt[]) : []
  } catch {
    return []
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(attempts))
  } catch {
    /* storage unavailable: progress lasts for this visit only */
  }
  listeners.forEach((l) => l())
}

export function recordAttempt(a: Omit<Attempt, 'sessionId' | 'at'>) {
  attempts = [...attempts, { ...a, sessionId: SESSION_ID, at: Date.now() }]
  save()
}

export function resetProgress() {
  attempts = []
  save()
}

export function useAttempts() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => attempts,
  )
}

/* ---------- Derived statistics ---------- */

export interface Stats {
  total: number
  correct: number
  accuracy: number | null
  completedScenarios: number
  byCategory: Record<CategoryId, { total: number; correct: number; accuracy: number | null }>
  mistakes: { tag: MistakeTag; count: number }[]
  sessions: { sessionId: string; total: number; accuracy: number }[]
  /** Scenarios whose most recent attempt was wrong: the Review queue. */
  toReview: string[]
  weakest: CategoryId | null
}

const pct = (c: number, t: number) => (t ? Math.round((c / t) * 100) : null)

export function computeStats(list: Attempt[]): Stats {
  const byCategory = {} as Stats['byCategory']
  for (const id of ['intersections', 'lanes', 'signals', 'pedestrians'] as CategoryId[]) {
    const inCat = list.filter((a) => a.categoryId === id)
    const c = inCat.filter((a) => a.correct).length
    byCategory[id] = { total: inCat.length, correct: c, accuracy: pct(c, inCat.length) }
  }

  const mistakeCounts = new Map<MistakeTag, number>()
  list.forEach((a) => a.mistake && mistakeCounts.set(a.mistake, (mistakeCounts.get(a.mistake) ?? 0) + 1))

  const sessionMap = new Map<string, Attempt[]>()
  list.forEach((a) => sessionMap.set(a.sessionId, [...(sessionMap.get(a.sessionId) ?? []), a]))

  const latest = new Map<string, Attempt>()
  list.forEach((a) => latest.set(a.scenarioId, a))
  const known = new Set(SCENARIOS.map((s) => s.id))

  // Weakest = lowest accuracy among categories with at least 2 attempts.
  const ranked = Object.entries(byCategory)
    .filter(([, v]) => v.total >= 2 && v.accuracy !== null && v.accuracy < 80)
    .sort((a, b) => a[1].accuracy! - b[1].accuracy!)

  const correct = list.filter((a) => a.correct).length
  return {
    total: list.length,
    correct,
    accuracy: pct(correct, list.length),
    completedScenarios: new Set(list.filter((a) => a.correct).map((a) => a.scenarioId)).size,
    byCategory,
    mistakes: [...mistakeCounts].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count),
    sessions: [...sessionMap].map(([sessionId, s]) => ({
      sessionId,
      total: s.length,
      accuracy: pct(s.filter((a) => a.correct).length, s.length)!,
    })),
    toReview: [...latest.values()].filter((a) => !a.correct && known.has(a.scenarioId)).map((a) => a.scenarioId),
    weakest: (ranked[0]?.[0] as CategoryId) ?? null,
  }
}
