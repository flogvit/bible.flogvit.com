// The scrolls that were hidden in the caves by the Dead Sea when the Romans came, as it is told on the road the book came
// (docs/claude/book-road.md). The Bible has no verse for it. What goes through it is the one scroll: there is light in it
// when it is rolled up, and the light is still there when the sun has gone over the cave for longer than anyone counts.

import { acts, DUST, each, holds, puff, row, swing, thump } from '../walk-kit.js';

const [PACKED, UP, WAITS] = [0, 1, 2];
const JARS = row('jar', 6), FOLK = ['one', 'two', 'three'];
const IN_CAVE = [[18, 0.3, 1.66], [-62, 0.36, 1.5], [-118, 0.3, 1.56], [86, 0.38, 1.46], [134, 0.3, 1.5], [52, 0.47, 1.4]];
/** A day and a night in the cave, and how many of them go by. */
const [ROUND, FROM, ROUNDS] = [2.4, 1.2, 5];

export const clears = true;
export const cast = {
  sheet: { over: 12, lit: true, sharp: 1.2 }, roll: { over: 6, lit: true, sharp: 1.4 }, 'jar-1': { behind: true, over: 8, lit: 'gleam', shadow: 30, sharp: 1.3 }, ...each(JARS.slice(1), () => ({ like: 'jar-1', limbs: true, behind: true, over: 8, shadow: 30 })),
  one: acts('old3:linen/wool', 'holds tends stands points carries=carry', { behind: true, limbs: false }), two: acts('man4:linen/wool', 'holds tends stands wonders carries=carry', { behind: true, limbs: false }), three: acts('man6:linen/wool', 'stands tends wonders walks carries=carry looks=back', { behind: true, limbs: false }),
  romans: { is: 'soldiers', behind: true, over: 2 }, 'romans-2': { like: 'romans', behind: true, over: 1 }, settle: { behind: true, lit: true, over: 1 },
  moab: { behind: true, over: 0, sharp: 0.36 }, crags: { is: 'david-spares-saul-1/crags', behind: true, over: 0, sharp: 0.8, travels: 90 }, cave: { behind: true, over: 0, travels: 90 }, shaft: { over: 2, lit: true }, stone: { behind: true, over: 14, sharp: 1.2 }, shards: { behind: true, over: 9 }, goat: { is: 'goat', behind: true }, 'dust-1': DUST['dust-1'],
};

export const first = {
  sheet: { dx: 0, y: -262, z: 0.36, size: 1.02, show: 0 }, roll: { dx: 0, y: -232, z: 0.3, size: 1.5, show: 0 }, 'roll/cloth': { tall: 0.02, show: 0 }, 'jar-1': { dx: 0, z: 0.28, size: 1.66 }, ...each(JARS.slice(1), (i) => ({ dx: [-142, 142, -108, 104, 0][i], z: [0.3, 0.34, 0.42, 0.46, 0.3][i], size: 1.5 })),
  ...each(JARS.map((name) => `${name}/lid`), () => ({ y: -70, show: 0 })), ...each([...JARS.map((name) => `${name}/gleam`), ...JARS.map((name) => `${name}/dust`)], () => ({ show: 0 })), one: { dx: -76, z: 0.34, pose: 'holds' }, two: { dx: 74, z: 0.36, face: -1, pose: 'holds' }, three: { dx: 40, z: 0.5, face: -1, pose: 'stands' },
  romans: { dx: 130, z: 1.7, y: 60 }, 'romans-2': { dx: 300, z: 1.9, y: 60 }, settle: { dx: 112, y: -14, z: 0.6, size: 0.66, show: 0 }, moab: { z: 1.9 }, crags: { dx: 0, y: -96, z: 0.8 }, cave: { z: 0.82 }, shaft: { dx: 0, z: 0.8, show: 0 }, stone: { dx: 134, y: -640, z: 0.29, size: 1.5 }, shards: { dx: 134, z: 0.29, size: 1.3 }, goat: { dx: -30, y: -270, z: 0.84, size: 0.94, face: -1 }, world: { far: 0, bare: 1 }, sky: { is: 'red' },
};

