import type { Category, CategoryId, MistakeTag } from '../types'

export const CATEGORIES: Category[] = [
  {
    id: 'intersections',
    name: 'Intersections and right-of-way',
    summary: 'Four-way stops, uncontrolled crossings and who goes first.',
    sign: 'intersection',
  },
  {
    id: 'lanes',
    name: 'Lane changes and merging',
    summary: 'Finding a safe gap, checking blind spots and merging onto highways.',
    sign: 'merge',
  },
  {
    id: 'signals',
    name: 'Traffic signals and signs',
    summary: 'Yellow lights, flashing signals, turn arrows and regulatory signs.',
    sign: 'signal',
  },
  {
    id: 'pedestrians',
    name: 'Pedestrians and school zones',
    summary: 'Crosswalks, school buses and reduced-speed zones.',
    sign: 'school',
  },
]

export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!

export const MISTAKE_LABELS: Record<MistakeTag, string> = {
  'failed-to-yield': 'Not yielding right-of-way',
  'yield-to-right': 'Forgetting to yield to the right',
  'unnecessary-hesitation': 'Hesitating when it was your turn',
  'rolling-stop': 'Rolling through stops',
  'unsafe-gap': 'Merging into gaps that are too small',
  'blind-spot': 'Skipping the blind-spot check',
  'signal-misread': 'Misreading traffic signals',
  'pedestrian-right-of-way': 'Not yielding to pedestrians',
  'speed-in-zone': 'Speed in school and work zones',
  'emergency-vehicle': 'Responding to emergency vehicles',
}
