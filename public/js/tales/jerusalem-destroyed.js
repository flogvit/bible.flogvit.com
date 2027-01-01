// He weeps over Jerusalem, Luke 19, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a hen who calls. He sees what is coming, and he goes down into the city all the same.
// The city stands when the story is over: what is coming is only what he sees through his tears.

import { DUST, VOICE, puff, sound, thump } from '../walk-kit.js';

const [NEAR, WINGS, DOWN] = [0, 1, 2];
/** Those who come down the hill with him: who, from the left, how far off, and what they wave. */
const GLAD = { 'glad-1': ['peter', -128, 0.44, ''], 'glad-2': ['johannes-apostel', -80, 0.54, '+palm'], 'glad-3': ['maria-magdalena', -168, 0.36, '+palm'], 'glad-4': ['man4', 92, 0.54, '+palm'], 'glad-5': ['woman3', 146, 0.44, ''] };
const NAMES = Object.keys(GLAD);
/** The chicks: where they peck, how far off, and which way they run from her. */
const CHICKS = { 'chick-1': [-84, 0.08, -1], 'chick-2': [-50, 0.2, -1], 'chick-3': [100, 0.1, 1], 'chick-4': [74, 0.24, 1], 'chick-5': [-118, 0.2, -1], 'chick-6': [134, 0.2, 1] };
const SMALL = Object.keys(CHICKS);
/** The houses, in the order they go. */
const HOUSES = ['t1', 't2l', 't2r', 't3l', 't3r', 'houses', 'temple'].map((name) => `city/${name}`);

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], 'dust-3': DUST['dust-3'], ...VOICE, temple: { is: 'herod-king/temple', behind: true, over: 0 }, city: { is: 'resurrection/town', behind: true, over: 0, sharp: 0.6 }, ring: { is: 'israel-falls/siege', behind: true, over: 2, lit: true }, reek: { is: 'jerusalem-falls/reek', behind: true, over: 1, sharp: 0.7 }, 'reek-2': { like: 'reek', behind: true, over: 1, sharp: 0.7 }, slope: { is: 'sermon-mount/slope', behind: true, over: 3 }, rides: { is: 'jesus.ride^donkey', limbs: false, over: 6, lit: true, sharp: 1.3, shadow: 40 }, donkey: { is: 'a-donkey', over: 5, shadow: 36 },
  jesus: { is: { stands: 'jesus.stand', looks: 'jesus.back', weeps: 'jesus.weep', calls: 'jesus.preach' }, over: 7, lit: true, sharp: 1.3, shadow: 28 }, tear: { is: 'resurrection/tear', over: 12, sharp: 1.5 }, ...Object.fromEntries(NAMES.map((name) => { const [look, , , held] = GLAD[name]; return [name, { is: { waves: `${look}.raise${held}`, stands: `${look}.stand` }, over: 4, shadow: 26 }]; })),
  hen: { over: 10, sharp: 1.5, shadow: 44 }, 'chick-1': { over: 11, sharp: 1.3 }, ...Object.fromEntries(SMALL.slice(1).map((name) => [name, { like: 'chick-1', over: 11, sharp: 1.3 }])), glow: { is: 'jesus-birth/glow', behind: true, over: 3, lit: true, sharp: 0.5 },
};

