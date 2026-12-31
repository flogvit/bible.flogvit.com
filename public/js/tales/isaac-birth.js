// Isaac is born, Genesis 18,1–15 and 21,1–7, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a laugh. Sarah laughs to herself behind the tent, and one of them gets away from
// her. A year later nobody holds it back. The name of the child is «he laughs».

import { DUST, goes, puff } from '../walk-kit.js';

const [GUESTS, LAUGH, YEAR, ISAAC] = [0, 1, 2, 3];
const LAUGHS = Array.from({ length: 12 }, (_, i) => `laugh-${i + 1}`);

export const cast = {
  'dust-1': DUST['dust-1'], 'oak-1': { is: 'abraham-call/oak-1', behind: true, over: 0, shadow: 60 }, tent: { is: 'tent', behind: true, over: 1 }, flap: { over: 7 }, 'cloth-1': { over: 4 },
  one: { is: { stands: 'man8.staff+staff', sits: 'man8.sittalk', turns: 'man8.point' }, over: 5, shadow: 30 }, two: { is: { stands: 'man5.staff+staff', sits: 'man5.sit+bread', turns: 'man5.stand' }, over: 5, shadow: 30 }, three: { is: { stands: 'man9.staff+staff', sits: 'man9.sit+cup', turns: 'man9.stand' }, over: 5, shadow: 30 },
  abraham: { is: { sits: 'abraham.sit', runs: 'abraham.run', bows: 'abraham.bow', brings: 'abraham.hold+bowl', carries: 'abraham.hold+bread', gives: 'abraham.give+jar', stands: 'abraham.stand', holds: 'abraham.hold+baby', lifts: 'abraham.raise', leads: 'abraham.pull' }, over: 6, shadow: 30 },
  sara: { is: { bakes: 'sara.tend', listens: 'sara.stand', hides: 'sara.weep', feels: 'sara.heart', holds: 'sara.hold+baby', lifts: 'sara.raise', no: 'sara.fold' }, over: 6, shadow: 30 }, calf: { is: 'calf', over: 5, shadow: 34 },
  ...Object.fromEntries(LAUGHS.map((name, i) => [name, { ...(i && { like: 'laugh-1' }), over: 9 }])), 'cradle-1': { is: 'abraham-covenant/cradle-1', over: 7, shadow: 44 }, 'sheep-1': { is: 'sheep', over: 7, shadow: 30 },
  'maid-1': { is: { stands: 'maid.stand', lifts: 'maid.raise' }, over: 5, shadow: 30 }, 'maid-2': { is: { stands: 'servant.stand', lifts: 'servant.raise' }, over: 5, shadow: 30 },
};

export const first = {
  'oak-1': { dx: 92, z: 0.78, size: 1.05 }, tent: { dx: -112, z: 0.46, size: 1.7 }, flap: { dx: -64, y: 0, z: 0.4, size: 1.05, show: 0 }, 'cloth-1': { dx: 84, z: 0.24, size: 0.9 }, one: { dx: 220, z: 0.34, face: -1, pose: 'stands' }, two: { dx: 270, z: 0.28, face: -1, pose: 'stands' }, three: { dx: 310, z: 0.38, face: -1, pose: 'stands' },
  abraham: { dx: -70, z: 0.3, pose: 'sits' }, sara: { dx: -132, z: 0.42, size: 0.96, pose: 'listens', face: 1 }, calf: { dx: 300, z: 0.2, face: -1 }, ...Object.fromEntries(LAUGHS.map((name) => [name, { dx: -100, y: -110, z: 0.2, size: 0.1 }])), 'cradle-1': { dx: 64, z: 0.2, size: 0.9 }, 'cradle-1/star': { show: 0 }, 'cradle-1/child': { show: 0 }, 'sheep-1': { dx: 128, z: 0.14, size: 0.8, face: -1 },
  'maid-1': { dx: -150, z: 0.34, pose: 'stands' }, 'maid-2': { dx: 150, z: 0.34, face: -1, pose: 'stands' }, world: { far: 0 }, sky: { is: 'noon' },
};

