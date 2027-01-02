// Peter in the high priest's courtyard, Luke 22, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is the light of the fire. He goes to it because he is cold, and each time it shows who he is he steps farther out of it.

import { acts, comes, says, sound, swing, VOICE } from '../walk-kit.js';

export const beside = { story: 'peter-fornekter-jesus', verse: '42.22.61 41.14.72 40.26.75 43.18.27', sky: 'moonset', land: 'yard' };
export const clears = true;

const [FIRST, SECOND, THIRD, LOOK, OUT] = [0, 1, 2, 3, 4];
const ROUND = { 'man-1': ['man8', 78, 0.2, -1, 'sits'], 'man-2': ['soldier3', 104, 0.44, -1, 'stands'], 'man-3': ['man6', 30, 0.5, -1, 'stands'] };
const NAMES = Object.keys(ROUND);

export const cast = {
  yard: { behind: true, over: 0, lit: 'lit', sharp: 0.7 }, seen: { is: 'jesus.fold', limbs: false, over: 3, lit: true }, turned: { is: 'jesus.stand', limbs: false, over: 3, lit: true }, cock: { over: 6, sharp: 1.3 }, fire: { over: 6, lit: true }, look: { over: 14, lit: true, sharp: 0.6 }, wall: { is: 'samaritan-woman/gate', behind: true, over: 1 }, star: { is: 'jesus-birth/glow', over: 4, lit: true }, ...VOICE,
  asks: { says: 'jesus.stand', over: 17 }, no: { says: '!jesus.stand', over: 17 }, mind: { thinks: '#rooster', over: 17 }, peter: acts('peter', 'walks stands warms=give sits shields turns=back swears=one runs grieves weeps slumps', { over: 9, sharp: 1.3 }),
  'maid-1': acts('maid', 'walks=walk+lamp looks=hold+lamp points stands', { over: 7, lit: true }), 'maid-2': acts('maid2', 'walks points stands', { over: 7 }), ...Object.fromEntries(NAMES.map((name) => [name, acts(ROUND[name][0], 'sits stands points warms=give', { over: 5 })])),
};

export const first = {
  yard: { dx: -20, z: 0.84, size: 1.12 }, seen: { dx: 111, y: -240, z: 0.765, size: 0.66 }, turned: { dx: 111, y: -240, z: 0.765, size: 0.66, show: 0 }, cock: { dx: -92, y: -201, z: 0.78, size: 0.7, face: -1 }, 'cock/head': { turn: -58, y: 9 }, 'cock/beak': { turn: -58, y: 9 }, fire: { dx: 26, z: 0.24, size: 1.05 }, look: { dx: 108, y: -300, z: 0.6, show: 0 }, wall: { dx: -60, z: 0.7, size: 1.2 }, star: { dx: 60, y: -470, z: 0.9, size: 0.16, show: 0 },
  asks: { dx: -6, y: -196, z: 0.14, face: 1 }, no: { dx: -72, y: -196, z: 0.14, face: 1 }, mind: { dx: -54, y: -190, z: 0.14 }, peter: { dx: -270, z: 0.22, pose: 'walks' }, 'maid-1': { dx: 250, z: 0.3, face: -1, pose: 'walks' }, 'maid-2': { dx: -270, z: 0.34, pose: 'walks' }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: ROUND[name][1], z: ROUND[name][2], face: ROUND[name][3], pose: ROUND[name][4] }])), world: { far: 0 }, sky: { is: 'moonset' },
};

/** What he says: he does not know him. */
const denies = (at, over = 2.6) => says('no', at, over, 1);

