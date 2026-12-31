// Elijah and the drought, 1 Kings 17, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is what runs dry and what does not: the sky, the brook, a jar, and at last a boy's breath.

import { thump } from '../walk-kit.js';

const [RAVENS, WIDOW, JAR, BOY] = [1, 2, 3, 4];
const CAKES = ['cake', 'cake-2', 'cake-3', 'cake-4', 'cake-5', 'cake-6'];

export const cast = {
  field: { is: 'joseph-pharaoh-dreams/field', behind: true, over: 0, sharp: 0.6, travels: 60 }, ahab: { is: { stands: 'akab.stand', shrugs: 'akab.cross' }, over: 4, shadow: 36 }, jezebel: { is: 'jesabel.stand', limbs: false, over: 4, shadow: 34 }, 'cloud-1': { is: 'day-2/cloud-1', behind: true }, 'cloud-2': { is: 'day-2/cloud-2', behind: true },
  elijah: { is: { stands: 'elia.stand', points: 'elia.up', walks: 'elia.staff+staff', sits: 'elia.sit', eats: 'elia.sit+bread', asks: 'elia.talk', takes: 'elia.reach', bears: 'elia.give', bends: 'elia.bend', cries: 'elia.raise', kneels: 'elia.kneel' }, over: 6, shadow: 34 }, gully: { behind: true, over: 0, sharp: 0.7 }, brook: { over: 1, sharp: 0.8 }, 'raven-1': { is: 'a-ravenbread', over: 9 }, 'raven-2': { is: 'a-raven', over: 8 }, bread: { is: 'bread', over: 8 },
  gate: { is: 'ruth/gate', behind: true, over: 0, sharp: 0.7 }, widow: { is: { gathers: 'widow.bend', stands: 'widow.stand', shows: 'widow.give', kneads: 'widow.kneelgive', sits: 'widow.sit', weeps: 'widow.sitsad', takes: 'widow.reach', glad: 'widow.raise' }, over: 5, shadow: 32 }, boy: { is: { stands: 'child2.stand', eats: 'child2.sit+bread', lies: 'child2.sleep', sits: 'child2.sitraise', runs: 'child2.run' }, over: 7, shadow: 22 }, sticks: { over: 6 }, crock: { over: 8, sharp: 1.3 }, cruse: { over: 8, sharp: 1.3 }, fire: { is: 'campfire', over: 4 }, ...Object.fromEntries(CAKES.map((name, i) => [name, { ...(i && { like: 'cake' }), over: 10 }])),
  loft: { over: 0, shadow: 190 }, light: { is: 'fall/light', over: 3, lit: true, sharp: 0.7 },
};

