import type { Scenario } from '../../types'

// Road scenes: `id` tracks move a vehicle along the road (s, larger = further ahead),
// `id.lane` tracks move it across lanes (0 = leftmost lane of your direction).
// The camera follows your car, so what matters on screen is speed relative to you.

const RED = '#C8102E'

export const LANES: Scenario[] = [
  {
    id: 'lane-blind-spot',
    categoryId: 'lanes',
    title: 'A car hiding in your blind spot',
    difficulty: 1,
    situation:
      'You are in the right lane, closing in on a slow pickup. You want to move into the left lane to pass it. Your mirror shows the left lane behind you as clear.',
    question: 'Your left signal is on. What do you do next?',
    scene: {
      layout: 'road',
      kind: 'city',
      lanes: 2,
      oncomingLanes: 2,
      showBlindSpots: true,
      pauseForDecision: true,
      signs: [{ s: 520, kind: 'speed', text: '40' }],
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, lane: 1, s: 0, player: true, signal: 'left' },
        { id: 'hidden', kind: 'sedan', color: '#2B5FA8', lane: 0, s: -50 },
        { id: 'slow', kind: 'pickup', color: '#EDEDEA', lane: 1, s: 400 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 3, to: 600, ease: 'linear' },
          { id: 'hidden', start: 0, dur: 3, to: 550, ease: 'linear' },
          { id: 'slow', start: 0, dur: 3, to: 850, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'mirror-only',
        label: 'The mirror looks clear, so move over.',
        verdict: 'unsafe',
        mistake: 'blind-spot',
        explanation:
          'Mirrors do not show the area just behind your rear doors. The blue car was sitting right there, in your blind spot. Only a quick look over your shoulder would have shown it.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2, to: 990, ease: 'linear' },
            { id: 'hidden', start: 0, dur: 2, to: 940, ease: 'linear' },
            { id: 'slow', start: 0, dur: 2, to: 1150, ease: 'linear' },
            { id: 'you.lane', start: 0.2, dur: 0.8, to: 0.66 },
            { id: 'you.lane', start: 1, dur: 0.6, to: 1 },
          ],
          events: [{ at: 0.9, kind: 'conflict', label: 'Car in your blind spot', near: 'you' }],
        },
      },
      {
        id: 'shoulder-check',
        label: 'Look over your shoulder, let the car pass, then move over.',
        verdict: 'correct',
        explanation:
          'Right. The shoulder check showed a car in your blind spot. Letting it pass and then moving over keeps both of you safe.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 3.2, to: 1220, ease: 'linear' },
            { id: 'hidden', start: 0, dur: 3.2, to: 1450, ease: 'linear' },
            { id: 'slow', start: 0, dur: 3.2, to: 1330, ease: 'linear' },
            { id: 'you.lane', start: 2, dur: 1.1, to: 0 },
          ],
          events: [{ at: 1.9, kind: 'clear', label: 'Blind spot clear', near: 'you' }],
        },
      },
      {
        id: 'speed-and-cut',
        label: 'Speed up to get ahead of that car, then move over.',
        verdict: 'unsafe',
        mistake: 'unsafe-gap',
        explanation:
          'Speeding up to beat another car into its own lane leaves it no room. The other driver had to brake hard when you cut in front.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.8, to: 1130, ease: 'linear' },
            { id: 'hidden', start: 0, dur: 1.8, to: 860, ease: 'brake' },
            { id: 'slow', start: 0, dur: 1.8, to: 1200, ease: 'linear' },
            { id: 'you.lane', start: 0.9, dur: 0.7, to: 0 },
          ],
          events: [{ at: 1.3, kind: 'conflict', label: 'Cut off', near: 'hidden' }],
        },
      },
    ],
    rule: {
      name: 'Changing lanes safely',
      text: 'Signal, check your mirrors, then look over your shoulder to check your blind spot. Change lanes only when there is enough space, and move over gradually.',
    },
    correctApproach:
      'Signal early. Check the rearview and side mirrors, then glance over your left shoulder. When the blind spot is clear and there is a safe gap, ease into the lane.',
  },

  {
    id: 'lane-onramp-merge',
    categoryId: 'lanes',
    title: 'Merging onto the highway',
    difficulty: 2,
    situation:
      'You are in the acceleration lane of an on-ramp, with a car behind you. A white SUV is in the right lane of the highway, a little ahead of you. Behind it there is a long gap.',
    question: 'The ramp runs out soon. What do you do?',
    scene: {
      layout: 'road',
      kind: 'highway',
      lanes: 2,
      ramp: { start: -200, end: 1500 },
      pauseForDecision: true,
      signs: [{ s: 1100, kind: 'merge' }],
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, lane: 2, s: 250, player: true, signal: 'left' },
        { id: 'suv', kind: 'suv', color: '#E9E9E4', lane: 1, s: 220 },
        { id: 'farback', kind: 'sedan', color: '#3E7C5A', lane: 1, s: -360 },
        { id: 'ramp2', kind: 'pickup', color: '#6B6F76', lane: 2, s: 40 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2, to: 790, ease: 'linear' },
          { id: 'suv', start: 0, dur: 2, to: 880, ease: 'linear' },
          { id: 'farback', start: 0, dur: 2, to: 300, ease: 'linear' },
          { id: 'ramp2', start: 0, dur: 2, to: 580, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'stop-on-ramp',
        label: 'Slow down and stop at the end of the ramp to wait for a big gap.',
        verdict: 'unsafe',
        mistake: 'unnecessary-hesitation',
        explanation:
          'There was already a safe gap behind the SUV. Stopping on a ramp means you later have to merge from 0 mph into fast traffic, and the driver behind you does not expect it.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2.4, to: 1240, ease: 'brake' },
            { id: 'ramp2', start: 0, dur: 2.4, to: 1110, ease: 'brake' },
            { id: 'suv', start: 0, dur: 2.4, to: 1670, ease: 'linear' },
            { id: 'farback', start: 0, dur: 2.4, to: 1090, ease: 'linear' },
          ],
          events: [{ at: 1.8, kind: 'conflict', label: 'Almost rear-ended', near: 'ramp2' }],
        },
      },
      {
        id: 'match-and-merge',
        label: 'Match the highway speed and merge into the gap behind the SUV.',
        verdict: 'correct',
        explanation:
          'Right. The acceleration lane is there so you can reach highway speed. You matched the flow, picked the gap behind the SUV, and slid in without anyone having to brake.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 3.2, to: 1700, ease: 'linear' },
            { id: 'suv', start: 0, dur: 3.2, to: 1936, ease: 'linear' },
            { id: 'farback', start: 0, dur: 3.2, to: 1256, ease: 'linear' },
            { id: 'ramp2', start: 0, dur: 3.2, to: 1460, ease: 'linear' },
            { id: 'you.lane', start: 1.2, dur: 1.1, to: 1 },
            { id: 'ramp2.lane', start: 2.1, dur: 1, to: 1 },
          ],
          events: [{ at: 1.1, kind: 'clear', label: 'Safe gap', near: 'you' }],
        },
      },
      {
        id: 'squeeze-beside',
        label: 'Move over now. The SUV will make room for you.',
        verdict: 'unsafe',
        mistake: 'unsafe-gap',
        explanation:
          'The SUV was right beside you, so there was no space to move into. Merging is your job, not the highway driver\'s. Adjust your speed to line up with a real gap.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2, to: 1300, ease: 'linear' },
            { id: 'suv', start: 0, dur: 2, to: 1540, ease: 'linear' },
            { id: 'farback', start: 0, dur: 2, to: 960, ease: 'linear' },
            { id: 'ramp2', start: 0, dur: 2, to: 1100, ease: 'linear' },
            { id: 'you.lane', start: 0.2, dur: 0.6, to: 1.45 },
            { id: 'you.lane', start: 0.9, dur: 0.5, to: 2 },
          ],
          events: [
            { at: 0.6, kind: 'horn', label: 'Horn', near: 'suv' },
            { at: 0.8, kind: 'conflict', label: 'No room beside the SUV', near: 'you' },
          ],
        },
      },
    ],
    rule: {
      name: 'Entering a highway',
      text: 'Use the on-ramp and acceleration lane to reach the speed of highway traffic. Yield to vehicles already on the highway and merge into a safe gap. Do not stop on the ramp unless there is no safe gap.',
    },
    correctApproach:
      'Signal early and check your mirror and blind spot while you accelerate. Pick a gap, match its speed, and move over smoothly before the acceleration lane ends.',
  },

  {
    id: 'lane-let-merge',
    categoryId: 'lanes',
    title: 'A car merging next to you',
    difficulty: 2,
    situation:
      'You are in the right lane of the highway. A car on the on-ramp is trying to merge just beside you. The left lane is clear, and an SUV is following you.',
    question: 'What do you do?',
    scene: {
      layout: 'road',
      kind: 'highway',
      lanes: 2,
      ramp: { start: 200, end: 1700 },
      pauseForDecision: true,
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, lane: 1, s: 0, player: true },
        { id: 'merge', kind: 'sedan', color: '#D9771E', lane: 2, s: 240, signal: 'left' },
        { id: 'follow', kind: 'suv', color: '#5B6770', lane: 1, s: -200 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2, to: 660, ease: 'linear' },
          { id: 'merge', start: 0, dur: 2, to: 700, ease: 'linear' },
          { id: 'follow', start: 0, dur: 2, to: 460, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'move-left',
        label: 'Check the left lane, and move over if it is clear.',
        verdict: 'correct',
        explanation:
          'Right. Merging drivers have to yield, but you can make it easy for them. Moving over when the next lane is clear gives them room without anyone braking.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 3, to: 1650, ease: 'linear' },
            { id: 'you.lane', start: 0.3, dur: 1.1, to: 0 },
            { id: 'merge', start: 0, dur: 3, to: 1700, ease: 'linear' },
            { id: 'merge.lane', start: 1.5, dur: 1.1, to: 1 },
            { id: 'follow', start: 0, dur: 3, to: 1450, ease: 'linear' },
          ],
          events: [{ at: 1.4, kind: 'clear', label: 'Room to merge', near: 'merge' }],
        },
      },
      {
        id: 'speed-up',
        label: 'Speed up so the car has to merge behind you.',
        verdict: 'unsafe',
        mistake: 'failed-to-yield',
        explanation:
          'Racing a merging driver leaves them squeezed against the end of the ramp. Highway drivers should help a merge happen, not block it.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2.2, to: 1490, ease: 'linear' },
            { id: 'merge', start: 0, dur: 2.2, to: 1250, ease: 'brake' },
            { id: 'merge.lane', start: 0.9, dur: 0.5, to: 1.75 },
            { id: 'merge.lane', start: 1.4, dur: 0.4, to: 2 },
            { id: 'follow', start: 0, dur: 2.2, to: 1190, ease: 'linear' },
          ],
          events: [{ at: 1.4, kind: 'conflict', label: 'Squeezed off the ramp', near: 'merge' }],
        },
      },
      {
        id: 'brake-hard',
        label: 'Brake hard to let the car in.',
        verdict: 'unsafe',
        mistake: 'unsafe-gap',
        explanation:
          'Sudden braking at highway speed surprises the driver behind you. The SUV behind you nearly hit you. Slow down gradually, or better, move over when it is clear.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2.4, to: 1100, ease: 'brake' },
            { id: 'follow', start: 0, dur: 2.4, to: 1000, ease: 'brake' },
            { id: 'merge', start: 0, dur: 2.8, to: 1630, ease: 'linear' },
            { id: 'merge.lane', start: 1.5, dur: 1, to: 1 },
          ],
          events: [{ at: 1.3, kind: 'conflict', label: 'Almost rear-ended', near: 'follow' }],
        },
      },
    ],
    rule: {
      name: 'Helping others merge',
      text: 'Drivers entering a highway must yield to traffic already on it. When it is safe, highway drivers should help by moving over a lane or adjusting their speed gradually. Never speed up to block a merging driver.',
    },
    correctApproach:
      'When you see a car on the ramp, check the lane to your left early. If it is clear, signal and move over. If it is not, ease off the gas a little so the car can merge ahead of you.',
  },

  {
    id: 'lane-closing-speed',
    categoryId: 'lanes',
    title: 'A car closing in fast',
    difficulty: 3,
    situation:
      'You want to move into the left lane. There is a car in that lane several lengths behind you, but it is going much faster than you.',
    question: 'Your left signal is on. What do you do?',
    scene: {
      layout: 'road',
      kind: 'highway',
      lanes: 2,
      pauseForDecision: true,
      signs: [{ s: 700, kind: 'speed', text: '65' }],
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, lane: 1, s: 0, player: true, signal: 'left' },
        { id: 'fast', kind: 'sedan', color: '#1F2226', lane: 0, s: -740, tag: 'Closing fast' },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2, to: 600, ease: 'linear' },
          { id: 'fast', start: 0, dur: 2, to: 300, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'go-now',
        label: 'Move over now. There is room in front of it.',
        verdict: 'unsafe',
        mistake: 'unsafe-gap',
        explanation:
          'The distance looked fine, but the car was closing on you quickly. A gap that shrinks that fast is not a gap, and the other driver had to brake hard.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.8, to: 1140, ease: 'linear' },
            { id: 'you.lane', start: 0.2, dur: 1, to: 0 },
            { id: 'fast', start: 0, dur: 1.8, to: 840, ease: 'brake' },
          ],
          events: [{ at: 1.1, kind: 'conflict', label: 'Forced to brake hard', near: 'fast' }],
        },
      },
      {
        id: 'let-pass',
        label: 'Let it pass, then check again and move over.',
        verdict: 'correct',
        explanation:
          'Right. Judge how fast the gap is closing, not only how big it looks. Once the fast car passed, the lane was clear and you could move over without forcing anyone to slow down.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 3.6, to: 1680, ease: 'linear' },
            { id: 'fast', start: 0, dur: 3.6, to: 2172, ease: 'linear' },
            { id: 'you.lane', start: 2.4, dur: 1.1, to: 0 },
          ],
          events: [{ at: 2.3, kind: 'clear', label: 'Lane clear', near: 'you' }],
        },
      },
      {
        id: 'they-will-slow',
        label: 'Move over slowly. The other driver will slow down for you.',
        verdict: 'unsafe',
        mistake: 'unsafe-gap',
        explanation:
          'Changing lanes is only safe if nobody has to slow down for you. Counting on the other driver to brake is how side-swipes and rear-end crashes happen.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2, to: 1200, ease: 'linear' },
            { id: 'you.lane', start: 0.2, dur: 1.8, to: 0 },
            { id: 'fast', start: 0, dur: 2, to: 880, ease: 'brake' },
          ],
          events: [
            { at: 0.8, kind: 'horn', label: 'Horn', near: 'fast' },
            { at: 1.3, kind: 'conflict', label: 'Forced to brake hard', near: 'fast' },
          ],
        },
      },
    ],
    rule: {
      name: 'Judging a gap',
      text: 'Before changing lanes, judge the speed of traffic in the lane you want, not just the distance. Move over only when a vehicle coming from behind will not have to slow down for you.',
    },
    correctApproach:
      'Keep your signal on and watch the mirror for a few seconds. If the car in that lane is getting bigger quickly, let it pass, then check your mirror and blind spot again before moving over.',
  },

  {
    id: 'lane-ends',
    categoryId: 'lanes',
    title: 'Your lane is ending',
    difficulty: 2,
    situation:
      'A sign warns that the right lane ends ahead. You are in the right lane. A gray car is just ahead of you in the left lane, and there is a gap behind it.',
    question: 'Your lane ends soon. What do you do?',
    scene: {
      layout: 'road',
      kind: 'city',
      lanes: 2,
      oncomingLanes: 1,
      laneEnds: { at: 1000 },
      pauseForDecision: true,
      signs: [{ s: 420, kind: 'lane-ends' }],
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, lane: 1, s: 0, player: true, signal: 'left' },
        { id: 'ahead', kind: 'sedan', color: '#8A9099', lane: 0, s: 60 },
        { id: 'behind', kind: 'suv', color: '#2E4A62', lane: 0, s: -200 },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2, to: 400, ease: 'linear' },
          { id: 'ahead', start: 0, dur: 2, to: 460, ease: 'linear' },
          { id: 'behind', start: 0, dur: 2, to: 200, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'merge-gap',
        label: 'Ease off and merge into the gap behind the gray car.',
        verdict: 'correct',
        explanation:
          'Right. You adjusted your speed to line up with the gap and merged well before your lane ran out, so nobody had to brake.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 3.6, to: 1060, ease: 'linear' },
            { id: 'ahead', start: 0, dur: 3.6, to: 1300, ease: 'linear' },
            { id: 'behind', start: 0, dur: 3.6, to: 900, ease: 'linear' },
            { id: 'you.lane', start: 1.4, dur: 1.1, to: 0 },
          ],
          events: [{ at: 1.3, kind: 'clear', label: 'Gap behind the gray car', near: 'you' }],
        },
      },
      {
        id: 'stop-at-end',
        label: 'Drive to the end of your lane and stop until someone lets you in.',
        verdict: 'unsafe',
        mistake: 'unnecessary-hesitation',
        explanation:
          'There was a safe gap available. Stopping where a lane ends forces you to merge from a standstill, which is harder and surprises the drivers around you.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2.6, to: 800, ease: 'brake' },
            { id: 'ahead', start: 0, dur: 2.6, to: 980, ease: 'linear' },
            { id: 'behind', start: 0, dur: 2.6, to: 720, ease: 'linear' },
          ],
          events: [{ at: 2.4, kind: 'horn', label: 'Stopped where the lane ends', near: 'you' }],
        },
      },
      {
        id: 'squeeze-ahead',
        label: 'Speed up and squeeze in ahead of the gray car.',
        verdict: 'unsafe',
        mistake: 'unsafe-gap',
        explanation:
          'The gray car was already ahead of you. Racing to cut in front of it left no space, and the other driver had to brake to avoid you.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 1.75, to: 1100, ease: 'linear' },
            { id: 'ahead', start: 0, dur: 0.8, to: 620, ease: 'linear' },
            { id: 'ahead', start: 0.8, dur: 0.95, to: 820, ease: 'brake' },
            { id: 'behind', start: 0, dur: 1.75, to: 550, ease: 'linear' },
            { id: 'you.lane', start: 0.7, dur: 0.7, to: 0 },
          ],
          events: [{ at: 1.2, kind: 'conflict', label: 'Cut off', near: 'ahead' }],
        },
      },
    ],
    rule: {
      name: 'When your lane ends',
      text: 'Signal and merge into a safe gap before your lane runs out, adjusting your speed to fit the flow. Drivers in the continuing lane should leave room for merging vehicles.',
    },
    correctApproach:
      'As soon as you see the lane-ends sign, signal and look for a gap. Ease off the gas to line up behind the gray car, check your blind spot, and merge smoothly.',
  },

  {
    id: 'lane-same-lane',
    categoryId: 'lanes',
    title: 'Two cars, one empty lane',
    difficulty: 3,
    situation:
      'You are in the left lane of a three-lane highway and want the middle lane. A car in the far right lane is signalling to move into the middle lane too, right beside you.',
    question: 'Your right signal is on. What do you do?',
    scene: {
      layout: 'road',
      kind: 'highway',
      lanes: 3,
      pauseForDecision: true,
      vehicles: [
        { id: 'you', kind: 'sedan', color: RED, lane: 0, s: 0, player: true, signal: 'right' },
        { id: 'other', kind: 'suv', color: '#3E7C5A', lane: 2, s: 30, signal: 'left' },
      ],
      intro: {
        tracks: [
          { id: 'you', start: 0, dur: 2, to: 600, ease: 'linear' },
          { id: 'other', start: 0, dur: 2, to: 630, ease: 'linear' },
        ],
      },
    },
    choices: [
      {
        id: 'move-now',
        label: 'Move over now. The middle lane is empty.',
        verdict: 'unsafe',
        mistake: 'blind-spot',
        explanation:
          'You checked the lane you wanted but not the lane beyond it. The other driver was moving into the same space at the same moment.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 2, to: 1200, ease: 'linear' },
            { id: 'other', start: 0, dur: 2, to: 1230, ease: 'linear' },
            { id: 'you.lane', start: 0.2, dur: 0.7, to: 0.45 },
            { id: 'you.lane', start: 0.9, dur: 0.5, to: 0 },
            { id: 'other.lane', start: 0.3, dur: 0.6, to: 1.55 },
            { id: 'other.lane', start: 0.9, dur: 0.5, to: 2 },
          ],
          events: [{ at: 0.9, kind: 'conflict', label: 'Both moved into the same lane', near: 'you' }],
        },
      },
      {
        id: 'let-other',
        label: 'Hold your lane, let the other car move first, then move in behind it.',
        verdict: 'correct',
        explanation:
          'Right. When two drivers want the same lane, one has to wait. Letting the other car finish its move, then checking again, avoids a side-swipe.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 3, to: 1450, ease: 'linear' },
            { id: 'other', start: 0, dur: 3, to: 1600, ease: 'linear' },
            { id: 'other.lane', start: 0.2, dur: 1.1, to: 1 },
            { id: 'you.lane', start: 2, dur: 1, to: 1 },
          ],
          events: [{ at: 1.9, kind: 'clear', label: 'Lane clear', near: 'you' }],
        },
      },
      {
        id: 'race',
        label: 'Speed up so you get into the lane first.',
        verdict: 'unsafe',
        mistake: 'unsafe-gap',
        explanation:
          'Racing another car for the same lane turns a small misjudgment into a crash. Let one car go first.',
        outcome: {
          tracks: [
            { id: 'you', start: 0, dur: 3, to: 1600, ease: 'linear' },
            { id: 'other', start: 0, dur: 3, to: 1530, ease: 'linear' },
            { id: 'you.lane', start: 0.5, dur: 1, to: 1 },
            { id: 'other.lane', start: 0.3, dur: 0.6, to: 1.5 },
            { id: 'other.lane', start: 0.9, dur: 0.5, to: 2 },
          ],
          events: [{ at: 0.9, kind: 'conflict', label: 'Near side-swipe', near: 'other' }],
        },
      },
    ],
    rule: {
      name: 'Check the lane beyond',
      text: 'Before moving into a lane, also check the lane on its far side. Another driver may be moving into the same lane at the same time. If so, let one vehicle go first.',
    },
    correctApproach:
      'Before you move, look past the lane you want to the lane beyond it. If another car is signalling into it, hold your position, let it move first, then check again and follow.',
  },
]
