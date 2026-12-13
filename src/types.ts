// Core data model. Scenarios are plain data: adding a scenario means adding an object,
// adding a category means adding an entry to CATEGORIES. No traffic rule is decided at runtime.

export type CategoryId = 'intersections' | 'lanes' | 'signals' | 'pedestrians'

export interface Category {
  id: CategoryId
  name: string
  summary: string
  /** Which real-world warning sign represents the category. */
  sign: 'intersection' | 'merge' | 'signal' | 'school'
}

/** Kinds of mistakes we track across scenarios, so weak areas can be detected. */
export type MistakeTag =
  | 'failed-to-yield'
  | 'yield-to-right'
  | 'unnecessary-hesitation'
  | 'rolling-stop'
  | 'unsafe-gap'
  | 'blind-spot'
  | 'signal-misread'
  | 'pedestrian-right-of-way'
  | 'speed-in-zone'
  | 'emergency-vehicle'

export type Verdict = 'correct' | 'unsafe' | 'illegal' | 'overcautious'

export interface Choice {
  id: string
  label: string
  verdict: Verdict
  /** Shown after the choice: why this was right or wrong, in plain language. */
  explanation: string
  /** Recorded when the choice is a mistake. */
  mistake?: MistakeTag
}

/* ---------- Scene description (rendered by src/scene) ---------- */

export type Approach = 'north' | 'south' | 'east' | 'west'
export type VehicleKind = 'sedan' | 'suv' | 'pickup' | 'bus' | 'police' | 'ambulance'

export interface SceneVehicle {
  id: string
  kind: VehicleKind
  color: string
  /** Side of the intersection the vehicle is coming from. */
  approach: Approach
  /** Distance back from the stop line, in scene units (0 = at the line). */
  distance?: number
  player?: boolean
  signal?: 'left' | 'right'
  braking?: boolean
  /** Short tag drawn next to the vehicle, e.g. "Arrived 2nd". */
  tag?: string
}

export interface SceneSpec {
  layout: 'intersection'
  control: 'all-way-stop' | 'two-way-stop' | 'signal' | 'uncontrolled'
  vehicles: SceneVehicle[]
  /** Time of day changes lighting. */
  time?: 'day' | 'dusk'
}

export interface Scenario {
  id: string
  categoryId: CategoryId
  title: string
  difficulty: 1 | 2 | 3
  /** What the driver sees, in second person. */
  situation: string
  question: string
  scene: SceneSpec
  choices: Choice[]
  rule: { name: string; text: string }
  /** What a safe driver does, step by step. Shown when the user gets it wrong. */
  correctApproach: string
}

export type Mode = 'practice' | 'challenge' | 'review'
