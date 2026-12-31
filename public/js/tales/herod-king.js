// Herod becomes king, 37 BC, as it is told at its stop on the walk (docs/claude/vandring.md). The Bible has no verse for it.
// What goes through it is a crown that does not fit. He builds higher and higher, and there are fewer and fewer beside him.

import { DUST, puff, thump } from '../walk-kit.js';

const [CROWNED, BUILDS, ALONE] = [0, 1, 2];
const FAMILY = { wife: ['queen2', -104, 0.24, 1], 'son-1': ['young2', -146, 0.34, 1], 'son-2': ['young3', 100, 0.24, -1] };
const NAMES = Object.keys(FAMILY);

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], 'dust-3': DUST['dust-3'], marble: { is: 'pompey-jerusalem/bare', behind: true, over: -6, travels: 60 }, 'aquila-1': { is: 'pompey-jerusalem/aquila', behind: true, over: 0 }, 'aquila-2': { like: 'aquila-1', behind: true, over: 0 }, antony: { is: { gives: 'governor.give', stands: 'governor.stand' }, over: 5, shadow: 34 }, octavian: { is: 'greek3.stand:linen/purple,laurel,mantle', limbs: false, over: 4, shadow: 34 }, crown: { is: 'crown', over: 9, sharp: 1.3 }, before: { is: { kneels: 'herodes-den-store.kneel:beard', stands: 'herodes-den-store.stand:beard', fixes: 'herodes-den-store.raise:beard' }, over: 6, shadow: 34 },
  'works-1': { behind: true, over: 0, sharp: 1 }, 'works-2': { behind: true, over: 0, sharp: 1 }, temple: { behind: true, over: -2, lit: 'glow' }, porch: { behind: true, over: -1 }, dread: { behind: true, over: 2 }, king: { is: { points: 'herodes-den-store.point', stands: 'herodes-den-store.stand', turns: 'herodes-den-store.back', fears: 'herodes-den-store.guard', sits: 'herodes-den-store.thronesad' }, over: 8, shadow: 36, lit: true }, ...Object.fromEntries(NAMES.map((name) => [name, { is: { stands: `${FAMILY[name][0]}.stand`, away: `${FAMILY[name][0]}.back` }, over: 7, shadow: 30 }])), star: { is: 'jesus-birth/star', over: 3, lit: true },
};

export const first = {
  marble: { z: 0.96 }, 'marble/shaft': { show: 0 }, 'aquila-1': { dx: -170, z: 0.7 }, 'aquila-2': { dx: 170, z: 0.7 }, antony: { dx: -70, z: 0.34 }, octavian: { dx: -128, z: 0.42 }, crown: { dx: -26, y: -84, z: 0.32, size: 1.25, show: 0 }, before: { dx: 40, z: 0.3, face: -1, pose: 'kneels' },
  'works-1': { dx: -190, y: 40, z: 0.8, size: 1.1 }, 'works-2': { dx: 210, z: 0.86, size: 1.3 }, temple: { dx: 0, z: 1.1, size: 1.6 }, porch: { z: 1.04, size: 1.3 }, dread: { dx: 0, z: 0.5, size: 0.2, show: 0 }, king: { dx: 0, z: 0.24 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: FAMILY[name][1], z: FAMILY[name][2], face: FAMILY[name][3] }])), star: { dx: 190, y: -720, z: 1.4, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'silent' },
};

