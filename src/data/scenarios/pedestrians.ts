import type { Light, Scenario } from '../../types'

// Intersection pedestrians move across a crosswalk (0..1). Road pedestrians move across
// the road in lane widths (`id` track) and along it (`id.s` track).

const RED = '#C8102E'
const L = (ball: Light['ball']): Light => ({ ball })

export const PEDESTRIANS: Scenario[] = [
  {
    id: 'ped-right-turn-crosswalk',
    categoryId: 'pedestrians',
    title: 'Turning right across a crosswalk',
    difficulty: 1,
    situation:
      'Your light is green and you are turning right. A person has a walk signal and is crossing the street you are turning onto.',
    question: 'What do you do?',
    scene: {
      layout: 'intersection',
      control: 'signal',
      pauseForDecision: true,
      signals: { north: L('green'), south: L('green'), east: L('red'), west: L('red') },
      vehicles: [{ id: 'you', kind: 'sedan', color: RED, approach: 'south', movement: 'right', player: true, distance: 320 }],
      pedestrians: [{ id: 'walker', leg: 'east', at: 0.04, shirt: '#2E7D6B' }],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 3, to: -20, ease: 'out' },
          { id: 'walker', start: 0, dur: 3, to: 0.38, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'turn-now',
        label: 'Turn now and pass behind them.',
        verdict: 'illegal',
        mistake: 'pedestrian-right-of-way',
        explanation:
          'A person in the crosswalk has the right-of-way, even when your light is green. They were still in the lane you were turning into, so you cut it far too close.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.8, to: 230 },
            { id: 'walker', start: 0, dur: 1.2, to: 0.54, ease: 'linear' },
          ],
          events: [{ at: 1.3, kind: 'conflict', label: 'Pedestrian in the crosswalk', near: 'walker' }],
        },
      },
      {
        id: 'wait',
        label: 'Stop and wait until they have finished crossing, then turn.',
        verdict: 'correct',
        explanation:
          'Right. Turning drivers must yield to pedestrians crossing the street they are turning onto. Waiting until the person is safely across costs you a few seconds.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 0.8, to: 0, ease: 'out' },
            { id: 'walker', start: 0, dur: 4.4, to: 1, ease: 'linear' },
            { id: 'you', start: 3.6, dur: 3.2, to: 380 },
          ],
          events: [{ at: 3.5, kind: 'clear', label: 'Crosswalk clear', near: 'you' }],
        },
      },
      {
        id: 'honk',
        label: 'Honk and inch forward so they hurry up.',
        verdict: 'unsafe',
        mistake: 'pedestrian-right-of-way',
        explanation:
          'Pressuring a pedestrian can startle them into stopping or stepping the wrong way. They have the right-of-way, so give them the time and space to cross.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.4, to: 60 },
            { id: 'walker', start: 0, dur: 0.6, to: 0.42, ease: 'linear' },
          ],
          events: [
            { at: 0.3, kind: 'horn', label: 'Horn', near: 'you' },
            { at: 1.2, kind: 'conflict', label: 'Startled pedestrian', near: 'walker' },
          ],
        },
      },
    ],
    rule: {
      name: 'Yield to pedestrians when turning',
      text: 'When turning, yield to pedestrians who are crossing the street you are turning onto, even if your light is green. Wait until they are safely out of your path.',
    },
    correctApproach:
      'Before every turn, look at the crosswalk you will drive through. If someone is in it, stop before the crosswalk and wait. Turn only once they are safely across.',
  },

  {
    id: 'ped-stopped-car-crosswalk',
    categoryId: 'pedestrians',
    title: 'The car beside you stops',
    difficulty: 2,
    situation:
      'You are approaching a marked crosswalk in the right lane. The car in the left lane is slowing to a stop before the crosswalk. You cannot see why.',
    question: 'What do you do?',
    scene: {
      layout: 'road',
      kind: 'city',
      lanes: 2,
      oncomingLanes: 2,
      crosswalks: [700],
      pauseForDecision: true,
      signs: [
        { s: 540, kind: 'crosswalk' },
        { s: 540, kind: 'crosswalk', side: 'left' },
      ],
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, lane: 1, s: 0, player: true },
        { id: 'stopped', kind: 'suv', color: '#5B6770', lane: 0, s: 220 },
      ],
      pedestrians: [{ id: 'walker', s: 700, x: -2.3, shirt: '#7B4FA0' }],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2.6, to: 480, ease: 'linear' },
          { id: 'stopped', start: 0, dur: 2.6, to: 636, ease: 'out' },
          { id: 'walker', start: 0, dur: 2.6, to: -0.3, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'pass',
        label: 'Keep going. It is probably waiting to turn.',
        verdict: 'illegal',
        mistake: 'pedestrian-right-of-way',
        explanation:
          'A car stopped before a crosswalk usually means someone is crossing. The stopped SUV hid the person from you until they stepped into your lane.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.5, to: 640, ease: 'brake' },
            { id: 'walker', start: 0, dur: 1.2, to: 0.95, ease: 'linear' },
          ],
          events: [{ at: 1.2, kind: 'conflict', label: 'Person hidden by the SUV', near: 'walker' }],
        },
      },
      {
        id: 'stop',
        label: 'Stop before the crosswalk too, and wait.',
        verdict: 'correct',
        explanation:
          'Right. Never pass a vehicle that has stopped at a crosswalk. Someone you cannot see may be crossing in front of it, and here someone was.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.8, to: 600, ease: 'out' },
            { id: 'walker', start: 0, dur: 4, to: 2.4, ease: 'linear' },
            { id: 'stopped', start: 2.8, dur: 3, to: 1100 },
            { id: 'you', start: 3.6, dur: 3, to: 1000 },
          ],
          events: [{ at: 3.5, kind: 'clear', label: 'Crosswalk clear', near: 'you' }],
        },
      },
      {
        id: 'roll-past',
        label: 'Slow down and roll past carefully.',
        verdict: 'illegal',
        mistake: 'pedestrian-right-of-way',
        explanation:
          'Slowing down is not enough. When another vehicle has stopped for a crosswalk, you must stop too. You cannot see who might be stepping out in front of it.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2.2, to: 650, ease: 'out' },
            { id: 'walker', start: 0, dur: 1.4, to: 0.95, ease: 'linear' },
          ],
          events: [{ at: 1.6, kind: 'conflict', label: 'Stop for people in the crosswalk', near: 'walker' }],
        },
      },
    ],
    rule: {
      name: 'Stopped cars at crosswalks',
      text: 'Yield to pedestrians in a crosswalk. Do not pass a vehicle that has stopped at a crosswalk to let someone cross. Stop and wait until the crosswalk is clear.',
    },
    correctApproach:
      'Treat a car stopping at a crosswalk as a warning that someone is crossing. Stop before the crosswalk, wait for the person to pass both lanes, then continue.',
  },

  {
    id: 'ped-school-bus',
    categoryId: 'pedestrians',
    title: 'A stopped school bus',
    difficulty: 1,
    situation:
      'You are on a two-lane road with no median. A school bus coming the other way has stopped with its red lights flashing and stop arm out.',
    question: 'What do you do?',
    scene: {
      layout: 'road',
      kind: 'city',
      lanes: 1,
      oncomingLanes: 1,
      pauseForDecision: true,
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, lane: 0, s: 0, player: true },
        { id: 'bus', kind: 'bus', color: '#F2B705', lane: -1, s: 700, stopArm: true },
      ],
      pedestrians: [{ id: 'kid', kind: 'child', s: 596, x: -1.2, shirt: '#D62828' }],
      intro: {
        tracks: [{ id: 'you', start: 0, dur: 2.4, to: 420, ease: 'linear' }],
      },
    },
    choices: [
      {
        id: 'keep-going',
        label: 'Keep going. The bus is on the other side of the road.',
        verdict: 'illegal',
        mistake: 'pedestrian-right-of-way',
        explanation:
          'On a road without a median, traffic in both directions must stop for a school bus with its red lights flashing. A child was crossing in front of the bus, right into your lane.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.4, to: 700, ease: 'linear' },
            { id: 'kid', start: 0, dur: 1, to: -0.15, ease: 'linear' },
          ],
          events: [{ at: 0.8, kind: 'conflict', label: 'Child crossing', near: 'kid' }],
        },
      },
      {
        id: 'stop',
        label: 'Stop before you reach the bus and wait.',
        verdict: 'correct',
        explanation:
          'Right. Stop before reaching the bus and stay stopped until the red lights stop flashing, the stop arm folds in, or the bus starts moving. Children may cross in front of it.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.4, to: 480, ease: 'out' },
            { id: 'kid', start: 0, dur: 3.6, to: 1.45, ease: 'linear' },
          ],
          events: [{ at: 3.8, kind: 'clear', label: 'Wait for the lights to stop', near: 'you' }],
        },
      },
      {
        id: 'slow-pass',
        label: 'Slow down and pass the bus carefully.',
        verdict: 'illegal',
        mistake: 'pedestrian-right-of-way',
        explanation:
          'On a road like this, passing a school bus with its red lights flashing is illegal, however slowly you go. Children getting off the bus often cross the road without looking.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2.2, to: 640, ease: 'out' },
            { id: 'kid', start: 0, dur: 1.3, to: 0.05, ease: 'linear' },
          ],
          events: [{ at: 1.4, kind: 'conflict', label: 'Child crossing', near: 'kid' }],
        },
      },
    ],
    rule: {
      name: 'School buses',
      text: 'When a school bus has its red lights flashing or stop arm out, stop before reaching it. On a road without a median, traffic in both directions must stop. Stay stopped until the lights stop, the arm folds in, or the bus moves. Rules for divided highways vary by state.',
    },
    correctApproach:
      'When the bus\'s yellow lights start flashing, slow down and get ready to stop. When the red lights come on, stop well back from the bus and watch for children until it moves on.',
  },

  {
    id: 'ped-school-zone',
    categoryId: 'pedestrians',
    title: 'Entering a school zone',
    difficulty: 1,
    situation:
      'You are driving at 35 mph, the normal limit on this road. Ahead, a school zone sign\'s yellow lights are flashing: the limit is 20 mph while they flash. Children are walking on the sidewalk.',
    question: 'What do you do?',
    scene: {
      layout: 'road',
      kind: 'city',
      lanes: 1,
      oncomingLanes: 1,
      pauseForDecision: true,
      speedometer: { limit: 35, zone: { start: 960, limit: 20 } },
      signs: [{ s: 1000, kind: 'school-zone', text: '20' }],
      vehicles: [{ id: 'you', kind: 'sedan', color: RED, lane: 0, s: 0, player: true }],
      pedestrians: [
        { id: 'kid1', kind: 'child', s: 1180, x: 1.3, shirt: '#2B5FA8' },
        { id: 'kid2', kind: 'child', s: 1260, x: 1.55, shirt: '#E07A1F' },
        { id: 'kid3', kind: 'child', s: 1420, x: 1.35, shirt: '#3E7C5A' },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2.57, to: 720, ease: 'linear' },
          { id: 'kid1.s', start: 0, dur: 2.57, to: 1210, ease: 'linear' },
          { id: 'kid2.s', start: 0, dur: 2.57, to: 1290, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'slow-before',
        label: 'Slow down to 20 mph before you reach the sign.',
        verdict: 'correct',
        explanation:
          'Right. The school zone limit starts at the sign. Slowing down before you reach it means you are already at 20 mph when the children are beside you.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 0.72, to: 900, ease: 'linear' },
            { id: 'you', start: 0.72, dur: 0.3, to: 960, ease: 'linear' },
            { id: 'you', start: 1.02, dur: 4.58, to: 1693, ease: 'linear' },
            { id: 'kid1.s', start: 0, dur: 5.6, to: 1350, ease: 'linear' },
            { id: 'kid2.s', start: 0, dur: 5.6, to: 1430, ease: 'linear' },
          ],
          events: [{ at: 1.1, kind: 'clear', label: '20 mph in the zone', near: 'you' }],
        },
      },
      {
        id: 'keep-35',
        label: 'Keep going at 35. The children are on the sidewalk.',
        verdict: 'illegal',
        mistake: 'speed-in-zone',
        explanation:
          'The reduced limit applies whenever the lights are flashing, whether or not children are in the street. At 35 mph you need far more distance to stop if a child steps off the curb.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 3.6, to: 1730, ease: 'linear' },
            { id: 'kid1.s', start: 0, dur: 3.6, to: 1300, ease: 'linear' },
            { id: 'kid2.s', start: 0, dur: 3.6, to: 1380, ease: 'linear' },
          ],
          events: [{ at: 1.2, kind: 'horn', label: '35 mph in a 20 mph zone', near: 'you' }],
        },
      },
      {
        id: 'slow-after',
        label: 'Start slowing down once you pass the sign.',
        verdict: 'illegal',
        mistake: 'speed-in-zone',
        explanation:
          'The 20 mph limit starts at the sign, not after it. Waiting until you pass it means you enter the zone, and reach the children, still going too fast.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.18, to: 1050, ease: 'linear' },
            { id: 'you', start: 1.18, dur: 1, to: 1250, ease: 'linear' },
            { id: 'you', start: 2.18, dur: 3.42, to: 1797, ease: 'linear' },
            { id: 'kid1.s', start: 0, dur: 5.6, to: 1350, ease: 'linear' },
            { id: 'kid2.s', start: 0, dur: 5.6, to: 1430, ease: 'linear' },
          ],
          events: [{ at: 1.1, kind: 'horn', label: 'Too fast inside the zone', near: 'you' }],
        },
      },
    ],
    rule: {
      name: 'School zones',
      text: 'When a school zone sign\'s lights are flashing, or during the hours posted on the sign, obey the lower speed limit starting at the sign and continuing until the end of the zone. Watch for children near the road.',
    },
    correctApproach:
      'When you see a school zone sign ahead, check whether its lights are flashing. If they are, ease off early so you are at the posted speed before the sign, and keep scanning the sidewalks.',
  },

  {
    id: 'ped-left-turn-crosswalk',
    categoryId: 'pedestrians',
    title: 'Left turn, and someone is crossing',
    difficulty: 2,
    situation:
      'Your light is green and you are waiting to turn left. The oncoming car has just passed, so the road is clear. A person is walking across the street you are turning onto.',
    question: 'The oncoming lane is clear. What do you do?',
    scene: {
      layout: 'intersection',
      control: 'signal',
      pauseForDecision: true,
      signals: { north: L('green'), south: L('green'), east: L('red'), west: L('red') },
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', movement: 'left', player: true, distance: 300 },
        { id: 'oncoming', kind: 'suv', color: '#E9E9E4', approach: 'north', distance: 420 },
      ],
      pedestrians: [{ id: 'walker', leg: 'west', at: 0, shirt: '#C1121F' }],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2.6, to: 0, ease: 'out' },
          { id: 'oncoming', start: 0, dur: 3.4, to: 900, ease: 'linear' },
          { id: 'walker', start: 0, dur: 3.4, to: 0.22, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'turn-now',
        label: 'Turn now while the oncoming lane is clear.',
        verdict: 'illegal',
        mistake: 'pedestrian-right-of-way',
        explanation:
          'You were watching oncoming traffic and missed the person in the crosswalk ahead of your turn. They have the right-of-way, and your path crossed theirs.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2, to: 260, ease: 'inout' },
            { id: 'walker', start: 0, dur: 2, to: 0.45, ease: 'linear' },
          ],
          events: [{ at: 1.7, kind: 'conflict', label: 'Pedestrian in the crosswalk', near: 'walker' }],
        },
      },
      {
        id: 'wait-walker',
        label: 'Wait for the person to get past your path, then turn.',
        verdict: 'correct',
        explanation:
          'Right. A clear oncoming lane is only half the check. Before you turn, look at the crosswalk you are turning through and let anyone in it get past your path.',
        outcome: {
          tracks: [
            { id: 'walker', start: 0, dur: 5, to: 1, ease: 'linear' },
            { id: 'you', start: 2.8, dur: 3.8, to: 420 },
          ],
          events: [{ at: 2.7, kind: 'clear', label: 'Path clear', near: 'you' }],
        },
      },
      {
        id: 'honk-go',
        label: 'Honk so they know you are turning, then go.',
        verdict: 'unsafe',
        mistake: 'pedestrian-right-of-way',
        explanation:
          'A horn does not give you the right-of-way. The person in the crosswalk still has it. Wait for them to pass instead of pushing them to hurry.',
        outcome: {
          tracks: [
            { id: 'you', start: 0.4, dur: 2, to: 240, ease: 'inout' },
            { id: 'walker', start: 0, dur: 0.6, to: 0.26, ease: 'linear' },
          ],
          events: [
            { at: 0.2, kind: 'horn', label: 'Horn', near: 'you' },
            { at: 1.9, kind: 'conflict', label: 'Startled pedestrian', near: 'walker' },
          ],
        },
      },
    ],
    rule: {
      name: 'Look where you are turning',
      text: 'When turning left, yield to oncoming traffic and to pedestrians in the crosswalk you will cross. Check the crosswalk before you start the turn, not halfway through it.',
    },
    correctApproach:
      'While you wait for a gap in oncoming traffic, also watch the crosswalk on the street you are turning onto. Only start the turn when both the lane and the crosswalk are clear.',
  },

  {
    id: 'ped-ball-in-street',
    categoryId: 'pedestrians',
    title: 'A ball rolls into the street',
    difficulty: 2,
    situation:
      'You are driving down a residential street lined with parked cars. A ball suddenly rolls out from between two of them, ahead on your right.',
    question: 'What do you do?',
    scene: {
      layout: 'road',
      kind: 'city',
      lanes: 2,
      oncomingLanes: 1,
      parking: true,
      pauseForDecision: true,
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, lane: 0, s: 0, player: true },
        { id: 'p1', kind: 'suv', color: '#6B6F76', lane: 1, s: 590 },
        { id: 'p2', kind: 'sedan', color: '#2B5FA8', lane: 1, s: 790 },
        { id: 'p3', kind: 'pickup', color: '#EDEDEA', lane: 1, s: 420 },
      ],
      pedestrians: [
        { id: 'ball', kind: 'ball', s: 692, x: 2.35 },
        { id: 'child', kind: 'child', s: 688, x: 2.3, shirt: '#F28C28' },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2.5, to: 420, ease: 'linear' },
          { id: 'ball', start: 1.4, dur: 1.1, to: 1.25, ease: 'out' },
        ],
      },
    },
    choices: [
      {
        id: 'steer-around',
        label: 'Steer around the ball and keep going.',
        verdict: 'unsafe',
        mistake: 'pedestrian-right-of-way',
        explanation:
          'A ball in the street is a warning that a child may be right behind it. The parked cars hid the child until they ran out after it.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.6, to: 630, ease: 'brake' },
            { id: 'ball', start: 0, dur: 1.2, to: 0.4, ease: 'linear' },
            { id: 'child', start: 0.5, dur: 1, to: 1.05, ease: 'linear' },
          ],
          events: [{ at: 1.3, kind: 'conflict', label: 'A child ran after the ball', near: 'child' }],
        },
      },
      {
        id: 'brake',
        label: 'Slow down and be ready to stop: a child may follow it.',
        verdict: 'correct',
        explanation:
          'Right. You expected a child to follow the ball, so you were already slowing when one ran out. Anticipating hazards is what gives you time to stop.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2.2, to: 560, ease: 'out' },
            { id: 'ball', start: 0, dur: 2.6, to: -1.4, ease: 'linear' },
            { id: 'child', start: 0.6, dur: 3.2, to: -1.6, ease: 'linear' },
          ],
          events: [{ at: 1.6, kind: 'clear', label: 'Stopped in time', near: 'you' }],
        },
      },
      {
        id: 'honk',
        label: 'Honk to warn anyone nearby and keep your speed.',
        verdict: 'unsafe',
        mistake: 'pedestrian-right-of-way',
        explanation:
          'A child chasing a ball is not listening for horns. Keeping your speed left you no room to stop when they ran into the street.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.6, to: 630, ease: 'brake' },
            { id: 'ball', start: 0, dur: 1.2, to: 0.4, ease: 'linear' },
            { id: 'child', start: 0.5, dur: 1, to: 1.05, ease: 'linear' },
          ],
          events: [
            { at: 0.2, kind: 'horn', label: 'Horn', near: 'you' },
            { at: 1.3, kind: 'conflict', label: 'A child ran after the ball', near: 'child' },
          ],
        },
      },
    ],
    rule: {
      name: 'Expect the unexpected',
      text: 'A ball, toy or pet rolling into the street is a warning that a child may follow. Slow down and be ready to stop, especially where parked cars block your view of the sidewalk.',
    },
    correctApproach:
      'On streets with parked cars, drive slower and watch the gaps between them. The moment a ball appears, cover the brake and slow down before you know whether a child is coming.',
  },
]