/** A laugh gets away: it goes up in hops, and does not come back. */
const away = (name, at, from, to) => [[name, at, 0, { up: 1, show: 1, dx: from[0], y: from[1], size: 0.2 }], [name, at, 0.25, { size: 1 }, 'pop'], [name, at + 0.1, 1.5, { dx: to[0] }, 'even'], [name, at + 0.1, 0.4, { y: from[1] - 60 }, 'out'], [name, at + 0.5, 0.35, { y: from[1] - 20 }, 'fall'], [name, at + 0.85, 0.9, { y: to[1] }, 'out'], [name, at + 1.3, 0.4, { show: 0 }]];

export const beats = [
  // Three men stood there, in the heat of the day. He ran to meet them.
  { verse: '1.18.2', lasts: 9.6, cues: [
    ['oak-1 tent', 0, 0.4, { up: 1 }], ['abraham', 0.2, 0.4, { up: 1 }, 'pop'], ['one two three', 0.8, 0, { up: 1 }], ['one', 0.8, 1.2, { dx: 72 }, 'even'], ['two', 0.8, 1.2, { dx: 116 }, 'even'], ['three', 0.8, 1.2, { dx: 150 }, 'even'], ['abraham', 1.8, 0, { pose: 'runs' }], ['abraham', 1.8, 0.7, { dx: 0 }, 'even'], ...puff(1, 1.9, -40, 0.28, 0.5), ['abraham', 2.5, 0, { pose: 'bows' }],
    // He is nearly a hundred years old, and he runs.
    ['abraham', 3.3, 0, { pose: 'runs', face: -1 }], ['abraham', 3.3, 0.7, { dx: -104 }, 'even'], ['abraham', 4, 0, { pose: 'brings', face: 1 }], ['abraham', 4, 0.7, { dx: 10 }, 'even'], ['one two three', 4.4, 0, { pose: 'sits' }], ['cloth-1', 4.4, 0.3, { up: 1 }, 'pop'], ['one', 4.4, 0.3, { dx: 40 }], ['two', 4.4, 0.3, { dx: 86, z: 0.33 }], ['three', 4.4, 0.3, { dx: 132 }],
    ['abraham', 5, 0, { pose: 'runs', face: -1 }], ['abraham', 5, 0.6, { dx: -110 }, 'even'], ['abraham', 5.6, 0, { pose: 'carries', face: 1 }], ['abraham', 5.6, 0.6, { dx: -8 }, 'even'], ['calf', 6, 0, { up: 1 }], ['abraham', 6.5, 0, { pose: 'runs', face: 1 }], ['abraham', 6.5, 0.7, { dx: 240, z: 0.16 }, 'even'], ['abraham', 7.3, 0, { pose: 'leads', face: -1 }], ['abraham', 7.3, 1.2, { dx: 24 }, 'even'], ['calf', 7.3, 1.2, { dx: 110 }, 'even'], ['calf', 7.3, 0, { jumps: 4 }], ['calf', 8.5, 0, { jumps: 0 }], ['abraham', 8.6, 0, { pose: 'gives', face: 1 }],
  ] },
  // «This time next year Sarah your wife will have a son.» And Sarah laughed to herself.
  { verse: '1.18.12', lasts: 9.8, cues: [
    ['calf', 0, 0.3, { up: 0 }], ['world', 0.1, 0, { at: 'tent', up: 60 }], ['world', 0.2, 1.4, { zoom: 1.24 }], ['sara', 0.2, 0, { up: 1 }], ['flap', 0.2, 0.3, { up: 1, show: 1 }], ['sara', 0.6, 0.8, { dx: -98, z: 0.38 }], ['one', 1.2, 0, { face: -1 }],
    ['sara', 2.4, 0, { pose: 'feels' }], ['sara', 3, 0, { pose: 'hides' }], ['sara', 3, 1.6, { sways: 7 }], ...away('laugh-1', 3.6, [-94, -118], [46, -300]), ['sara', 4.6, 0, { sways: 0 }],
    ['one', 4.4, 0, { pose: 'turns' }], ['two three', 4.7, 0, { pose: 'turns', face: -1 }], ['abraham', 4.8, 0, { pose: 'stands', face: -1 }], ['sara', 5.2, 0, { pose: 'listens' }], ['sara', 5.6, 0, { pose: 'no' }], ['sara', 5.9, 0, { face: -1 }], ['sara', 6.2, 0, { face: 1 }], ['sara', 6.5, 0, { face: -1 }], ['sara', 6.8, 0, { face: 1 }],
    // «I did not laugh.» «Yes, you did.»
    ['sara', 7.2, 0, { pose: 'hides' }], ...away('laugh-2', 7.4, [-94, -118], [-10, -320]), ...away('laugh-3', 7.8, [-98, -112], [-170, -300]), ['world', 8, 1.4, { zoom: 1 }],
  ] },
  // The Lord did for Sarah as he had said.
  { verse: '1.21.2', lasts: 8.4, cues: [
    ['one two three cloth-1 abraham flap', 0, 0.4, { up: 0 }], ['sara', 0.2, 0.7, { dx: 0, z: 0.26, size: 1 }], ['sara', 0.9, 0, { pose: 'feels' }], ['sky', 0.2, 1, 'dusk'], ['sky', 1.6, 0.9, 'night'], ['sky', 3, 1, 'fog'], ['air', 3, 0.8, { rain: 0.5 }], ['air', 4.2, 0.6, { rain: 0 }], ['sky', 4.6, 1, 'morning'], ['world', 1.6, 0.8, { night: 0.3 }], ['world', 2.8, 0.8, { night: 0 }],
    ['sara', 1.2, 4, { wide: 1.22 }, 'even'], ['abraham', 4.6, 0, { dx: -100, z: 0.3, pose: 'stands', face: 1 }], ['abraham', 4.6, 0.4, { up: 1 }], ['cradle-1', 5, 0.4, { up: 1 }, 'pop'], ['sky', 6.2, 1.2, 'gold'], ['sara', 6.2, 0.4, { wide: 1 }], ['sara', 6.4, 0, { pose: 'holds' }], ['sara', 6.4, 0.16, { y: -10 }, 'out'], ['sara', 6.56, 0.16, { y: 0 }, 'fall'], ['abraham', 6.8, 0.6, { dx: -52 }],
  ] },
  // «God has given me laughter. Everyone who hears of it will laugh with me.»
  { verse: '1.21.6', lasts: 8.6, cues: [
    ['maid-1 maid-2', 0, 0.4, { up: 1 }, 'pop', 0.2], ['sheep-1', 0.3, 0.4, { up: 1 }, 'pop'], ...away('laugh-4', 0.6, [6, -84], [60, -260]), ['sara', 0.9, 0, { jumps: 0 }], ...away('laugh-5', 1.4, [4, -120], [-60, -300]), ...away('laugh-6', 1.8, [-50, -130], [-130, -280]), ['abraham', 1.8, 0, { pose: 'lifts' }], ...away('laugh-7', 2.3, [150, -120], [190, -290]), ['maid-1 maid-2', 2.3, 0, { pose: 'lifts' }],
    ...[8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7].flatMap((n, i) => away(`laugh-${n}`, 2.8 + i * 0.32, [[4, -84], [-52, -128], [148, -118], [-148, -118], [4, -124], [126, -40]][i % 6], [[30, -340], [-90, -330], [200, -260], [-190, -270], [70, -380], [150, -300]][i % 6])),
    ['abraham maid-1 maid-2 sheep-1', 2.8, 0, { jumps: 3.6 }], ['abraham maid-1 maid-2 sheep-1', 6.4, 0.2, { jumps: 0 }], ['sara', 4, 0, { sways: 6 }], ['air', 3, 1, { petals: 0.6 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('oak-1/crown').turn += 0.8 * swing(time, 1.1);
  of('flap').turn += 1.4 * swing(time, 1.7);
  LAUGHS.forEach((name, i) => { of(name).turn = 16 * swing(time, 6, i); });
  if (beat === LAUGH && since < 2) of('flap').turn += 3;
  if (beat === ISAAC) of('sara').turn = 2.4 * swing(time, 2.2);
}