export const first = {
  field: { z: 0.66 }, 'field/dry': { show: 0 }, ahab: { dx: 104, z: 0.36, face: -1 }, jezebel: { dx: 60, z: 0.44, face: -1 }, 'cloud-1': { dx: -60, y: -400, z: 1.2, size: 0.9 }, 'cloud-2': { dx: 130, y: -430, z: 1.2, size: 0.8 }, elijah: { dx: -230, z: 0.24, pose: 'walks' }, gully: { z: 0.9 }, brook: { z: 0.2 }, 'brook/low': { show: 0 }, 'brook/cracks': { show: 0 }, 'raven-1': { dx: 240, y: -330, z: 0.3, size: 0.8, face: -1 }, 'raven-2': { dx: 260, y: -380, z: 0.34, size: 0.7, face: -1 }, bread: { dx: 12, y: -44, z: 0.2, size: 0.7, show: 0 },
  gate: { z: 0.84 }, widow: { dx: 66, z: 0.3, face: -1, pose: 'gathers' }, boy: { dx: 122, z: 0.26, face: -1, size: 0.7 }, sticks: { dx: 34, y: -2, z: 0.28 }, crock: { dx: 34, z: 0.2, size: 0.9 }, 'crock/flour': { size: 0.4 }, cruse: { dx: 78, z: 0.18, size: 0.9 }, 'cruse/pour': { show: 0, size: 0.1 }, fire: { dx: -8, z: 0.26, size: 0.8 }, ...Object.fromEntries(CAKES.map((name, i) => [name, { dx: -30 + (i % 3) * 30, y: -(Math.floor(i / 3) * 16), z: 0.16, size: 0.1 }])),
  loft: { dx: 0, z: 0.42, size: 1.1 }, light: { dx: -80, y: -520, z: 0.41, size: 0.34, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

/** A raven comes with bread, and goes again. */
const comes = (at, side) => [
  ['raven-1', at, 0, { up: 1, dx: side * 230, y: -330, face: -side, show: 1 }], ['raven-1', at, 1.1, { dx: side * 28, y: -92 }], ['bread', at + 1.1, 0, { up: 1, show: 1 }], ['elijah', at + 1.1, 0, { pose: 'takes', face: side }], ['raven-1', at + 1.2, 0, { show: 0 }], ['raven-2', at + 1.2, 0, { up: 1, dx: side * 28, y: -92, face: side, show: 1 }], ['raven-2', at + 1.2, 1.1, { dx: side * 240, y: -360 }], ['raven-2', at + 2.3, 0, { show: 0 }], ['bread', at + 1.6, 0.2, { show: 0 }], ['elijah', at + 1.6, 0, { pose: 'eats' }],
];

export const beats = [
  // «There shall be neither dew nor rain in these years, but by my word.»
  { verse: '11.17.1', lasts: 8.6, cues: [
    ['field ahab jezebel cloud-1 cloud-2', 0, 0.4, { up: 1 }], ['elijah', 0.2, 0, { up: 1 }], ['elijah', 0.2, 1.4, { dx: -70 }, 'even'], ['elijah', 1.6, 0, { pose: 'points' }], ...thump(1.8, 2), ['cloud-1', 2.2, 2, { dx: -420, show: 0 }], ['cloud-2', 2.2, 2, { dx: 460, show: 0 }], ['sky', 2.4, 1.6, 'noon'], ['field/dry', 3.4, 2.4, { show: 1 }], ['field/green', 3.8, 2.4, { show: 0 }], ['ahab', 4.6, 0, { pose: 'shrugs' }], ['elijah', 5.8, 0, { pose: 'walks', face: -1 }], ['elijah', 5.8, 2, { dx: -300 }, 'even'],
  ] },
  // The ravens brought him bread in the morning and bread in the evening, and he drank from the brook.
  { verse: '11.17.6', lasts: 13, cues: [
    ['field ahab jezebel cloud-1 cloud-2', 0, 0.4, { up: 0 }], ['gully brook', 0, 0.4, { up: 1 }], ['sky', 0, 0.7, 'morning'], ['elijah', 0, 0, { dx: -14, z: 0.32, pose: 'sits', face: 1 }], ...comes(0.8, 1), ['sky', 3.2, 0.7, 'noon'], ['sky', 4.2, 0.7, 'dusk'], ['brook/low', 3.4, 1, { show: 1 }], ['brook/full', 3.8, 1.4, { show: 0 }], ...comes(4.6, -1), ['sky', 7, 0.7, 'starry'], ['world', 7, 0.7, { night: 0.2 }], ['sky', 8.4, 0.8, 'noon'], ['world', 8.4, 0.8, { night: 0 }], ['brook/cracks', 8, 1, { show: 1 }], ['brook/low', 8.6, 1.4, { show: 0 }], ['elijah', 10, 0, { pose: 'bends', face: 1 }], ['elijah', 11.4, 0, { pose: 'walks' }], ['elijah', 11.4, 1.6, { dx: 230 }, 'even'],
  ] },
  // «I have only a handful of flour in the jar and a little oil. I will make it ready for me and my son.»
  { verse: '11.17.12', lasts: 11, cues: [
    ['gully brook', 0, 0.4, { up: 0 }], ['gate', 0, 0.4, { up: 1 }], ['widow boy sticks', 0.1, 0.4, { up: 1 }], ['elijah', 0, 0, { dx: -240, z: 0.28, pose: 'walks', face: 1 }], ['elijah', 0, 1.6, { dx: -84 }, 'even'], ['elijah', 1.6, 0, { pose: 'asks' }], ['widow', 2.6, 0, { pose: 'stands' }], ['sticks', 2.6, 0.2, { show: 0 }], ['boy', 3, 0.6, { dx: 96 }], ['widow', 4.4, 0, { pose: 'shows' }], ['crock', 4.4, 0, { dx: 8, y: 0, size: 1 }], ['crock', 4.4, 0.4, { up: 1 }, 'pop'], ['cruse', 5.2, 0.4, { up: 1 }, 'pop'], ['world', 5.4, 0, { at: 'crock', up: 40 }], ['world', 5.6, 1.4, { zoom: 1.5 }], ['world', 8.4, 1, { zoom: 1 }], ['elijah', 8.8, 0, { pose: 'takes' }],
  ] },
  // The jar of flour was not used up, and the oil did not run out.
  { verse: '11.17.16', lasts: 11.4, cues: [
    ['gate', 0, 0.4, { up: 0 }], ['fire', 0.2, 0.4, { up: 1 }, 'pop'], ['sky', 0, 0.7, 'evening'], ['world', 0, 0.7, { night: 0.1 }], ['widow', 0, 0, { pose: 'kneads' }], ['widow', 0, 0.4, { dx: 78, z: 0.3 }], ['crock', 0, 0.4, { dx: 42 }], ['cruse', 0, 0.4, { dx: 116 }], ['boy', 0, 0.4, { dx: 132, z: 0.36 }], ['elijah', 0.2, 0, { pose: 'sits' }],
    ...CAKES.flatMap((name, i) => { const at = 0.8 + i * 1.45 - i * i * 0.05; return [['crock', at, 0.25, { turn: -62, y: -14 }], ['crock/flour', at + 0.1, 0.3, { size: 0.3 }], ['crock', at + 0.45, 0.25, { turn: 0, y: 0 }], ['crock/flour', at + 0.75, 0.35, { size: 1 }, 'pop'], [name, at + 0.35, 0, { up: 1 }], [name, at + 0.35, 0.35, { size: 1 }, 'pop']]; }), ['elijah', 2.6, 0, { pose: 'eats' }], ['boy', 4, 0, { pose: 'eats' }], ['sky', 2.4, 0.7, 'starry'], ['sky', 4, 0.7, 'day'], ['sky', 5.6, 0.7, 'starry'], ['sky', 7, 0.7, 'day'], ['sky', 8.4, 0.7, 'starry'], ['sky', 9.8, 0.8, 'morning'], ['widow', 9.8, 0, { pose: 'glad' }],
  ] },
  // Then her son fell ill, and there was no breath left in him. Elijah carried him up, and cried to the Lord.
  { verse: '11.17.22', lasts: 16, cues: [
    [`crock cruse fire ${CAKES.join(' ')}`, 0, 0.4, { up: 0 }], ['loft', 0, 0.4, { up: 1 }], ['sky', 0, 0.8, 'starry'], ['world', 0, 1, { night: 0.36 }], ['widow', 0, 0, { dx: -56, y: -14, z: 0.4, size: 0.82, pose: 'weeps', face: 1 }], ['boy', 0, 0, { dx: -34, y: -30, z: 0.39, size: 0.62, pose: 'lies', face: 1 }], ['elijah', 0, 0, { dx: 30, y: -14, z: 0.4, size: 0.82, pose: 'stands', face: -1 }],
    ['elijah', 1.6, 0, { pose: 'bears' }], ['elijah', 1.6, 0.4, { dx: 14 }], ['boy', 2.2, 0.5, { dx: -14, y: -82 }], ['elijah', 2.9, 0, { face: 1 }], ['boy', 2.9, 0.2, { dx: 40 }], ['elijah', 3.1, 0.7, { dx: 66 }, 'even'], ['boy', 3.1, 0.7, { dx: 96 }, 'even'], ['elijah', 3.8, 1.4, { dx: 140, y: -166 }, 'even'], ['boy', 3.8, 1.4, { dx: 166, y: -236 }, 'even'], ['elijah', 5.2, 0, { face: -1 }], ['boy', 5.2, 0, { dx: 108 }], ['elijah', 5.2, 1.2, { dx: -30, y: -186 }, 'even'], ['boy', 5.2, 1.2, { dx: -62, y: -256 }, 'even'], ['boy', 6.4, 0.4, { dx: -94, y: -208 }],
    ...[6.9, 8.2, 9.5].flatMap((at) => [['elijah', at, 0, { pose: 'bends' }], ['elijah', at, 0.3, { dx: -56 }], ['elijah', at + 0.7, 0, { pose: 'cries' }], ['elijah', at + 0.7, 0.3, { dx: -34 }]]), ['light', 8.2, 0, { up: 1 }], ['light', 8.2, 2.6, { show: 1, y: -400 }], ['world', 10, 1.2, { night: 0.1 }], ['boy', 11, 0, { pose: 'sits' }], ['boy', 11, 0.3, { dx: -88 }], ['elijah', 11.4, 0, { pose: 'kneels' }], ['sky', 10.6, 1.6, 'sunrise'], ['light', 12, 1.4, { show: 0 }],
    ['boy', 12.4, 0, { pose: 'runs', face: 1 }], ['boy', 12.4, 1, { dx: 136, y: -168 }, 'even'], ['boy', 13.4, 0.8, { dx: 74, y: -14 }, 'even'], ['widow', 13, 0, { pose: 'takes' }], ['boy', 14.2, 0, { face: -1 }], ['boy', 14.2, 0.7, { dx: -20 }, 'even'], ['boy', 14.9, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === RAVENS) { of('raven-1').wide = 1 + 0.12 * swing(time, 14); of('raven-2').wide = 1 + 0.12 * swing(time, 14); of('brook/full').x = 14 * swing(time, 1.4); of('brook/low').x = 10 * swing(time, 1.4); }
  if (beat === JAR) of('fire').wide = 1 + 0.06 * swing(time, 8);
  if (beat === WIDOW) of('boy').turn = 1.6 * swing(time, 1.4);
  if (beat === BOY) of('light/rays').turn = time * 12;
}
