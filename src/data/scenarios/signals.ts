import type { Light, Scenario } from '../../types'

// Timing in seconds; positions are distances along each vehicle's path (0 = front at the stop line).
// You always approach from the south, so "ns" is your light and "ew" is the cross street's.

const RED = '#C8102E'
const L = (ball: Light['ball'], arrow?: Light['arrow']): Light => (arrow ? { ball, arrow } : { ball })
const ns = (l: Light) => ({ north: l, south: l })
const ew = (l: Light) => ({ east: l, west: l })

export const SIGNALS: Scenario[] = [
  {
    id: 'sig-yellow-stop',
    categoryId: 'signals',
    title: 'Yellow light with room to stop',
    difficulty: 1,
    situation:
      'You are driving toward a green light at a normal city speed. It turns yellow while you are still several car lengths from the intersection. No one is following closely behind you.',
    question: 'The light just turned yellow. What do you do?',
    scene: {
      layout: 'intersection',
      control: 'signal',
      view: 'wide',
      pauseForDecision: true,
      signals: { ...ns(L('green')), ...ew(L('red')) },
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', player: true, distance: 660 },
        { id: 'cross', kind: 'suv', color: '#5B6770', approach: 'east', distance: 0 },
      ],
      intro: {
        tracks: [{ id: 'you', start: 0, dur: 3.3, to: -260, ease: 'linear' }],
        signals: [{ at: 3.3, set: ns(L('yellow')) }],
      },
    },
    choices: [
      {
        id: 'stop',
        label: 'Brake smoothly and stop at the line.',
        verdict: 'correct',
        explanation:
          'Right. Yellow means the light is about to turn red. You had plenty of room to stop without braking hard, so stopping was the safe choice.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 3, to: 0, ease: 'out' },
            { id: 'cross', start: 4, dur: 3.6, to: 700 },
          ],
          signals: [
            { at: 3, set: ns(L('red')) },
            { at: 3.8, set: ew(L('green')) },
          ],
        },
      },
      {
        id: 'same-speed',
        label: 'Keep going at the same speed.',
        verdict: 'unsafe',
        mistake: 'signal-misread',
        explanation:
          'Yellow means stop if you can do it safely. You had plenty of room, so continuing meant entering on a late yellow, just as cross traffic was getting ready to go.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 7, to: 580, ease: 'linear' },
            { id: 'cross', start: 3.4, dur: 0.9, to: 40, ease: 'inout' },
          ],
          signals: [
            { at: 2.9, set: ns(L('red')) },
            { at: 3.3, set: ew(L('green')) },
          ],
          events: [{ at: 3.5, kind: 'horn', label: 'Cross traffic starting', near: 'cross' }],
        },
      },
      {
        id: 'speed-up',
        label: 'Speed up to get through before it turns red.',
        verdict: 'unsafe',
        mistake: 'signal-misread',
        explanation:
          'Speeding up on a yellow is how drivers end up running red lights. It also gives you less time to react if someone crosses in front of you. When you can stop safely, stop.',
        outcome: {
          tracks: [{ id: 'you', start: 0, dur: 3, to: 620, ease: 'linear' }],
          signals: [
            { at: 2.9, set: ns(L('red')) },
            { at: 3.3, set: ew(L('green')) },
          ],
          events: [{ at: 0.6, kind: 'horn', label: 'Speeding up on yellow', near: 'you' }],
        },
      },
    ],
    rule: {
      name: 'Steady yellow light',
      text: 'A steady yellow light means the signal is about to turn red. Stop before the line if you can do so safely. If you are too close to stop safely, continue through carefully.',
    },
    correctApproach:
      'When a green light comes into view, expect it to change. If it turns yellow and you can stop without slamming on the brakes, ease off the gas and stop behind the line.',
  },

  {
    id: 'sig-yellow-too-close',
    categoryId: 'signals',
    title: 'Yellow light, too close to stop',
    difficulty: 2,
    situation:
      'You are about to enter the intersection when the light turns yellow. A car is following a few lengths behind you.',
    question: 'The light just turned yellow. What do you do?',
    scene: {
      layout: 'intersection',
      control: 'signal',
      view: 'wide',
      pauseForDecision: true,
      signals: { ...ns(L('green')), ...ew(L('red')) },
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', player: true, distance: 500 },
        { id: 'follow', kind: 'suv', color: '#2E4A62', approach: 'south', distance: 640 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 3.4, to: -30, ease: 'linear' },
          { id: 'follow', start: 0, dur: 3.4, to: -170, ease: 'linear' },
        ],
        signals: [{ at: 3.4, set: ns(L('yellow')) }],
      },
    },
    choices: [
      {
        id: 'continue',
        label: 'Continue through at the same speed.',
        verdict: 'correct',
        explanation:
          'Right. You were too close to stop without slamming on the brakes. Continuing carefully at the same speed clears the intersection before cross traffic gets a green.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 4.4, to: 580, ease: 'linear' },
            { id: 'follow', start: 0, dur: 2.6, to: 0, ease: 'out' },
          ],
          signals: [
            { at: 3, set: ns(L('red')) },
            { at: 4, set: ew(L('green')) },
          ],
        },
      },
      {
        id: 'slam',
        label: 'Slam on the brakes.',
        verdict: 'unsafe',
        mistake: 'signal-misread',
        explanation:
          'At this distance a hard stop leaves you over the stop line, and the driver behind you, expecting you to go, has almost no time to react. Sudden stops on a yellow cause rear-end crashes.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 0.6, to: 25, ease: 'brake' },
            { id: 'follow', start: 0, dur: 0.9, to: -62, ease: 'brake' },
          ],
          events: [{ at: 0.9, kind: 'conflict', label: 'Almost rear-ended', near: 'follow' }],
        },
      },
      {
        id: 'speed-up',
        label: 'Speed up to clear it faster.',
        verdict: 'unsafe',
        mistake: 'signal-misread',
        explanation:
          'You were already going to clear the intersection. Speeding up adds risk without saving time. Keep a steady speed and keep scanning for cross traffic.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2.6, to: 640, ease: 'linear' },
            { id: 'follow', start: 0, dur: 2.6, to: 0, ease: 'out' },
          ],
          signals: [{ at: 3, set: ns(L('red')) }],
          events: [{ at: 0.6, kind: 'horn', label: 'No need to speed up', near: 'you' }],
        },
      },
    ],
    rule: {
      name: 'The point of no return',
      text: 'If a light turns yellow when you are so close that you cannot stop safely, continue through the intersection carefully. Do not speed up, and do not slam on the brakes.',
    },
    correctApproach:
      'As you approach a green light, decide early where your point of no return is. Past it, a yellow means keep going at a steady speed. Before it, a yellow means stop.',
  },

  {
    id: 'sig-fresh-green',
    categoryId: 'signals',
    title: 'Your light turns green',
    difficulty: 2,
    situation:
      'You are first in line at a red light. Your light turns green. On your left, a car on the cross street is still coming fast toward its red light.',
    question: 'Your light is green. What do you do?',
    scene: {
      layout: 'intersection',
      control: 'signal',
      view: 'wide',
      pauseForDecision: true,
      signals: { ...ns(L('red')), ...ew(L('green')) },
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', player: true, distance: 300 },
        { id: 'behind', kind: 'pickup', color: '#9C9A94', approach: 'south', distance: 420 },
        { id: 'passing', kind: 'sedan', color: '#E9E9E4', approach: 'east', distance: 700 },
        { id: 'runner', kind: 'sedan', color: '#D9771E', approach: 'west', distance: 1600 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2.6, to: 0, ease: 'out' },
          { id: 'behind', start: 0.4, dur: 2.6, to: -112, ease: 'out' },
          { id: 'passing', start: 0, dur: 4.6, to: 900, ease: 'linear' },
          { id: 'runner', start: 0, dur: 6.4, to: -180, ease: 'linear' },
        ],
        signals: [
          { at: 3, set: ew(L('yellow')) },
          { at: 5.4, set: ew(L('red')) },
          { at: 6.4, set: ns(L('green')) },
        ],
      },
    },
    choices: [
      {
        id: 'go-now',
        label: 'Go right away. The light is green.',
        verdict: 'unsafe',
        mistake: 'failed-to-yield',
        explanation:
          'A green light gives you the right-of-way, but it does not stop other drivers from running their red. The car on your left was clearly not stopping, and you pulled out in front of it.',
        outcome: {
          tracks: [
            { id: 'you', start: 0.3, dur: 1.4, to: 150, ease: 'inout' },
            { id: 'runner', start: 0, dur: 1.1, to: 60, ease: 'linear' },
            { id: 'runner', start: 1.1, dur: 0.4, to: 95, ease: 'brake' },
          ],
          events: [{ at: 1.4, kind: 'conflict', label: 'Red-light runner', near: 'you' }],
        },
      },
      {
        id: 'look-first',
        label: 'Look left and right, let that car pass, then go.',
        verdict: 'correct',
        explanation:
          'Right. Before you enter on a fresh green, check that cross traffic has actually stopped. Waiting a second for the red-light runner to pass is what kept you safe.',
        outcome: {
          tracks: [
            { id: 'runner', start: 0, dur: 4.9, to: 900, ease: 'linear' },
            { id: 'you', start: 1.8, dur: 3.4, to: 440 },
            { id: 'behind', start: 2.6, dur: 3.4, to: 300 },
          ],
          events: [
            { at: 0.4, kind: 'horn', label: 'Running the red', near: 'runner' },
            { at: 1.7, kind: 'clear', label: 'Clear both ways', near: 'you' },
          ],
        },
      },
      {
        id: 'wait-cycle',
        label: 'Stay put until the next green to be extra safe.',
        verdict: 'overcautious',
        mistake: 'unnecessary-hesitation',
        explanation:
          'Waiting for the runner to pass was smart, but once the intersection is clear, go. Sitting through a green confuses the drivers behind you and can lead them to go around you.',
        outcome: {
          tracks: [{ id: 'runner', start: 0, dur: 4.9, to: 900, ease: 'linear' }],
          events: [{ at: 2.6, kind: 'horn', label: 'The driver behind is honking', near: 'behind' }],
        },
      },
    ],
    rule: {
      name: 'Green means go when it is clear',
      text: 'A green light means you may go, but you must still yield to vehicles and pedestrians already in the intersection. Look left, right and left again before entering.',
    },
    correctApproach:
      'When your light turns green, take one second to scan left and right before you move. If a car is clearly not slowing for its red, let it pass, then go.',
  },

  {
    id: 'sig-right-on-red',
    categoryId: 'signals',
    title: 'Turning right on red',
    difficulty: 2,
    situation:
      'You want to turn right at a red light. There is no sign that prohibits a right turn on red. A car is coming from your left on the cross street, where the light is green.',
    question: 'Your light is red. What do you do?',
    scene: {
      layout: 'intersection',
      control: 'signal',
      view: 'wide',
      pauseForDecision: true,
      signals: { ...ns(L('red')), ...ew(L('green')) },
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', movement: 'right', player: true, distance: 320 },
        { id: 'cross', kind: 'suv', color: '#3E7C5A', approach: 'west', distance: 900 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 3, to: -30, ease: 'out' },
          { id: 'cross', start: 0, dur: 3.2, to: -200, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'roll',
        label: 'Slow down and turn right without stopping.',
        verdict: 'illegal',
        mistake: 'rolling-stop',
        explanation:
          'A right turn on red is only allowed after a complete stop. Rolling through also gave you no time to judge the car coming from your left, which was heading for the same lane.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.6, to: 150 },
            { id: 'cross', start: 0, dur: 1.6, to: 110, ease: 'brake' },
          ],
          events: [{ at: 1.5, kind: 'conflict', label: 'Near collision', near: 'you' }],
        },
      },
      {
        id: 'stop-then-go',
        label: 'Stop completely, then turn right away.',
        verdict: 'unsafe',
        mistake: 'failed-to-yield',
        explanation:
          'Stopping was right, but the car on your left has a green light and the right-of-way. Turning in front of it forced it to brake hard.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 0.8, to: 0, ease: 'out' },
            { id: 'you', start: 1, dur: 1.3, to: 150, ease: 'inout' },
            { id: 'cross', start: 0, dur: 2.2, to: 110, ease: 'brake' },
          ],
          events: [
            { at: 1.6, kind: 'horn', label: 'Hard braking', near: 'cross' },
            { at: 2.2, kind: 'conflict', label: 'Near collision', near: 'you' },
          ],
        },
      },
      {
        id: 'stop-yield',
        label: 'Stop completely, let the car from the left pass, then turn.',
        verdict: 'correct',
        explanation:
          'Right. Come to a full stop, yield to cross traffic and pedestrians, and turn once there is a safe gap. The car on the left has a green light, so it goes first.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 0.8, to: 0, ease: 'out' },
            { id: 'cross', start: 0, dur: 5, to: 900, ease: 'linear' },
            { id: 'you', start: 2.4, dur: 3.2, to: 380 },
          ],
          events: [{ at: 2.3, kind: 'clear', label: 'Safe gap', near: 'you' }],
        },
      },
    ],
    rule: {
      name: 'Right turn on red',
      text: 'Unless a sign prohibits it, you may turn right on a red light after a complete stop. You must yield to pedestrians and to cross traffic that has a green light.',
    },
    correctApproach:
      'Stop behind the line, then look left for oncoming traffic and check the crosswalk to your right. Let the car from the left pass, and turn into the nearest lane once the gap is safe.',
  },

  {
    id: 'sig-flashing-yellow-arrow',
    categoryId: 'signals',
    title: 'The flashing yellow arrow',
    difficulty: 3,
    situation:
      'You are waiting to turn left. The left-turn signal shows a flashing yellow arrow. Oncoming cars have a green light, and one is approaching now.',
    question: 'The arrow is flashing yellow. What do you do?',
    scene: {
      layout: 'intersection',
      control: 'signal',
      view: 'wide',
      pauseForDecision: true,
      signals: { ...ns(L('green', 'yellow-flash')), ...ew(L('red')) },
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', movement: 'left', player: true, distance: 300 },
        { id: 'first', kind: 'suv', color: '#E9E9E4', approach: 'north', distance: 460 },
        { id: 'second', kind: 'sedan', color: '#2B5FA8', approach: 'north', distance: 1100 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2.6, to: 0, ease: 'out' },
          { id: 'first', start: 0, dur: 5, to: 900, ease: 'linear' },
          { id: 'second', start: 0, dur: 4.4, to: -170, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'turn-now',
        label: 'Turn now. The arrow means left turns can go.',
        verdict: 'illegal',
        mistake: 'failed-to-yield',
        explanation:
          'A flashing yellow arrow allows the turn, but only after you yield to oncoming traffic and pedestrians. The oncoming car had a green light and the right-of-way.',
        outcome: {
          tracks: [
            { id: 'you', start: 0.2, dur: 1.5, to: 170, ease: 'inout' },
            { id: 'second', start: 0, dur: 1, to: 50, ease: 'linear' },
            { id: 'second', start: 1, dur: 0.4, to: 90, ease: 'brake' },
          ],
          events: [{ at: 1.4, kind: 'conflict', label: 'Near collision', near: 'you' }],
        },
      },
      {
        id: 'yield-then-turn',
        label: 'Let the oncoming car pass, then turn when the gap is safe.',
        verdict: 'correct',
        explanation:
          'Right. A flashing yellow arrow works like a yield sign for your turn. Let oncoming traffic pass, check the crosswalk you are turning across, then turn.',
        outcome: {
          tracks: [
            { id: 'second', start: 0, dur: 5.2, to: 900, ease: 'linear' },
            { id: 'you', start: 2.3, dur: 3.6, to: 420 },
          ],
          events: [{ at: 2.2, kind: 'clear', label: 'Gap is clear', near: 'you' }],
        },
      },
      {
        id: 'wait-green-arrow',
        label: 'Wait for a green arrow before turning.',
        verdict: 'overcautious',
        mistake: 'signal-misread',
        explanation:
          'You are allowed to turn on a flashing yellow arrow once oncoming traffic is clear. Waiting for a green arrow that may never come holds up everyone behind you.',
        outcome: {
          tracks: [{ id: 'second', start: 0, dur: 5.2, to: 900, ease: 'linear' }],
          events: [{ at: 2.8, kind: 'horn', label: 'The road is clear and you are still waiting', near: 'you' }],
        },
      },
    ],
    rule: {
      name: 'Flashing yellow arrow',
      text: 'A flashing yellow arrow means left turns are allowed, but you must yield to oncoming traffic and pedestrians first. A green arrow means oncoming traffic is stopped. A red arrow means do not turn.',
    },
    correctApproach:
      'Pull up to the stop line with your wheels straight. Watch oncoming traffic for a gap big enough to complete the turn, check the crosswalk, then turn.',
  },

  {
    id: 'sig-flashing-red',
    categoryId: 'signals',
    title: 'A flashing red light',
    difficulty: 2,
    situation:
      'The signal facing you is flashing red. The cross street has a flashing yellow, and a car on it is coming from your right.',
    question: 'Your signal is flashing red. What do you do?',
    scene: {
      layout: 'intersection',
      control: 'signal',
      view: 'wide',
      pauseForDecision: true,
      signals: { ...ns(L('red-flash')), ...ew(L('yellow-flash')) },
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', player: true, distance: 320 },
        { id: 'cross', kind: 'pickup', color: '#7A3B2E', approach: 'east', distance: 900 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 3, to: -40, ease: 'out' },
          { id: 'cross', start: 0, dur: 3.1, to: -220, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'roll',
        label: 'Slow down, look, and keep going.',
        verdict: 'illegal',
        mistake: 'rolling-stop',
        explanation:
          'A flashing red light means exactly what a stop sign means: a complete stop every time. The cross street has a flashing yellow and does not stop, so its driver did not expect you.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.5, to: 150 },
            { id: 'cross', start: 0, dur: 1.2, to: 70, ease: 'linear' },
            { id: 'cross', start: 1.2, dur: 0.4, to: 100, ease: 'brake' },
          ],
          events: [{ at: 1.5, kind: 'conflict', label: 'Near collision', near: 'you' }],
        },
      },
      {
        id: 'stop-yield',
        label: 'Stop completely, let the pickup pass, then go.',
        verdict: 'correct',
        explanation:
          'Right. Treat a flashing red like a stop sign. Cross traffic with a flashing yellow does not stop, so wait until it is clear, then go.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 0.8, to: 0, ease: 'out' },
            { id: 'cross', start: 0, dur: 5.1, to: 900, ease: 'linear' },
            { id: 'you', start: 2.4, dur: 3.4, to: 440 },
          ],
          events: [{ at: 2.3, kind: 'clear', label: 'Clear both ways', near: 'you' }],
        },
      },
      {
        id: 'wait-green',
        label: 'Stop and wait for the light to turn green.',
        verdict: 'overcautious',
        mistake: 'signal-misread',
        explanation:
          'A flashing signal will not cycle to green. Once you have stopped and the cross street is clear, you are free to go, just as at a stop sign.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 0.8, to: 0, ease: 'out' },
            { id: 'cross', start: 0, dur: 5.1, to: 900, ease: 'linear' },
          ],
          events: [{ at: 3.2, kind: 'horn', label: 'A flashing red never turns green', near: 'you' }],
        },
      },
    ],
    rule: {
      name: 'Flashing signals',
      text: 'A flashing red light means stop completely, then go when it is safe, just like a stop sign. A flashing yellow light means slow down and proceed with caution without stopping.',
    },
    correctApproach:
      'Stop behind the line. Cross traffic with a flashing yellow will not stop for you, so let the pickup pass, check both ways again, then go.',
  },

  {
    id: 'sig-dark-signal',
    categoryId: 'signals',
    title: 'The traffic light is out',
    difficulty: 2,
    situation:
      'A storm knocked out the power, and the traffic light ahead is completely dark. A car on the cross street to your right is already stopped at the intersection.',
    question: 'The signal is dark. What do you do?',
    scene: {
      layout: 'intersection',
      control: 'signal',
      pauseForDecision: true,
      signals: { ...ns(L('off')), ...ew(L('off')) },
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, approach: 'south', player: true, distance: 340 },
        { id: 'right', kind: 'suv', color: '#5B6770', approach: 'east', distance: 0 },
      ],
      intro: {
        tracks: [{ id: 'you', start: 0, dur: 3, to: -40, ease: 'out' }],
      },
    },
    choices: [
      {
        id: 'drive-through',
        label: 'Keep going. The light is not red.',
        verdict: 'illegal',
        mistake: 'signal-misread',
        explanation:
          'A dark signal does not mean go. It means every direction must stop, just like a four-way stop. The SUV stopped first, so it had the right-of-way.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.4, to: 150 },
            { id: 'right', start: 0.3, dur: 1.2, to: 100, ease: 'inout' },
          ],
          events: [{ at: 1.4, kind: 'conflict', label: 'Near collision', near: 'you' }],
        },
      },
      {
        id: 'four-way',
        label: 'Stop, and treat it like a four-way stop.',
        verdict: 'correct',
        explanation:
          'Right. When a signal is dark, every driver stops and takes turns in arrival order. The SUV was there first, so it goes, then you.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 0.9, to: 0, ease: 'out' },
            { id: 'right', start: 0.6, dur: 3.6, to: 760 },
            { id: 'you', start: 3, dur: 3.4, to: 440 },
          ],
          events: [{ at: 2.9, kind: 'clear', label: 'Your turn', near: 'you' }],
        },
      },
      {
        id: 'stop-then-go',
        label: 'Stop, then go first because you are on the bigger road.',
        verdict: 'illegal',
        mistake: 'failed-to-yield',
        explanation:
          'Road size does not matter at a dark signal. Every direction is treated like a stop sign, and the SUV stopped before you did.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 0.9, to: 0, ease: 'out' },
            { id: 'you', start: 1.1, dur: 1.3, to: 150, ease: 'inout' },
            { id: 'right', start: 1.2, dur: 1.2, to: 100, ease: 'inout' },
          ],
          events: [{ at: 2.3, kind: 'conflict', label: 'Near collision', near: 'you' }],
        },
      },
    ],
    rule: {
      name: 'Dark traffic signals',
      text: 'If a traffic signal is completely dark, treat the intersection as an all-way stop. Stop, then go in the order vehicles arrived.',
    },
    correctApproach:
      'Slow down early when you see a dark signal. Stop at the line, notice who was already stopped, let them go first, then take your turn.',
  },
]