export const beats = [
  // He got the crown in Rome, from those who ruled there.
  { lasts: 11, cues: [
    ['marble aquila-1 aquila-2', 0, 0.4, { up: 1 }], ['antony octavian before', 0.2, 0.4, { up: 1 }, 'smooth', 0.1], ['antony', 1.6, 0, { pose: 'gives' }], ['crown', 1.8, 0, { up: 1 }], ['crown', 1.8, 0.4, { show: 1 }], ['crown', 3, 1, { dx: 28, y: -150, z: 0.29 }, 'out'], ['crown', 4, 0.4, { y: -102 }, 'fall'], ...thump(4.4, 2), ['antony', 4.8, 0, { pose: 'stands' }], ['before', 5.6, 0, { pose: 'stands' }], ['crown', 5.6, 0, { dx: 40, y: -140 }],
    // It is too large. It slides down over his eyes, and he pushes it up again.
    ['crown', 6.4, 0.4, { y: -112, turn: 14 }, 'fall'], ['before', 7.2, 0, { pose: 'fixes' }], ['crown', 7.2, 0.4, { y: -142, turn: 0 }, 'out'], ['before', 8.2, 0, { pose: 'stands' }], ['crown', 8.8, 0.3, { y: -122, turn: -12 }, 'fall'],
  ] },
  // He built a harbour, a fortress on a rock, and the temple. And he was afraid of everyone, his own first of all.
  { lasts: 15.6, cues: [
    ['marble aquila-1 aquila-2 antony octavian before crown', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'day'], ['king', 0.2, 0.4, { up: 1 }], [NAMES.join(' '), 0.3, 0.4, { up: 1 }, 'smooth', 0.1], ['king', 1.4, 0, { pose: 'points', face: -1 }], ['works-1', 1.6, 0, { up: 1, y: 300, show: 0 }], ['works-1', 1.6, 1.4, { y: 40, show: 1 }, 'out'], ...puff(1, 2.4, -120, 0.6, 1.8), ['king', 4, 0, { pose: 'points', face: 1 }], ['works-2', 4.2, 0, { up: 1, y: 360, show: 0 }], ['works-2', 4.2, 1.4, { y: 0, show: 1 }, 'out'], ...puff(2, 5, 130, 0.6, 1.8), ['dread', 4.8, 0, { up: 1 }], ['dread', 4.8, 1, { show: 0.5, size: 0.5 }], ['king', 5.8, 0, { pose: 'fears', face: 1 }], ['son-2', 6.4, 0, { pose: 'away' }], ['world', 6, 1.4, { night: 0.12 }], ['son-2', 6.8, 1, { show: 0 }],
    ['king', 7.8, 0, { pose: 'points', face: 1 }], ['porch temple', 8, 0, { up: 1, show: 0, y: 260 }], ['porch', 8, 1.2, { y: 0, show: 1 }, 'out'], ['temple', 8.3, 1.8, { y: 0, show: 1 }, 'out'], ...puff(3, 9, 0, 0.8, 2.4), ...thump(9.8, 5), ['dread', 9.6, 1.2, { show: 0.6, size: 0.8 }], ['king', 10.6, 0, { pose: 'fears', face: -1 }], ['son-1', 11, 0, { pose: 'away' }], ['wife', 11.4, 0, { pose: 'away' }], ['world', 10.8, 2, { night: 0.3 }], ['son-1', 11.6, 1, { show: 0 }], ['wife', 12.4, 1.2, { show: 0 }], ['sky', 11, 2, 'dusk'], ['dread', 12.6, 1.6, { show: 0.72, size: 1.15 }], ['king', 14, 0, { pose: 'stands', face: 1 }],
  ] },
  // An old man, alone in the night. And far off, something he had not ordered.
  { lasts: 8, cues: [
    [NAMES.join(' '), 0, 0, { up: 0 }], ['works-1 works-2', 0, 0.6, { show: 0 }], ['sky', 0, 1, 'starry'], ['king', 1, 0, { pose: 'sits' }], ['king', 1, 0.8, { dx: -30 }], ['dread', 0.6, 1.6, { show: 0.4, size: 1 }], ['star', 3, 0, { up: 1 }], ['star', 3, 2.4, { show: 1, size: 0.7 }, 'out'], ['king', 5, 0, { pose: 'turns' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === CROWNED) of('crown').turn += 1 * swing(time, 2);
  if (beat === BUILDS || beat === ALONE) of('dread').wide = 1 + 0.03 * swing(time, 1.1);
}
