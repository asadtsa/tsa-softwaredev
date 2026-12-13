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
  /** Tapping this vehicle in the scene picks this choice. */
  vehicleId?: string
  /** What happens in the scene after this decision, starting where the intro ended. */
  outcome?: Playback
}

/* ---------- Scene description (rendered by src/scene) ---------- */

export type Approach = 'north' | 'south' | 'east' | 'west'
export type Movement = 'straight' | 'left' | 'right'
export type VehicleKind = 'sedan' | 'suv' | 'pickup' | 'bus' | 'police' | 'ambulance'

export interface SceneVehicle {
  id: string
  kind: VehicleKind
  color: string
  /** Side of the intersection the vehicle is coming from. */
  approach: Approach
  /** Where it will go through the intersection. Sets the turn signal unless `signal` is given. */
  movement?: Movement
  /** Starting distance back from the stop position, in scene units (0 = front at the stop line). */
  distance?: number
  player?: boolean
  signal?: 'left' | 'right' | 'none'
  /** Lights and siren on (emergency vehicles). */
  siren?: boolean
  /** Short tag drawn next to the vehicle, e.g. "Arrived 2nd". */
  tag?: string
}

export interface ScenePedestrian {
  id: string
  /** Which leg's crosswalk they use. */
  leg: Approach
  /** 0..1 across the crosswalk, measured left to right as seen by a driver on that leg. */
  at: number
  shirt?: string
}

/**
 * Moves one vehicle or pedestrian over time. Vehicles move along their path
 * (`to` = distance past the stop position); pedestrians move across their crosswalk (`to` = 0..1).
 */
export interface Track {
  id: string
  start: number
  dur: number
  to: number
  ease?: 'inout' | 'in' | 'out' | 'linear' | 'brake'
}

export interface SceneEvent {
  at: number
  kind: 'conflict' | 'horn' | 'clear'
  label: string
  /** Vehicle or pedestrian the marker is drawn at. */
  near: string
}

/** What one approach's traffic signal is showing. */
export interface Light {
  ball: 'red' | 'yellow' | 'green' | 'red-flash' | 'yellow-flash' | 'off'
  /** Left-turn arrow section, for signals that have one. */
  arrow?: 'red' | 'yellow' | 'green' | 'yellow-flash' | 'off'
}

export interface SignalChange {
  at: number
  set: Partial<Record<Approach, Light>>
}

export interface Playback {
  tracks: Track[]
  events?: SceneEvent[]
  /** Traffic-light changes over time (signal-controlled scenes only). */
  signals?: SignalChange[]
}

export interface IntersectionSpec {
  layout: 'intersection'
  control: 'all-way-stop' | 'two-way-stop' | 'signal' | 'uncontrolled'
  /** Starting lights for a signal-controlled intersection. */
  signals?: Partial<Record<Approach, Light>>
  /** For a two-way stop: which approaches have the stop signs. */
  stopsOn?: Approach[]
  vehicles: SceneVehicle[]
  pedestrians?: ScenePedestrian[]
  /** Plays when the scenario opens, so the user can watch the situation develop. */
  intro?: Playback
  /** 'wide' zooms out to show traffic that is still far away. */
  view?: 'close' | 'wide'
  /** Traffic freezes after the intro while the user decides. */
  pauseForDecision?: boolean
  time?: 'day' | 'dusk'
}

/* ---------- Multi-lane road (lane changes and merging) ---------- */

export interface RoadVehicle {
  id: string
  kind: VehicleKind
  color: string
  /** 0 = leftmost lane of your direction. The on-ramp is lane `lanes`. Fractions are mid-lane-change. */
  lane: number
  /** Position along the road, in scene units; larger is further ahead. */
  s: number
  player?: boolean
  signal?: 'left' | 'right'
  tag?: string
  /** School bus with its stop arm out and red lights flashing. */
  stopArm?: boolean
}

export interface RoadPedestrian {
  id: string
  kind?: 'adult' | 'child' | 'ball'
  /** Position along the road. Animate with an `id.s` track. */
  s: number
  /**
   * Across the road, in lane widths from the left edge of your direction:
   * 0.5 = middle of your leftmost lane, negative = oncoming side, more than `lanes` = right curb and sidewalk.
   * Animate with an `id` track.
   */
  x: number
  shirt?: string
}

export interface RoadSpec {
  layout: 'road'
  kind: 'city' | 'highway'
  /** Lanes going your way. */
  lanes: number
  /** Lanes of oncoming traffic, drawn on the left (city roads). */
  oncomingLanes?: number
  /** An on-ramp joining on the right: its lane exists from `start` to `end`, tapering over the last stretch. */
  ramp?: { start: number; end: number }
  /** The rightmost lane ends at `at`, tapering into the lane beside it. */
  laneEnds?: { at: number }
  signs?: { s: number; kind: 'lane-ends' | 'merge' | 'speed' | 'crosswalk' | 'school-zone'; text?: string; side?: 'left' | 'right' }[]
  /** Marked mid-block crosswalks across the whole road. */
  crosswalks?: number[]
  /** The rightmost lane is a parking lane. */
  parking?: boolean
  /** Show a speedometer for your car, with the limit if given. */
  speedometer?: { limit?: number; zone?: { start: number; limit: number } }
  vehicles: RoadVehicle[]
  pedestrians?: RoadPedestrian[]
  /** Shade the zones your mirrors cannot see. */
  showBlindSpots?: boolean
  intro?: Playback
  pauseForDecision?: boolean
}

export type SceneSpec = IntersectionSpec | RoadSpec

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