export const first = {
  temple: { dx: 60, y: 40, z: 2.6, size: 1.2 }, 'temple/glow': { show: 0 }, city: { dx: -50, y: 60, z: 1.9 }, ring: { z: 1.04, wide: 1.25 }, reek: { dx: -120, z: 1.2, size: 1.2 }, 'reek-2': { dx: 170, z: 1.16, size: 1.4 }, slope: { dx: -20, y: 70, z: 0.62 }, rides: { dx: -270, z: 0.3 }, donkey: { dx: -36, z: 0.3 }, jesus: { dx: -36, y: -58, z: 0.29 }, tear: { dx: 24, y: -112, z: 0.28, size: 0.3, show: 0 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: GLAD[name][1] - 250, z: GLAD[name][2] }])),
  hen: { dx: 52, z: 0.2, size: 1.2 }, 'hen/wing-l': { wide: 0.3 }, 'hen/wing-r': { wide: 0.3 }, ...Object.fromEntries(SMALL.map((name) => [name, { dx: CHICKS[name][0], z: CHICKS[name][1], face: -CHICKS[name][2], size: 1.1 }])), glow: { dx: 20, y: -40, z: 1.22, size: 0.3, show: 0 }, world: { far: 0 }, sky: { is: 'red' },
};

export const beats = [
  // When he came nearer and saw the city, he wept over it.
  { verse: '42.19.37-41', lasts: 13, cues: [
    ['sky', 0, 1, 'gold'], ['city temple slope', 0, 0.5, { up: 1 }], [`rides ${NAMES.join(' ')}`, 0.1, 0, { up: 1, jumps: 9 }], ['rides', 0.2, 3.8, { dx: -36 }, 'even'], ...NAMES.map((name) => [name, 0.2, 3.8, { dx: GLAD[name][1] }, 'even']), ['temple', 0.2, 4.6, { z: 1.5, y: 20 }], ['city', 0.2, 4.6, { z: 1.3, y: 20 }], ['air', 0.4, 1.4, { petals: 0.5 }], ['rides', 4, 0, { jumps: 0 }],
    ['rides', 5, 0, { up: 0 }], ['donkey jesus', 5, 0, { up: 1 }], ['jesus', 5, 0.4, { dx: 24, y: 0 }, 'fall'], ['jesus', 5.8, 0, { pose: 'looks' }], [NAMES.join(' '), 6.2, 0, { pose: 'stands', jumps: 0 }, 'smooth', 0.35], ['air', 6.2, 1.6, { petals: 0 }], ['world', 0, 0, { at: 'jesus', up: 60 }], ['world', 6.4, 3, { zoom: 1.24 }], ['jesus', 8, 0, { pose: 'weeps' }], ['tear', 9, 0, { up: 1 }], ['tear', 9, 0.5, { show: 1, size: 1.1 }], ['tear', 9.6, 0.7, { y: -4 }, 'fall'], ['tear', 10.3, 0.3, { show: 0 }], ['tear', 10.7, 0, { dx: 32, y: -112, size: 0.3 }], ['tear', 10.7, 0.4, { show: 1, size: 1.1 }], ['tear', 11.2, 0.7, { y: -4 }, 'fall'], ['tear', 11.9, 0.3, { show: 0 }],
  ] },
  // «How often I have wanted to gather your children, as a hen gathers her chicks under her wings! But you would not.» «Days are coming when your enemies will surround you, and they will not leave one stone upon another in you.»
  { verse: '40.23.37', lasts: 19, cues: [
    [`donkey ${NAMES.join(' ')} tear`, 0, 0.4, { up: 0 }], ['world', 0, 1, { zoom: 1 }], ['jesus', 0.2, 0, { pose: 'stands' }], ['jesus', 0.2, 1, { dx: -108, z: 0.5 }], ['hen', 0.8, 0.5, { up: 1 }, 'pop'], [SMALL.join(' '), 1.1, 0.4, { up: 1 }, 'pop', 0.08], ['jesus', 2.4, 0, { pose: 'calls' }], ...sound(2.6, { dx: 116, y: -104, z: 0.18, size: 1.1 }), ['hen/wing-l hen/wing-r', 2.6, 0.6, { wide: 1.2 }, 'pop'], ['hen/head', 2.6, 0.2, { turn: -14 }], ['hen/head', 3.2, 0.4, { turn: 0 }], [SMALL.join(' '), 3.4, 0, { jumps: 8 }, 'smooth', 0.1], [SMALL.join(' '), 4.4, 0, { jumps: 0 }],
    ...SMALL.flatMap((name, i) => { const [, , way] = CHICKS[name]; return [[name, 5 + i * 0.28, 0, { face: way, jumps: 13 }], [name, 5 + i * 0.28, 1.7, { dx: way * 330, x: way * 150 }, 'even'], [name, 6.5 + i * 0.28, 0.3, { show: 0 }]]; }), ['hen', 6, 0, { face: -1 }], ...sound(6.2, { dx: -12, y: -104, z: 0.18, size: 1.1, face: -1 }), ['hen/head', 6.2, 0.2, { turn: -14 }], ['hen/head', 6.8, 0.4, { turn: 0 }], ['hen', 7.8, 0, { face: 1 }],
    ['sky', 8.4, 1.4, 'red'], ['world', 8.4, 1.6, { night: 0.34 }], ['ring', 9.4, 1, { up: 1 }], ['jesus', 10, 0, { pose: 'looks' }], ['air', 11, 1.2, { embers: 0.9 }], ...thump(11.4, 5), ['temple', 11.4, 2.4, { y: 320, turn: 4 }, 'fall'], ['temple', 12.8, 0.9, { show: 0 }], ...puff(1, 11.7, 60, 1.1, 2.4), [HOUSES.join(' '), 12.2, 1.6, { y: 130 }, 'fall', 0.3], [HOUSES.join(' '), 12.6, 1.1, { show: 0 }, 'smooth', 0.3], ['reek reek-2', 11.8, 2.4, { up: 1 }, 'smooth', 0.7], ...thump(12.8, 4), ...puff(2, 13, -110, 1.1, 2.2), ...puff(3, 13.6, 150, 1.1, 2.4), ...thump(14.2, 3), ['jesus', 14.8, 0, { pose: 'weeps' }], ['hen/wing-l hen/wing-r', 16.4, 1.6, { wide: 0.3 }], ['hen/head', 16.4, 1.4, { turn: 26 }],
  ] },
  // Then he went in.
  { verse: '42.19.45', lasts: 13, cues: [
    ['hen', 0, 0.5, { up: 0 }], ['ring reek reek-2', 0, 0.6, { up: 0 }], ['air', 0, 1, { embers: 0 }], ['sky', 0, 1.2, 'gold'], ['world', 0, 1.2, { night: 0 }], ['temple', 0.2, 0, { up: 0, y: 20, turn: 0, show: 1 }], ['city', 0.2, 0, { up: 0 }], [HOUSES.join(' '), 0.2, 0, { y: 0, show: 1 }], ['temple city', 0.3, 0.8, { up: 1 }], ['jesus', 0.4, 0, { pose: 'stands' }], ['jesus', 0.6, 1, { dx: 0, z: 0.4 }], ['jesus', 2, 0, { pose: 'looks' }], ['jesus', 2.8, 0, { steps: 1 }], ['jesus', 2.8, 6.4, { dx: 20, z: 1.2 }, 'even'], ['sky', 7.4, 2, 'red'], ['world', 7.4, 2, { night: 0.16 }], ['jesus', 9, 0.6, { show: 0 }], ['glow', 8.6, 0, { up: 1 }], ['glow', 8.6, 2, { show: 1, size: 0.8 }], ['temple/glow', 9.6, 1.6, { show: 1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === NEAR) { of('donkey').turn += 0.8 * swing(time, 1.3); of('jesus').turn += since > 8 ? 1.2 * swing(time, 3) : 0; }
  if (beat === WINGS) {
    of('hen').y += 1.4 * swing(time, 2.2); of('ring').size *= 1 + 0.004 * swing(time, 5);
    if (since < 5) for (const [i, name] of SMALL.entries()) of(name).turn += Math.max(0, 16 * swing(time, 4.4, i * 1.7));
  }
  if (beat === DOWN) of('glow').size *= 1 + 0.05 * swing(time, 1.8);
}
