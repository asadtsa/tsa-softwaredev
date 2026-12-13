import type { Scenario } from '../../types'

// Timing is in seconds. Vehicle positions are distances along each vehicle's path:
// 0 = stopped with its front at the stop line, negative = further back, positive = through the intersection.
// Outcome timelines start from where the intro left everyone.

const RED = '#C8102E'

export const INTERSECTIONS: Scenario[] = [
  {
    id: 'int-4way-simultaneous',
    categoryId: 'intersections',
    title: 'Two cars stop at the same moment',
    difficulty: 1,
    situation:
      'You come to a complete stop at a four-way stop. A white pickup stops on the road to your right at the same moment you do. A blue sedan on your left pulls up a second later.',
    question: 'What do you do?',
    scene: {
      layout: 'intersection',
      control: 'all-way-stop',
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', player: true, distance: 300 },
        { id: 'pickup', kind: 'pickup', color: '#EDEDEA', approach: 'east', distance: 300 },
        { id: 'sedan', kind: 'sedan', color: '#2B5FA8', approach: 'west', distance: 340 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2.6, to: 0, ease: 'out' },
          { id: 'pickup', start: 0, dur: 2.6, to: 0, ease: 'out' },
          { id: 'sedan', start: 1, dur: 2.6, to: 0, ease: 'out' },
        ],
      },
    },
    choices: [
      {
        id: 'go-now',
        label: 'Go now. You stopped first.',
        verdict: 'illegal',
        mistake: 'yield-to-right',
        vehicleId: 'you',
        explanation:
          'You and the pickup stopped at the same moment, so neither of you was first. When two drivers arrive together, the driver on the left yields. The pickup is on your right, so it had the right-of-way, and you both entered at once.',
        outcome: {
          tracks: [
            { id: 'you', start: 0.2, dur: 1.4, to: 150, ease: 'inout' },
            { id: 'pickup', start: 0.1, dur: 1.3, to: 110, ease: 'inout' },
          ],
          events: [{ at: 1.4, kind: 'conflict', label: 'Near collision', near: 'you' }],
        },
      },
      {
        id: 'pickup-first',
        label: 'Let the pickup on your right go, then go.',
        verdict: 'correct',
        vehicleId: 'pickup',
        explanation:
          'Right. You and the pickup arrived together, and the vehicle on the right goes first. The sedan on your left arrived after you, so you go next, before it.',
        outcome: {
          tracks: [
            { id: 'pickup', start: 0.3, dur: 3.6, to: 760 },
            { id: 'you', start: 2.6, dur: 3.4, to: 440 },
            { id: 'sedan', start: 4.4, dur: 3.6, to: 700 },
          ],
          events: [{ at: 2.5, kind: 'clear', label: 'Your turn', near: 'you' }],
        },
      },
      {
        id: 'sedan-first',
        label: 'Let the sedan on your left go first.',
        verdict: 'overcautious',
        mistake: 'unnecessary-hesitation',
        vehicleId: 'sedan',
        explanation:
          'The sedan arrived after you, so it should wait for you. Giving up your turn breaks the order other drivers expect, which is how two cars end up entering at once.',
        outcome: {
          tracks: [
            { id: 'pickup', start: 0.3, dur: 3.6, to: 760 },
            { id: 'sedan', start: 1.2, dur: 3.6, to: 700 },
            { id: 'you', start: 4, dur: 3.4, to: 440 },
          ],
          events: [{ at: 0.6, kind: 'horn', label: 'The sedan expected you to go', near: 'sedan' }],
        },
      },
    ],
    rule: {
      name: 'Four-way stop order',
      text: 'The first vehicle to come to a complete stop goes first. If two vehicles stop at the same time, the driver on the left yields to the driver on the right.',
    },
    correctApproach:
      'Come to a full stop and note who stopped before you. The pickup stopped with you and is on your right, so it goes. Once it has cleared the intersection, check left and right again, then go before the sedan.',
  },

  {
    id: 'int-4way-arrival-order',
    categoryId: 'intersections',
    title: 'Who got there first?',
    difficulty: 1,
    situation:
      'Watch the cars arrive at this four-way stop. The green car across from you is signalling a left turn. A gray SUV pulls up on your left after you.',
    question: 'Tap the car that should go first, or choose below.',
    scene: {
      layout: 'intersection',
      control: 'all-way-stop',
      vehicles: [
        { id: 'green', kind: 'sedan', color: '#3E7C5A', approach: 'north', movement: 'left', distance: 300 },
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', player: true, distance: 340 },
        { id: 'suv', kind: 'suv', color: '#8A9099', approach: 'west', distance: 360 },
      ],
      intro: {
        tracks: [
          { id: 'green', start: 0, dur: 2.4, to: 0, ease: 'out' },
          { id: 'you', start: 1, dur: 2.6, to: 0, ease: 'out' },
          { id: 'suv', start: 2.1, dur: 2.6, to: 0, ease: 'out' },
        ],
      },
    },
    choices: [
      {
        id: 'you-first',
        label: 'Go now. Your path is straight ahead.',
        verdict: 'illegal',
        mistake: 'failed-to-yield',
        vehicleId: 'you',
        explanation:
          'The green car stopped before you did, so it goes first, even though it is turning across your path. Going straight does not give you priority at a stop sign. Arrival order does.',
        outcome: {
          tracks: [
            { id: 'you', start: 0.2, dur: 1.3, to: 120, ease: 'inout' },
            { id: 'green', start: 0.1, dur: 1.4, to: 150, ease: 'inout' },
          ],
          events: [{ at: 1.4, kind: 'conflict', label: 'Near collision', near: 'you' }],
        },
      },
      {
        id: 'green-first',
        label: 'Let the green car turn, then go.',
        verdict: 'correct',
        vehicleId: 'green',
        explanation:
          'Right. The green car stopped first, so it takes its turn first. You stopped second, so you go once it has turned. The SUV stopped last and waits for both of you.',
        outcome: {
          tracks: [
            { id: 'green', start: 0.2, dur: 3.6, to: 900 },
            { id: 'you', start: 2.8, dur: 3.4, to: 440 },
            { id: 'suv', start: 4.8, dur: 3.6, to: 640 },
          ],
          events: [{ at: 2.7, kind: 'clear', label: 'Your turn', near: 'you' }],
        },
      },
      {
        id: 'suv-first',
        label: 'Wave the SUV on your left through first.',
        verdict: 'overcautious',
        mistake: 'unnecessary-hesitation',
        vehicleId: 'suv',
        explanation:
          'The SUV arrived last. Waving it through while the green car is already taking its turn puts two cars in the intersection at once. Follow the arrival order instead of inventing a new one.',
        outcome: {
          tracks: [
            { id: 'green', start: 0.2, dur: 1.5, to: 150, ease: 'inout' },
            { id: 'suv', start: 0.3, dur: 1.4, to: 120, ease: 'inout' },
          ],
          events: [{ at: 1.5, kind: 'conflict', label: 'Two cars entered at once', near: 'suv' }],
        },
      },
    ],
    rule: {
      name: 'First to stop, first to go',
      text: 'At a four-way stop, vehicles go in the order they came to a complete stop, whichever way each one is turning.',
    },
    correctApproach:
      'As you roll up, notice which cars are already stopped. The green car was waiting before you arrived, so let it turn. Then go before the SUV, which arrived after you.',
  },

  {
    id: 'int-left-vs-straight',
    categoryId: 'intersections',
    title: 'Turning left across an oncoming car',
    difficulty: 2,
    situation:
      'You want to turn left at a four-way stop and your signal is on. A white SUV directly across from you stops at the same time you do. It has no turn signal on, so it is going straight.',
    question: 'What do you do?',
    scene: {
      layout: 'intersection',
      control: 'all-way-stop',
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', movement: 'left', player: true, distance: 320 },
        { id: 'suv', kind: 'suv', color: '#E9E9E4', approach: 'north', distance: 320 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2.6, to: 0, ease: 'out' },
          { id: 'suv', start: 0, dur: 2.6, to: 0, ease: 'out' },
        ],
      },
    },
    choices: [
      {
        id: 'turn-now',
        label: 'Turn left now, before the SUV starts moving.',
        verdict: 'illegal',
        mistake: 'failed-to-yield',
        explanation:
          'When two drivers facing each other arrive together, the one turning left yields. Your turn crosses the SUV\'s path, and it has the right-of-way.',
        outcome: {
          tracks: [
            { id: 'you', start: 0.2, dur: 1.5, to: 170, ease: 'inout' },
            { id: 'suv', start: 0.1, dur: 1.3, to: 130, ease: 'inout' },
          ],
          events: [{ at: 1.4, kind: 'conflict', label: 'Near collision', near: 'you' }],
        },
      },
      {
        id: 'suv-first',
        label: 'Let the SUV go straight, then turn.',
        verdict: 'correct',
        explanation:
          'Right. You arrived together, and a left turn yields to oncoming traffic going straight. Once the SUV is through, your path is clear.',
        outcome: {
          tracks: [
            { id: 'suv', start: 0.2, dur: 3.6, to: 760 },
            { id: 'you', start: 2.2, dur: 3.8, to: 420 },
          ],
          events: [{ at: 2.1, kind: 'clear', label: 'Your turn', near: 'you' }],
        },
      },
      {
        id: 'wait-for-wave',
        label: 'Wait until the other driver waves you through.',
        verdict: 'overcautious',
        mistake: 'unnecessary-hesitation',
        explanation:
          'The SUV has the right-of-way, so it should go first. Waiting for a wave leaves both drivers unsure who will move. Know the rule and let the SUV take its turn.',
        outcome: {
          tracks: [
            { id: 'suv', start: 1.8, dur: 3.6, to: 760 },
            { id: 'you', start: 3.8, dur: 3.8, to: 420 },
          ],
          events: [{ at: 0.4, kind: 'horn', label: 'Both drivers hesitate', near: 'suv' }],
        },
      },
    ],
    rule: {
      name: 'Left turns yield to oncoming traffic',
      text: 'When two vehicles facing each other arrive at the same time, the driver turning left yields to the driver going straight or turning right.',
    },
    correctApproach:
      'Keep your left signal on and your wheels pointed straight while you wait. Let the SUV pass, check that the crosswalk on your left is clear, then make your turn.',
  },

  {
    id: 'int-two-way-gap',
    categoryId: 'intersections',
    title: 'Crossing at a two-way stop',
    difficulty: 2,
    situation:
      'You stop at a stop sign. The cross street has no stop sign, so its traffic does not stop. A car is coming from your left at a steady speed.',
    question: 'Traffic is paused. What do you do?',
    scene: {
      layout: 'intersection',
      control: 'two-way-stop',
      stopsOn: ['north', 'south'],
      view: 'wide',
      pauseForDecision: true,
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', player: true, distance: 300 },
        { id: 'cross', kind: 'sedan', color: '#D9771E', approach: 'west', distance: 760 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2.6, to: 0, ease: 'out' },
          { id: 'cross', start: 0, dur: 3.4, to: -230, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'go-now',
        label: 'Go now. You made a complete stop.',
        verdict: 'unsafe',
        mistake: 'failed-to-yield',
        explanation:
          'Stopping only gives you the chance to look. Cross traffic here never has to stop, and the car from your left was too close to give you time to get across.',
        outcome: {
          tracks: [
            { id: 'you', start: 0.3, dur: 1.4, to: 150, ease: 'inout' },
            { id: 'cross', start: 0, dur: 1.5, to: 60, ease: 'linear' },
            { id: 'cross', start: 1.5, dur: 0.5, to: 110, ease: 'brake' },
          ],
          events: [
            { at: 1.2, kind: 'horn', label: 'Hard braking', near: 'cross' },
            { at: 1.6, kind: 'conflict', label: 'Near collision', near: 'you' },
          ],
        },
      },
      {
        id: 'wait-gap',
        label: 'Wait for the car to pass, then cross.',
        verdict: 'correct',
        explanation:
          'Right. Cross traffic has the right-of-way at a two-way stop. Once the car passes and the road is clear both ways, you have the time you need to cross.',
        outcome: {
          tracks: [
            { id: 'cross', start: 0, dur: 7.2, to: 900, ease: 'linear' },
            { id: 'you', start: 3.2, dur: 3.8, to: 800 },
          ],
          events: [{ at: 3, kind: 'clear', label: 'Clear both ways', near: 'you' }],
        },
      },
      {
        id: 'creep',
        label: 'Creep forward so the other driver sees you.',
        verdict: 'unsafe',
        mistake: 'failed-to-yield',
        explanation:
          'Nosing into the lane blocks the other driver, who does not have to stop. They had to brake hard to avoid you. Wait behind the stop line until there is a real gap.',
        outcome: {
          tracks: [
            { id: 'you', start: 0.2, dur: 1.8, to: 135 },
            { id: 'cross', start: 0, dur: 1.9, to: 80, ease: 'brake' },
          ],
          events: [
            { at: 1, kind: 'horn', label: 'Hard braking', near: 'cross' },
            { at: 1.8, kind: 'conflict', label: 'Lane blocked', near: 'you' },
          ],
        },
      },
    ],
    rule: {
      name: 'Two-way stops',
      text: 'Stop at the line, then yield to all cross traffic. Cross traffic does not stop, so go only when the gap is big enough to clear the intersection.',
    },
    correctApproach:
      'Stop behind the line and look left, right, then left again. Let the car from the left pass. When both directions are clear far enough that no one has to slow for you, cross.',
  },

  {
    id: 'int-uncontrolled-in-intersection',
    categoryId: 'intersections',
    title: 'No signs, and a car is already crossing',
    difficulty: 2,
    situation:
      'You are approaching an intersection with no stop signs or signals. A dark SUV from your left reached it first and is already crossing in front of you.',
    question: 'Traffic is paused. What do you do?',
    scene: {
      layout: 'intersection',
      control: 'uncontrolled',
      pauseForDecision: true,
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', player: true, distance: 360 },
        { id: 'suv', kind: 'suv', color: '#1F4E8C', approach: 'west', distance: 300 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2.8, to: -40, ease: 'out' },
          { id: 'suv', start: 0, dur: 2.8, to: 170, ease: 'inout' },
        ],
      },
    },
    choices: [
      {
        id: 'keep-going',
        label: 'Keep going. Cars on your left yield to you.',
        verdict: 'illegal',
        mistake: 'failed-to-yield',
        explanation:
          'The "yield to the right" rule is only for cars that arrive at the same time. A vehicle that is already in the intersection has the right-of-way, whichever side it came from.',
        outcome: {
          tracks: [
            { id: 'suv', start: 0, dur: 1, to: 250, ease: 'linear' },
            { id: 'suv', start: 1, dur: 0.4, to: 275, ease: 'brake' },
            { id: 'you', start: 0.1, dur: 1.2, to: 90, ease: 'brake' },
          ],
          events: [{ at: 1.1, kind: 'conflict', label: 'Near collision', near: 'you' }],
        },
      },
      {
        id: 'yield',
        label: 'Slow down and let it clear, then go.',
        verdict: 'correct',
        explanation:
          'Right. The SUV got there first and is already crossing, so it has the right-of-way. Slow down, let it clear, then check both ways and continue.',
        outcome: {
          tracks: [
            { id: 'suv', start: 0, dur: 3.4, to: 800 },
            { id: 'you', start: 1.6, dur: 3.8, to: 440 },
          ],
          events: [{ at: 1.5, kind: 'clear', label: 'Path clear', near: 'you' }],
        },
      },
      {
        id: 'speed-up',
        label: 'Speed up to get through before it reaches your lane.',
        verdict: 'unsafe',
        mistake: 'failed-to-yield',
        explanation:
          'Racing a car that is already in the intersection is one of the most common causes of side-impact crashes. Its driver expects you to yield, not to speed up.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 0.9, to: 80, ease: 'inout' },
            { id: 'suv', start: 0, dur: 0.6, to: 200, ease: 'linear' },
            { id: 'suv', start: 0.6, dur: 0.4, to: 210, ease: 'brake' },
          ],
          events: [{ at: 0.9, kind: 'conflict', label: 'Near collision', near: 'you' }],
        },
      },
    ],
    rule: {
      name: 'Uncontrolled intersections',
      text: 'Where there is no sign or signal, slow down and be ready to stop. Yield to any vehicle already in the intersection. If two vehicles arrive at the same time, the driver on the left yields to the driver on the right.',
    },
    correctApproach:
      'Treat an intersection with no signs like a yield sign. Ease off the gas as you approach, let the SUV finish crossing, then look both ways and continue.',
  },

  {
    id: 'int-ambulance-four-way',
    categoryId: 'intersections',
    title: 'An ambulance at the four-way stop',
    difficulty: 2,
    situation:
      'It is your turn to go at a four-way stop. You hear a siren, and an ambulance with its lights on is coming from your right. It is not going to stop.',
    question: 'Traffic is paused. What do you do?',
    scene: {
      layout: 'intersection',
      control: 'all-way-stop',
      view: 'wide',
      pauseForDecision: true,
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', player: true, distance: 300 },
        { id: 'sedan', kind: 'sedan', color: '#6B6F76', approach: 'north', distance: 0 },
        { id: 'amb', kind: 'ambulance', color: '#fff', approach: 'east', siren: true, distance: 800 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2.6, to: 0, ease: 'out' },
          { id: 'amb', start: 0.6, dur: 3, to: -250, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'go',
        label: 'Go now. It is your turn and the ambulance is still far away.',
        verdict: 'unsafe',
        mistake: 'emergency-vehicle',
        explanation:
          'An emergency vehicle with lights and siren on overrides the normal order. It is closing fast, and pulling out in front of it forced it to brake when every second counts.',
        outcome: {
          tracks: [
            { id: 'you', start: 0.3, dur: 1.4, to: 150, ease: 'inout' },
            { id: 'amb', start: 0, dur: 1.7, to: 60, ease: 'linear' },
            { id: 'amb', start: 1.7, dur: 0.5, to: 110, ease: 'brake' },
          ],
          events: [{ at: 1.7, kind: 'conflict', label: 'Ambulance blocked', near: 'you' }],
        },
      },
      {
        id: 'stay',
        label: 'Stay stopped until the ambulance has passed.',
        verdict: 'correct',
        explanation:
          'Right. You are already stopped and out of its way, so the safest thing is to stay put. Once it has passed and no other emergency vehicles are following, the normal order resumes.',
        outcome: {
          tracks: [
            { id: 'amb', start: 0, dur: 6.3, to: 900, ease: 'linear' },
            { id: 'you', start: 3.6, dur: 3.8, to: 800 },
            { id: 'sedan', start: 5.4, dur: 3.6, to: 700 },
          ],
          events: [{ at: 3.4, kind: 'clear', label: 'Ambulance passed', near: 'you' }],
        },
      },
      {
        id: 'pull-in-right',
        label: 'Pull into the intersection and move right to make room.',
        verdict: 'unsafe',
        mistake: 'emergency-vehicle',
        explanation:
          'Pulling over to the right is for when you are already driving along the road. Here, moving into the intersection puts you directly in the ambulance\'s path. Stay where you are.',
        outcome: {
          tracks: [
            { id: 'you', start: 0.2, dur: 1.6, to: 130 },
            { id: 'amb', start: 0, dur: 1.8, to: 40, ease: 'brake' },
          ],
          events: [{ at: 1.6, kind: 'conflict', label: 'Ambulance has to stop', near: 'you' }],
        },
      },
    ],
    rule: {
      name: 'Yield to emergency vehicles',
      text: 'Yield to any emergency vehicle using its lights or siren. If you are stopped at an intersection, stay stopped. If you are moving, pull to the right edge of the road, clear of the intersection, and stop until it passes.',
    },
    correctApproach:
      'As soon as you hear a siren, find where it is coming from. Stay behind your stop line, let the ambulance through, watch for a second emergency vehicle behind it, then continue in turn.',
  },
]
