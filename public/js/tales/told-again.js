// The stories told again, as it is at the last stop of the road the book came (docs/claude/book-road.md). It is the first stop
// once more, a few thousand years later: the same fire, and the same pictures. This time they stay where they have risen.

import { acts, each, hops, rises, swing, told } from '../walk-kit.js';

const [TONIGHT, EARTH, CHILD] = [0, 1, 2];
/** Where each of them stands in the sky in the end: from the garden to the cross, in a bow over those who listen. */
const SKY = { tree: [-170, -206, 0.6], ark: [-118, -300, 0.36], tents: [-42, -352, 0.5], moses: [36, -356, 0.56], manger: [110, -300, 0.74], cross: [170, -206, 0.66] };
const PICTURES = Object.keys(SKY);
const KIDS = ['small', 'sister'];
const HERE = ['camp', 'fire', 'glow', 'teller', ...KIDS];
const LIGHTS = [1, 2, 3, 4].map((n) => `earth/l${n}`);

export const clears = true;
export const cast = {
  camp: { is: 'x-dometent', over: 0, lit: true }, fire: { is: 'x-campfire', over: 6, lit: true, shadow: 50, sharp: 1.3 }, glow: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.5 }, shine: { is: 'jesus-birth/glow', over: 9, lit: true, sharp: 0.5 },
  teller: acts('old3:blue/red,beanie', 'looks=sit+phone sits tells lifts', { lit: true }), small: acts('child2:green/red,beanie', 'sits lifts tells', { lit: true, shadow: 24 }), sister: acts('girl:saffron/rose,beanie', 'sits lifts', { lit: true, shadow: 24 }),
  tree: { is: 'fruittree' }, ark: { is: 'x-noahark' }, tents: { is: 'tent' }, moses: { is: 'moses.raise+staff', limbs: false }, manger: { is: 'x-manger' }, cross: { is: 'cross' }, ...told(PICTURES), earth: { is: 'nicodemus/earth', behind: true, over: 4, lit: true, sharp: 1.1 },
};

export const first = {
  camp: { dx: 8, z: 0.62, size: 1.5 }, fire: { dx: 0, z: 0.3 }, glow: { dx: 0, y: -50, z: 0.5, size: 0.62, show: 0.6 }, shine: { dx: -84, y: -46, z: 0.27, size: 0.12, show: 0 }, teller: { dx: -92, z: 0.3, pose: 'looks' }, small: { dx: 80, z: 0.28, face: -1, pose: 'sits' }, sister: { dx: 124, z: 0.36, face: -1, pose: 'sits' },
  ...each(PICTURES.map((name) => `${name}-told`), () => ({ z: 0.42, show: 0 })), earth: { dx: 0, y: 620, z: 0.5, size: 0.9 }, ...each(LIGHTS, () => ({ show: 0 })), world: { far: 1 }, sky: { is: 'starry' },
};

/** A picture rises from the fire and stays in the sky, as the signs of the stars do. */
const stays = (name, at) => { const [dx, y, size] = SKY[name]; return [[`${name}-told`, at, 0, { up: 1, show: 0, size: 0.1, dx: dx * 0.2, y: -60 }], [`${name}-told`, at + 0.01, 1.7, { show: 1, size, dx, y }, 'out']]; };

export const beats = [
  // «We will not hide them from their children, but tell the next generation the praises of the Lord, his might, and the wonders he has done.»
  { verse: '19.78.4', lasts: 14, cues: [
    ['camp', 0, 0.5, { up: 1 }], ['fire glow', 0.1, 0.5, { up: 1 }], ['world', 0, 0.6, { night: 0.2 }], ['teller small sister', 0.2, 0.5, { up: 1 }, 'pop', 0.15], ['shine', 0.6, 0, { up: 1 }], ['shine', 0.6, 0.5, { show: 0.9 }],
    // It is there to be read. Then the light of it is put out, and somebody tells.
    ['small', 2.2, 0, { pose: 'lifts' }], ['small', 3, 0, { pose: 'sits' }], ['shine', 3.4, 0.6, { show: 0 }], ['teller', 3.9, 0, { pose: 'sits' }], ['teller', 4.5, 0, { pose: 'tells' }], ['air', 4.4, 1, { embers: 0.5 }],
    ...rises('tree', 4.8, 3.2, -50, -214, 1.15), ...rises('ark', 6.1, 3.2, 30, -214, 0.66), ...rises('moses', 7.4, 3.2, -40, -208, 1.1), ...rises('manger', 8.7, 3.2, 30, -214, 1.5), ...rises('cross', 10, 3.6, -6, -208, 1.3), ['small sister', 6, 0, { pose: 'lifts' }, 'smooth', 0.5],
  ] },
  // «This gospel of the kingdom will be proclaimed in the whole world as a testimony to all the nations.»
  { verse: '40.24.14', lasts: 10, cues: [
    ['air', 0, 0.6, { embers: 0 }], [HERE.join(' '), 0, 1.5, { y: 560 }], ['earth', 0.2, 0, { up: 1 }], ['earth', 0.2, 1.8, { y: -96 }], ['earth/ball', 0.2, 0, { turn: -14 }], ['earth/ball', 0.2, 9, { turn: 4 }, 'even'], ...LIGHTS.flatMap((light, i) => [[light, 0.2, 0, { turn: -14 }], [light, 0.2, 9, { turn: 4 }, 'even'], [light, 2 + i * 1.1, 1, { show: 1 }]]), ['earth/air', 2, 5, { size: 1.08 }],
    ['earth', 8.2, 1.4, { y: 620 }], ['earth', 9.7, 0, { up: 0 }], [HERE.join(' '), 8.5, 1.4, { y: 0 }], ['glow', 8.5, 1.4, { y: -50 }],
  ] },
  // «The grass withers, the flower fades, but the word of our God stands forever.»
  { verse: '23.40.8', lasts: 14, cues: [
    ['teller small sister', 0, 0, { pose: 'sits' }], ['air', 0.4, 1, { embers: 0.5 }],
    // The smallest of them begins, and the others listen.
    ['small', 1, 0, { pose: 'tells' }], ...PICTURES.flatMap((name, i) => stays(name, 1.6 + i * 1.15)), ['sister', 3.6, 0, { pose: 'lifts' }], ['teller', 6, 0, { pose: 'lifts' }], ['small', 9.6, 0, { pose: 'lifts' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('fire').tall = 1 + 0.05 * swing(time, 9) + 0.04 * swing(time, 13.7, 1);
  of('glow').size *= 1 + 0.05 * swing(time, 7.3);
  for (const [i, name] of PICTURES.entries()) of(`${name}-told`).turn = 2 * swing(time, 1.1, i);
  if (beat === TONIGHT && since > 6.6) hops(of, KIDS, time, 3);
  if (beat === EARTH) for (const [i, light] of LIGHTS.entries()) of(light).show *= 0.92 + 0.08 * swing(time, 2, i);
  if (beat === CHILD && since > 9.6) hops(of, ['teller', ...KIDS], time, 4);
}
