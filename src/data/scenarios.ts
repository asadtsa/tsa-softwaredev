import type { CategoryId, Scenario } from '../types'

// Stage 1 ships one fully written scenario to prove the flow end to end.
// Stage 2 adds 5–8 per category; each lives in this list (or a file per category).
export const SCENARIOS: Scenario[] = [
  {
    id: 'int-4way-simultaneous',
    categoryId: 'intersections',
    title: 'Two cars, one four-way stop',
    difficulty: 1,
    situation:
      'You come to a complete stop at a four-way stop. A white pickup stops on the road to your right at the same moment you do. A blue sedan on your left pulls up a second later.',
    question: 'Who should go first?',
    scene: {
      layout: 'intersection',
      control: 'all-way-stop',
      vehicles: [
        { id: 'you', kind: 'sedan', color: '#C8102E', approach: 'south', player: true, braking: true },
        { id: 'pickup', kind: 'pickup', color: '#EDEDEA', approach: 'east', braking: true },
        { id: 'sedan', kind: 'sedan', color: '#2B5FA8', approach: 'west', distance: 18, braking: true },
      ],
    },
    choices: [
      {
        id: 'go-now',
        label: 'Go now. You stopped first.',
        verdict: 'illegal',
        mistake: 'yield-to-right',
        explanation:
          'You and the pickup stopped at the same moment, so neither of you was first. When two drivers arrive together, the driver on the left yields. The pickup is on your right, so it has the right-of-way.',
      },
      {
        id: 'pickup-first',
        label: 'Let the pickup on your right go, then go.',
        verdict: 'correct',
        explanation:
          'Right. You and the pickup arrived together, and the vehicle on the right goes first. The sedan on your left arrived after you, so you go next, before it.',
      },
      {
        id: 'sedan-first',
        label: 'Let the sedan on your left go first.',
        verdict: 'overcautious',
        mistake: 'unnecessary-hesitation',
        explanation:
          'The sedan arrived after you, so it should wait for you. Giving up your turn can confuse other drivers and cause two cars to enter at once.',
      },
      {
        id: 'wave-all',
        label: 'Wave both cars through before you go.',
        verdict: 'overcautious',
        mistake: 'unnecessary-hesitation',
        explanation:
          'Waving drivers through feels polite, but it breaks the order everyone expects. Take your turn when it comes so traffic stays predictable.',
      },
    ],
    rule: {
      name: 'Four-way stop order',
      text: 'The first vehicle to come to a complete stop goes first. If two vehicles stop at the same time, the driver on the left yields to the driver on the right.',
    },
    correctApproach:
      'Come to a full stop and note who stopped before you. The pickup stopped with you and is on your right, so it goes. Once it has cleared the intersection, check left and right again, then go before the sedan.',
  },
]

export const scenarioById = (id: string) => SCENARIOS.find((s) => s.id === id)
export const scenariosIn = (categoryId: CategoryId) => SCENARIOS.filter((s) => s.categoryId === categoryId)