export const beats = [
  // Peter sat with the others by the fire. A maid saw him in the light of it, and looked closely at him: «This man was with him too.»
  { verse: '42.22.55-57 41.14.66-68 40.26.69-70 43.18.17-18', lasts: 14, cues: [
    ['yard', 0, 0.5, { up: 1 }], ['seen cock', 0.1, 0.4, { up: 1 }], ['fire', 0.2, 0.4, { up: 1 }, 'pop'], [NAMES.join(' '), 0.3, 0.4, { up: 1 }, 'smooth', 0.1], ['man-3', 1.2, 0, { pose: 'warms' }], ...comes('peter', 1, 2.4, -44, 'warms'), ['man-1', 3, 0, { pose: 'sits' }], ['maid-1', 4.4, 0, { up: 1 }], ['maid-1', 4.4, 1.9, { dx: 2, z: 0.36 }, 'even'], ['maid-1', 6.3, 0, { pose: 'looks' }], ['world', 0, 0, { at: 'peter', up: 96 }], ['world', 5.6, 1.8, { zoom: 1.24 }], ['maid-1', 7.4, 0, { pose: 'points' }], ...says('asks', 7.5, 2.6, 1), ['man-1 man-3', 8, 0, { face: -1 }],
    ['peter', 9.2, 0, { pose: 'shields' }], ...denies(9.9), ['world', 11.4, 1.6, { zoom: 1 }], ['peter', 12, 0, { pose: 'walks', face: -1 }], ['peter', 12, 1.3, { dx: -92, z: 0.3 }, 'even'], ['peter', 13.3, 0, { pose: 'stands', face: 1 }],
  ] },
  // A little later another one saw him: «You are one of them too.» But he said: «I am not.»
  { verse: '42.22.58 41.14.69-70 40.26.71-72 43.18.25', lasts: 9, cues: [
    ['maid-1', 0.3, 0, { pose: 'stands' }], ['world', 0.2, 2, { night: 0.1 }], ['cock/head', 0.8, 0.8, { turn: -12, y: 2 }], ['cock/beak', 0.8, 0.8, { turn: -12, y: 2 }], ...comes('maid-2', 0.6, 1.7, -142, 'stands'), ['maid-2', 2.6, 0, { pose: 'points' }], ['asks', 0, 0, { dx: -116, z: 0.3, y: -196 }], ['no', 0, 0, { dx: -74, z: 0.2 }], ...says('asks', 2.7, 2.4, 1), ['man-2', 3.4, 0, { pose: 'points' }], ['peter', 4.4, 0, { pose: 'shields', face: -1 }], ['peter', 5, 0, { face: 1 }], ...denies(5.1), ['man-2', 6.4, 0, { pose: 'stands' }], ['maid-2', 6.6, 0, { pose: 'stands' }], ['peter', 7.8, 0, { pose: 'turns' }],
  ] },
  // «You are from Galilee too!» Peter said: «I do not know what you are talking about.» And at once, while he was still speaking, a rooster crowed.
  { verse: '42.22.59-60 41.14.70-72 40.26.73-74 43.18.26-27', lasts: 11, cues: [
    ['man-3', 0.3, 0.9, { dx: -34, z: 0.4 }], ['man-2', 0.5, 0.9, { dx: 20, z: 0.5 }], ['man-1', 0.4, 0, { pose: 'stands' }], ['man-1', 0.8, 0.9, { dx: 28, z: 0.16 }], ['man-3', 1.3, 0, { pose: 'points' }], ['man-2', 1.6, 0, { pose: 'points' }], ['man-1', 1.9, 0, { pose: 'points' }], ['maid-2', 1.5, 0, { pose: 'points' }], ['peter', 1.8, 0, { pose: 'stands' }], ['peter', 2.6, 0, { pose: 'swears' }], ...denies(2.9, 3), ['world', 2, 2, { night: 0.2 }],
    ['world', 4.5, 0, { at: 'cock', up: 30 }], ['world', 4.5, 0.7, { zoom: 1.34 }], ['world', 7.8, 1.2, { zoom: 1 }], ['cock/head', 5, 0.25, { turn: 24, y: -3 }, 'pop'], ['cock/beak', 5, 0.25, { turn: 24, y: -3 }, 'pop'], ['cock/wing', 5, 0.3, { turn: -42 }], ['cock', 5, 0.3, { size: 0.84 }, 'pop'], ['voice', 0, 0, { size: 0.8 }], ...sound(5.1, { dx: -112, y: -262, z: 0.5 }), ...sound(6.9, { dx: -112, y: -262, z: 0.5 }), ['sky', 5.2, 3.4, 'dawn'], [`${NAMES.join(' ')} maid-2`, 6.2, 0, { pose: 'stands' }, 'smooth', 0.1], ['peter', 5.4, 0, { pose: 'stands' }], ['cock/wing', 8.6, 0.5, { turn: 0 }],
  ] },
  // The Lord turned and looked at Peter. Then Peter remembered what he had said to him: «Before the rooster crows today, you will deny me three times.»
  { verse: '42.22.61', lasts: 10.6, cues: [
    ['world', 0.2, 1.6, { night: 0.46 }], ['turned', 0.6, 0, { up: 1 }], ['turned', 0.6, 0.5, { show: 1 }], ['seen', 0.6, 0.5, { show: 0 }], ['look', 1, 0, { up: 1 }], ['look', 1, 0.9, { show: 1 }], [`${NAMES.join(' ')} maid-1 maid-2`, 0.8, 1.2, { show: 0.28 }], ['fire', 0.8, 1.2, { show: 0.5 }], ['peter', 1.4, 0, { face: 1 }], ['world', 0, 0, { at: 'peter', up: 110 }], ['world', 2, 3, { zoom: 1.3 }], ['mind', 4.4, 0, { dx: -92, y: -186, z: 0.2, face: 1 }], ...says('mind', 4.5, 3.4, 1), ['peter', 6.4, 0, { pose: 'grieves' }], ['world', 8, 1.6, { zoom: 1 }], ['peter', 9, 0, { pose: 'runs', face: -1 }], ['peter', 9, 1.2, { dx: -250, x: -80 }, 'even'],
  ] },
  // And he went outside and wept bitterly.
  { verse: '42.22.62 41.14.72 40.26.75', lasts: 9.4, cues: [
    [`yard seen turned cock fire look ${NAMES.join(' ')} maid-1 maid-2`, 0, 0.5, { up: 0 }], ['wall', 0.1, 0.5, { up: 1 }], ['world', 0.1, 1.6, { night: 0.14 }], ['peter', 0.5, 0, { dx: 40, x: 0, z: 0.56, face: -1, pose: 'runs', show: 0 }], ['peter', 0.5, 0.3, { show: 1 }], ['peter', 0.5, 1.5, { dx: -6, z: 0.24 }, 'even'], ['peter', 2, 0, { pose: 'weeps' }], ['peter', 3.6, 0, { pose: 'slumps' }], ['world', 3, 4, { zoom: 1.16 }], ['star', 4, 0, { up: 1 }], ['star', 4, 2.4, { show: 1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('fire/flame').tall = 1 + 0.09 * swing(time, 8); of('fire/flame').wide = 1 + 0.06 * swing(time, 6.3); of('fire/glow').size = 1 + 0.05 * swing(time, 4.1);
  if (beat === FIRST) { of('cock').tall = 1 + 0.014 * swing(time, 1.5); of('peter').turn += since > 3.4 && since < 9 ? 0.8 * swing(time, 2) : 0; }
  if (beat === SECOND) of('cock/head').turn += 3 * swing(time, 1.9);
  if (beat === THIRD && since > 5 && since < 8.6) of('cock/wing').turn += 9 * swing(time, 20);
  if (beat === LOOK) of('look').show *= 0.9 + 0.1 * swing(time, 1.3);
  if (beat === OUT && since > 2) of('peter').y += 1.4 * swing(time, 4.4);
}