const day = (k) => FROM + k * ROUND;

export const beats = [
  // They roll up what they have copied, put linen round it, and a lid on. Those who come have spears.
  { lasts: 12, cues: [
    ['world', 0, 0, { night: -0.4 }], ['moab', 0, 0.4, { up: 1 }], ['jar-1 jar-2 jar-3 jar-4 jar-5', 0, 0.4, { up: 1 }, 'pop', 0.07], ['one two three', 0.2, 0.4, { up: 1 }, 'pop', 0.1], ['sheet', 0.5, 0, { up: 1 }], ['sheet', 0.5, 0.5, { show: 1 }], ['sheet', 2.4, 0.9, { wide: 0.1 }], ['sheet', 3.2, 0.2, { show: 0 }], ['roll', 3.1, 0, { up: 1 }], ['roll', 3.1, 0.2, { show: 1 }], ['roll/cloth', 3.7, 0, { show: 1 }], ['roll/cloth', 3.7, 0.8, { tall: 1 }],
    ['roll', 4.8, 0.7, { y: -22 }, 'fall'], ['roll', 5.5, 0, { up: 0 }], ['jar-1/gleam', 5.4, 0.4, { show: 1 }], ['jar-1/lid', 5.9, 0, { show: 1 }], ['jar-1/lid', 5.9, 0.4, { y: 0 }, 'fall'], ['jar-1', 6.3, 0, { tall: 0.94 }], ['jar-1', 6.31, 0.4, { tall: 1 }, 'ring'], ['one', 1.6, 0, { pose: 'tends', face: 1 }], ['two', 2, 0, { pose: 'tends' }],
    ...['jar-2', 'jar-3', 'jar-4', 'jar-5'].flatMap((name, i) => [[`${name}/lid`, 2.6 + i * 0.9, 0, { show: 1 }], [`${name}/lid`, 2.6 + i * 0.9, 0.4, { y: 0 }, 'fall']]),
    ['romans romans-2', 6.6, 0, { up: 1 }], ['romans romans-2', 6.6, 1.6, { y: 0 }, 'out', 0.3], ['romans', 8.2, 4, { dx: 90, z: 1.5 }, 'even'], ['romans-2', 8.2, 4, { dx: 240, z: 1.7 }, 'even'], ...[7.2, 8, 8.8, 9.6].flatMap((at) => thump(at, 2)), ['three', 7.4, 0, { pose: 'wonders', face: 1 }], ['one', 7.8, 0, { pose: 'points' }], ['two', 8, 0, { pose: 'stands', face: 1 }], ['sky', 8.6, 2.6, 'dusk'],
    ['two', 10, 0, { pose: 'tends', face: -1 }], ['three', 10.2, 0, { pose: 'tends', face: -1 }],
  ] },
  // Up to the caves with it, one after another, while there is smoke where they lived.
  { lasts: 12, cues: [
    ['jar-1 jar-2 jar-3 jar-4 jar-5 moab romans romans-2 one two three', 0, 0.4, { up: 0 }], ['sky', 0, 1, 'dusk'], ['crags', 0, 0.5, { up: 1 }], ['world', 0.2, 1, { night: -0.2 }], ['settle', 3, 0, { up: 1 }], ['settle', 3, 2.4, { show: 1 }], [JARS.map((name) => `${name}/gleam`).join(' '), 0, 0, { show: 0 }],
    ...FOLK.flatMap((name, i) => { const at = 0.6 + i * 1.5; return [[name, at, 0, { up: 1, show: 1, dx: -190, y: 0, z: 0.16, face: 1, pose: 'carries' }], [`jar-${i + 1}`, at, 0, { up: 1, show: 1 }], [name, at, 3, { dx: 72, y: -30, z: 0.44 }, 'even'], [name, at + 3, 0, { face: -1 }], [name, at + 3, 2.4, { dx: 0, y: -94, z: 0.78 }, 'even'], [name, at + 5.4, 0.3, { show: 0 }], [`jar-${i + 1}`, at + 5.4, 0.3, { show: 0 }]]; }),
    ['sky', 5, 2.4, 'starry'], ['world', 5, 2.4, { night: 0.42 }],
    // He who was last stands there for a moment.
    ['three', 9.3, 0, { pose: 'looks', face: 1 }], ['three', 9.3, 0.4, { show: 1 }], ['three', 11, 0, { pose: 'wonders', face: 1 }],
  ] },
  // The sun goes over, and the moon goes over. Nobody knows that they are there.
  { lasts: 17, cues: [
    ['crags settle one two three', 0, 0.4, { up: 0 }], ['cave moab', 0, 0.4, { up: 1 }], ['world', 0, 0.4, { night: 0.44 }], ['shaft', 0.2, 0, { up: 1 }], ...JARS.flatMap((name, i) => [[name, 0, 0, { dx: IN_CAVE[i][0], y: 0, z: IN_CAVE[i][1], size: IN_CAVE[i][2], face: 1, turn: 0, show: 1 }], [name, 0.1, 0.4, { up: 1 }], [`${name}/lid`, 0, 0, { y: 0, show: 1 }], [`${name}/dust`, 4, 9, { show: 1 }]]), ['jar-1/gleam', 0, 0, { show: 1 }],
    ...Array.from({ length: ROUNDS }, (_, k) => [['sky', day(k), 0.9, 'day'], ['world', day(k), 0.9, { night: 0.08 }], ...(k < ROUNDS - 1 ? [['sky', day(k) + ROUND / 2, 0.9, 'starry'], ['world', day(k) + ROUND / 2, 0.9, { night: 0.44 }]] : [])]).flat(),
    // One of them is not there any more when somebody comes.
    ['stone', 6.4, 0, { up: 1 }], ['stone', 6.4, 0.6, { y: 0 }, 'fall'], ...thump(7, 4), ['jar-5', 7, 0, { up: 0 }], ['shards', 7, 0, { up: 1 }], ...puff(1, 7, 0, 0.27, 1.1), ['dust-1', 7, 0, { dx: 134 }], ['stone', 7, 0.5, { dx: 112, turn: 40 }, 'out'],
    ['goat', 14, 0, { up: 1, y: -170 }], ['goat', 14.2, 0.7, { y: -270 }, 'out'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === PACKED) { of('sheet').turn = 0.6 * swing(time, 1.1); of('romans').y -= 2 * Math.abs(swing(time, 5)); of('romans-2').y -= 2 * Math.abs(swing(time, 5, 1)); }
  if (beat === UP) { FOLK.forEach((name, i) => { const jar = `jar-${i + 1}`; holds(of, name, jar, 15, -46, -0.02); of(jar).size = 0.78; of(jar).turn = 8 * of(name).face; of(name).jumps = 4; }); if (since > 9) of('jar-3').show = 0; of('settle/glow').size = 1 + 0.08 * swing(time, 2.3); of('settle/smoke').turn = 3 * swing(time, 0.7); }
  if (beat === WAITS) {
    // The light comes in on one side in the morning, and is on the other when it goes.
    const round = (since - FROM + 0.3) / ROUND, now = round % 1, last = round >= ROUNDS - 1;
    const lit = round < 0 ? 0 : last ? Math.min(1, now * 3) : Math.max(0, Math.sin(Math.min(1, now / 0.62) * Math.PI));
    of('shaft').show = lit; of('shaft/all').turn = last ? Math.max(-2, 24 - now * 52) : 24 - 48 * Math.min(1, now / 0.62);
    of('jar-1/gleam').show = 0.35 + 0.65 * (1 - lit);
    if (since > 14.9) of('goat').turn = 2 * swing(time, 2.6);
  }
}
