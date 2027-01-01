// Psalm 8 (docs/claude/vandring.md). One hill, from the evening to the next night: a child stands there beside David as he plays. The
// song of the children is a vault of light, the reader goes so far out that the child is one spark on the earth, and comes back.
import { each, holds, journey, row, swing } from '../walk-kit.js';

const [NAME, SONG, STARS, SMALL, CROWN, MORNING, FLOCK, SEA, NIGHT] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
export const clears = true;
export const beside = { psalm: 8, verse: '19.8.2', sky: 'dusk', land: 'galilee' };

/** The hill, as it is drawn: how far down the ground is at each side of the top. */
const HILL = -30;
const slope = (x) => HILL + 168 * (1 - Math.exp(-((Math.abs(x) / 250) ** 2.2)));
/** Down to the fish, and up again. */
const DOWN = [[SEA, 1.4, 3, 225], [NIGHT, 0, 2.8, -225]];
const [KIDS, FOES, SPARKS, BRICKS, CROWNS, SKY] = [row('kid', 3), row('foe', 4), row('spark', 6), Array.from({ length: 17 }, (_, i) => `dome/b${i + 1}`), Array.from({ length: 7 }, (_, i) => `crown/c${i + 1}`), row('st', 13)];
/** Where the stars are put, and how large: the first nine are seen on a phone. */
const PUT = [[-176, -330, 0.5], [-96, -404, 0.42], [-20, -318, 0.34], [70, -430, 0.5], [150, -352, 0.36], [214, -424, 0.44], [-222, -440, 0.36], [20, -386, 0.3], [-130, -280, 0.28], [-420, -380, 0.5], [420, -330, 0.46], [-620, -300, 0.4], [640, -400, 0.5]];
/** Who comes when everything is laid under the child's feet: [from, to, how far off, how large, how high the steps are, and how much further out they stand on a wide screen]. */
const BEASTS = { lamb: [250, 74, 0.2, 0.6, 7], sheep: [-260, -122, 0.3, 0.78, 6], cow: [270, 98, 0.44, 0.94, 4, 50], goat: [-290, -112, 0.5, 0.86, 7, -150], lion: [-300, -92, 0.1, 0.72, 4], deer: [360, 54, 0.74, 1, 8, 50], giraffe: [-390, -86, 1, 1.3, 4, -90], elephant: [440, 130, 1, 1.3, 3, 120], bear: [-360, -140, 0.4, 0.9, 4, -200], fox: [440, 124, 0.08, 0.6, 7] };
const ALL = Object.keys(BEASTS);
const FISHES = row('fish', 9);
const LAND = ['ridge-1', 'ridge-2', 'foot', 'hill', 'deep', 'david', 'child', 'kid-s', ...ALL, 'asleep-1', 'asleep-2', 'asleep-3', ...row('bird', 4)];

export const cast = {
  'ridge-1': { is: 'psalm-23/ridge-1', behind: true, over: -2, sharp: 0.4, travels: 350 }, 'ridge-2': { is: 'psalm-23/ridge-2', behind: true, over: -1, sharp: 0.5, travels: 350 }, foot: { behind: true, over: -2, sharp: 0.3, travels: 350 }, hill: { behind: true, over: 1, sharp: 0.7, travels: 350 }, deep: { behind: true, over: 7, sharp: 0.5, travels: 430 },
  space: { behind: true, over: -210, lit: true, sharp: 0.5 }, band: { behind: true, over: -200, lit: true, sharp: 0.4, travels: 680 }, ...each(SKY, (i) => (i ? { like: 'st-1', limbs: true, behind: true, over: -7, lit: true } : { is: 'day-4/star-1', behind: true, over: -7, lit: true })), moon: { is: 'day-4/moon', behind: true, over: -6, lit: true },
  david: { is: { plays: 'david.sit+harp:curls,bare', rests: 'david.sit:curls,bare' }, over: 5, shadow: 46 }, notes: { is: '#notes', over: 6, lit: true }, child: { is: { runs: 'child2.childrun', stands: 'child2.child', lifts: 'child2.childup', holds: 'child2.childhold' }, over: 6, shadow: 20, sharp: 1.2 }, crown: { over: 8, lit: true, sharp: 1.3 },
  mother: { is: { walks: 'woman3.hold+baby', sits: 'woman3.sit+baby' }, over: 4, shadow: 28 }, ...each(KIDS, (i) => ({ is: { runs: ['girl.childrun', 'child.childrun', 'girl2.childrun'][i], lifts: ['girl.childup', 'child.childup', 'girl2.childup'][i] }, over: 5, shadow: 18 })), dome: { over: 3, lit: true, sharp: 0.9 }, ...each(SPARKS, (i) => (i ? { like: 'spark-1', over: 9, lit: true } : { over: 9, lit: true })),
  foe: { is: { comes: 'soldier.walk+spear', stops: 'soldier.guard+spear', bows: 'soldier.kneelsad' } }, ...each(FOES, () => ({ like: 'foe', limbs: true, over: 4 })),
  globe: { over: 10, lit: true, sharp: 0.8 }, he: { like: 'spark-1', over: 11, lit: true },
  ...each(ALL, (i) => ({ is: `day-6/${ALL[i]}${ALL[i] === 'elephant' ? '-1' : ''}`, limbs: false, over: 4, shadow: 30 })), 'asleep-1': { is: 'day-7/lamb', over: 7 }, 'asleep-2': { is: 'day-7/sheep', over: 5 }, 'asleep-3': { is: 'day-7/lion', over: 7 }, 'kid-s': { is: 'child2.sleep', over: 6, shadow: 24 },
  ...each(row('bird', 4), (i) => ({ is: `day-5/bird-${i + 1}`, over: 9 })), ...each(FISHES, (i) => (i < 3 ? { is: `day-5/fish-${i + 1}`, limbs: false, over: 8 } : { like: `fish-${(i % 3) + 1}`, over: 8 })), whale: { is: 'day-5/whale', over: 7 }, turtle: { is: 'day-5/turtle', over: 9 },
};

export const first = {
  'ridge-1': { dx: -40, z: 2.3 }, 'ridge-2': { z: 1 }, foot: { z: 1 }, hill: { y: HILL, z: 0.26 }, deep: { y: 128, z: 0.16 }, space: { z: 0.95, show: 0 }, band: { y: -330, z: 0.9, show: 0 }, ...each(SKY, (i) => ({ dx: PUT[i][0], y: PUT[i][1], z: 0.86, size: 0.02, show: 0 })), moon: { dx: 118, y: -470, z: 0.85, size: 0.8, show: 0 },
  david: { dx: -46, y: HILL + 6, z: 0.25, pose: 'plays' }, notes: { dx: -20, y: -130, z: 0.24, size: 0.4, show: 0 }, child: { dx: 250, z: 0.24, face: -1, pose: 'runs' }, crown: { show: 0 }, 'crown/shine': { show: 0 }, ...each(CROWNS, (i) => ({ y: -330 - 20 * (i % 3), show: 0 })),
  mother: { dx: -250, z: 0.34, pose: 'walks' }, ...each(KIDS, (i) => ({ dx: [290, 330, -300][i], z: [0.27, 0.3, 0.32][i], face: [-1, -1, 1][i], pose: 'runs' })), dome: { y: HILL + 16, z: 0.29, size: 1, tall: 1.28 }, 'dome/fill': { show: 0 }, ...each(BRICKS, () => ({ size: 0.2, show: 0 })), ...each(SPARKS, () => ({ z: 0.22, size: 0.4, show: 0 })),
  ...each(FOES, (i) => ({ dx: [-270, 280, -330, 340][i], z: [0.27, 0.27, 0.34, 0.34][i], face: [1, -1, 1, -1][i], pose: 'comes' })), globe: { z: 0.24, show: 0 }, he: { z: 0.23, show: 0 },
  ...each(ALL, (i) => ({ x: BEASTS[ALL[i]][5] ?? 0, dx: BEASTS[ALL[i]][0], z: BEASTS[ALL[i]][2], size: BEASTS[ALL[i]][3], face: BEASTS[ALL[i]][0] > 0 ? -1 : 1 })), 'asleep-1': { dx: 76, z: 0.2, size: 0.62, show: 0 }, 'asleep-2': { dx: -112, z: 0.3, size: 0.8, show: 0 }, 'asleep-3': { dx: -66, z: 0.12, size: 0.86, show: 0 }, 'kid-s': { dx: 14, z: 0.2, size: 0.62, show: 0 },
  ...each(row('bird', 4), (i) => ({ dx: -300 - i * 46, y: -250 - [0, 44, 16, 70][i], z: 0.3, size: [0.62, 0.5, 0.56, 0.46][i] })), ...each(FISHES, (i) => ({ z: 0.15, size: [0.5, 0.42, 0.46, 0.36, 0.4, 0.34, 0.44, 0.36, 0.3][i] })), whale: { dx: -420, y: 320, z: 0.16, size: 1.1 }, turtle: { dx: 230, y: 236, z: 0.14, size: 0.6, face: -1 },
  world: { far: 0, up: 96, zoom: 1.2 }, sky: { is: 'dusk' },
};

export const beats = [
  // «Lord, our Lord, how majestic is your name in all the earth! You have set your glory in the heavens.»
  { verse: '19.8.1-2', lasts: 17, cues: [
    ['ridge-1 ridge-2 foot hill', 0, 0.5, { up: 1 }], ['david child', 0, 0, { up: 1 }], ['notes', 0, 0, { up: 1 }], ['child', 1, 3.6, { dx: 30 }, 'even'], ['child', 4.6, 0, { pose: 'stands' }], ['sky', 1.6, 4, 'evening'], ['band', 0, 0, { up: 1 }], ['sky', 6.6, 4, 'starry'], ['band', 10.4, 3.4, { show: 1 }], ['child', 11, 0, { pose: 'lifts' }], ['child', 15.4, 0, { pose: 'stands' }], ['notes', 15, 0, { up: 0 }],
  ] },
  // «Through the praise of children and infants you have established a stronghold against your enemies, to silence the foe and the avenger.»
  { verse: '19.8.3', lasts: 15.4, cues: [
    [`mother ${KIDS.join(' ')} ${FOES.join(' ')} dome ${SPARKS.join(' ')}`, 0, 0, { up: 1 }], ['world', 0, 2, { zoom: 1.02 }], ['mother', 0, 2.4, { dx: -88 }, 'even'], ['mother', 2.5, 0, { pose: 'sits' }], ['kid-1', 0, 1.8, { dx: 60 }, 'even'], ['kid-2', 0, 2.2, { dx: 86 }, 'even'], ['kid-3', 0.2, 2.2, { dx: -6 }, 'even'], ['kid-1', 1.9, 0, { pose: 'lifts' }], ['kid-2', 2.3, 0, { pose: 'lifts' }], ['kid-3', 2.5, 0, { pose: 'lifts' }], ['child', 2.2, 0, { pose: 'lifts' }],
    ['foe-1', 2, 4.4, { dx: -158 }, 'even'], ['foe-2', 2.2, 4.4, { dx: 160 }, 'even'], ['foe-3', 2.4, 4.4, { dx: -214 }, 'even'], ['foe-4', 2.6, 4.4, { dx: 216 }, 'even'], ...FOES.map((name, i) => [name, 6.4 + i * 0.2, 0, { pose: 'stops' }]), ...BRICKS.flatMap((name, i) => { const at = 3 + Math.min(i, 16 - i) * 0.42; return [[name, at, 0.2, { show: 1 }], [name, at, 0.5, { size: 1 }, 'pop']]; }),
    ['dome/fill', 6.6, 1.6, { show: 1 }], ...FOES.flatMap((name, i) => [[name, 9 + i * 0.35, 0, { pose: 'bows' }], [name, 10.6 + i * 0.2, 1.6, { show: 0 }]]), [FOES.join(' '), 13.2, 0, { up: 0 }],
    ['dome', 13, 2.4, { y: -300, size: 1.3 }, 'out'], ['dome', 13.2, 1.9, { show: 0 }], ['kid-1', 12.6, 0, { pose: 'runs', face: 1 }], ['kid-2', 12.4, 0, { pose: 'runs', face: 1 }], ['kid-3', 12.8, 0, { pose: 'runs', face: -1 }], ['kid-1', 12.6, 2.6, { dx: 330 }, 'even'], ['kid-2', 12.4, 2.4, { dx: 330 }, 'even'], ['kid-3', 12.8, 2.6, { dx: -340 }, 'even'], ['mother', 12.6, 0, { face: -1, pose: 'walks' }], ['mother', 12.6, 2.8, { dx: -330 }, 'even'], ['child', 12.6, 0, { pose: 'stands' }],
  ] },
  // «When I consider your heavens, the work of your fingers, the moon and the stars, which you have set in place,»
  { verse: '19.8.4', lasts: 10.6, cues: [
    [`mother ${KIDS.join(' ')} dome ${SPARKS.join(' ')}`, 0, 0, { up: 0 }], [`${SKY.join(' ')} moon`, 0, 0, { up: 1 }], ['world', 0, 3, { zoom: 1.08 }], ...SKY.flatMap((name, i) => { const at = 0.4 + (i < 9 ? i * 0.62 : (i - 9) * 1.3 + 0.3); return [[name, at, 0.2, { show: 1 }], [name, at, 0.8, { size: PUT[i][2] }, 'pop']]; }), ['moon', 5.8, 0.6, { show: 1 }], ['moon', 5.8, 1.6, { y: -360 }, 'out'], ['child', 1.4, 0, { pose: 'lifts' }], ['child', 9, 0, { pose: 'stands' }],
  ] },
  // «what is mankind that you are mindful of them, human beings that you care for them?»
  { verse: '19.8.5', lasts: 11, cues: [
    ['globe he space', 0, 0, { up: 1 }], ['globe he space', 10.6, 0, { up: 0 }],
  ] },
  // «You have made them a little lower than the angels and crowned them with glory and honor.»
  { verse: '19.8.6', lasts: 9.6, cues: [
    ['crown', 0, 0, { up: 1, show: 1 }], ...CROWNS.flatMap((name, i) => { const at = 0.6 + [3, 2, 4, 1, 5, 0, 6].indexOf(i) * 0.5; return [[name, at, 0.3, { show: 1 }], [name, at, 1.5, { y: 0 }, 'out']]; }), ['crown/shine', 5, 1.4, { show: 1 }], ['world', 0.4, 4, { zoom: 1.34, up: 84 }], ['child', 6, 0, { pose: 'lifts' }],
  ] },
  // «You made them rulers over the works of your hands; you put everything under their feet:»
  { verse: '19.8.7', lasts: 9.6, cues: [
    ['world', 0, 4.4, { zoom: 1.06, up: 96 }], ['sky', 0, 2.6, 'dawn'], [`${SKY.join(' ')}`, 0.4, 1.6, { show: 0 }], ['band', 0.4, 2, { show: 0 }], ['moon', 0.6, 2, { show: 0 }], ['sky', 3.2, 3.6, 'morning'], [`${SKY.join(' ')} moon`, 3, 0, { up: 0 }], ['child', 0.4, 0, { pose: 'stands' }], ['air', 4, 2, { petals: 0.5 }], ['lamb', 2.6, 0, { up: 1 }], ['lamb', 2.8, 3.6, { dx: BEASTS.lamb[1] }, 'even'], ['child', 6.6, 0, { pose: 'holds', face: 1 }],
  ] },
  // «all flocks and herds, and the animals of the wild,»
  { verse: '19.8.8', lasts: 10, cues: [
    [ALL.slice(1).join(' '), 0, 0, { up: 1 }], ...ALL.slice(1).map((name, i) => [name, [0, 0.4, 0.8, 2.2, 2.6, 3, 3.4, 2.4, 2.8][i], 3.6, { dx: BEASTS[name][1] }, 'even']), ['sky', 2, 5, 'day'], ['child', 7, 0, { pose: 'lifts' }],
  ] },
  // «the birds in the sky, and the fish in the sea, all that swim the paths of the seas.»
  { verse: '19.8.9', lasts: 12.4, cues: [
    [`${row('bird', 4).join(' ')} deep ${FISHES.join(' ')} whale turtle`, 0, 0, { up: 1 }], ['child', 0, 0, { pose: 'stands' }], ...row('bird', 4).map((name, i) => [name, i * 0.3, 6.4, { dx: 380 - i * 30 }, 'even']), ['air', 0, 2, { petals: 0 }], ['whale', 3.4, 9, { dx: 460 }, 'even'], ['turtle', 4, 8, { dx: -230 }, 'even'], ['crown', 1, 1.6, { show: 0 }], ['crown', 2.8, 0, { up: 0 }],
  ] },
  // «Lord, our Lord, how majestic is your name in all the earth!»
  { verse: '19.8.10', lasts: 14, cues: [
    ['sky', 0.4, 3, 'evening'], ['sky', 3.8, 3, 'starry'], [`asleep-1 asleep-2 asleep-3 kid-s ${SKY.join(' ')} moon`, 1, 0, { up: 1 }], ['lamb sheep lion child', 2, 1, { show: 0 }], ['asleep-1 asleep-2 asleep-3 kid-s', 2, 1, { show: 1 }], ['lamb sheep lion child', 3.1, 0, { up: 0 }], [row('bird', 4).join(' '), 1, 0, { up: 0 }], [`${FISHES.join(' ')} whale turtle deep`, 2.9, 0, { up: 0 }], ['cow goat deer giraffe elephant bear fox', 2.2, 1.6, { show: 0 }], ['cow goat deer giraffe elephant bear fox', 4, 0, { up: 0 }],
    ['moon', 1, 0, { y: -360 }], [SKY.join(' '), 4, 1.4, { show: 1 }, 'smooth', 0.14], ['moon', 4.4, 1.6, { show: 1 }], ['band', 5, 3, { show: 1 }], ['notes', 3, 0, { up: 1 }], ['world', 3, 8, { zoom: 1.16 }],
  ] },
];

// ── What goes on all the time ──

/** From the child to the whole earth, and back: 0 is beside them, and 1 is where the earth is seen round. */
const out = (beat, since) => { const u = beat === SMALL ? Math.min(Math.max((since - 0.3) / 3.6, 0), 1) * (1 - Math.min(Math.max((since - 7) / 3.4, 0), 1)) : 0; return u * u * (3 - 2 * u); };

export function moves({ time, beat, since, of, during }) {
  const { far: down } = journey(DOWN, during);
  // Everybody stands on the hill.
  of('child').y += slope(of('child').dx) + 8; for (const name of ['mother', 'kid-s', ...KIDS, ...FOES, 'asleep-1', 'asleep-2', 'asleep-3']) of(name).y += slope(of(name).dx) + 8;
  for (const name of ALL) { const [, , , , high, x = 0] = BEASTS[name]; of(name).y += (slope(of(name).dx + x) + 8) * (x ? 0.5 : 1) - (beat >= MORNING && Math.abs(of(name).dx - BEASTS[name][1]) > 2 ? high * Math.abs(swing(time, 7, ALL.indexOf(name))) : 0); of(name).turn += 1.4 * swing(time, 1.3, ALL.indexOf(name)); }
  for (const name of ['lion', 'fox']) of(name).y += 30;
  of('asleep-3').y += 26;
  // The stars of heaven, and the song.
  ['s1', 's2', 's3'].forEach((name, i) => { of(`band/${name}`).show = 0.7 + 0.3 * swing(time, 1.4, i * 2.1); });
  SKY.forEach((name, i) => { of(`${name}/halo`).size = 1 + 0.16 * swing(time, 1.7, i * 1.3); });
  const u = (time * 0.42) % 1; Object.assign(of('notes'), { y: HILL - 104 - 60 * u, dx: -24 + 12 * Math.sin(time * 1.4), show: (beat === NAME || (beat === NIGHT && since > 3) ? 1 : 0) * Math.sin(u * Math.PI) });
  const sings = beat === SONG && since > 2.4 && since < 12.4;
  for (const name of [...KIDS, 'child']) if (sings || (beat === NAME && since > 11 && since < 15.4)) of(name).y -= 7 * Math.abs(swing(time, 4.6, KIDS.indexOf(name)));
  SPARKS.forEach((name, i) => { const v = (time * 0.62 + i / 6) % 1; const at = [62, 90, -10, 30, -82, -46][i]; const to = [104, 60, -40, 20, -104, -76][i]; Object.assign(of(name), { dx: at + (to - at) * v, y: HILL - 84 - v * [30, 74, 62, 80, 30, 64][i], size: 0.3 + 0.25 * Math.sin(v * Math.PI), show: sings ? Math.sin(v * Math.PI) : 0 }); });
  BRICKS.forEach((name, i) => { if (beat === SONG && since > 7) of(name).size *= 1 + 0.03 * swing(time, 3, i * 0.7); });
  holds(of, 'child', 'crown', 0, -112, 0.01); of('crown').y += 3 * swing(time, 1.6);
  // Out to the whole earth: the hill, and all on it, is a dot, and then one light.
  const e = out(beat, since);
  if (e > 0) {
    const size = Math.exp(Math.log(9) + e * Math.log(0.86 / 9)); const top = HILL * (1 - e) - 226 * e;
    for (const name of ['hill', 'david', 'child', 'foot', 'ridge-2', 'ridge-1']) { const it = of(name); const k = size / 9; it.size *= k; it.dx *= k; it.y = top + (it.y - HILL) * k + 260 * (/^(ridge|foot)/.test(name) ? e : 0); it.show *= Math.max(0, 1 - e * 2.6); }
    of('space').show = Math.min(1, e * 3); Object.assign(of('globe'), { y: top + 120 * size, size, show: Math.min(1, e * 3.2) }); of('globe/ball').turn = 7 * e;
    Object.assign(of('he'), { y: top - 2, size: 0.5 + 0.1 * swing(time, 2.6), show: Math.min(1, Math.max(0, e * 3 - 1)) });
  } else for (const name of ['globe', 'he', 'space']) of(name).show = 0;
  // The birds, and the paths of the sea.
  row('bird', 4).forEach((name, i) => { const flap = 28 * swing(time, 8.4, i); of(`${name}/wing-f`).turn = flap; of(`${name}/wing-b`).turn = flap * 0.8; of(name).y += 8 * swing(time, 2, i); });
  FISHES.forEach((name, i) => { const side = i % 2 ? -1 : 1; const v = (time * (0.07 + (i % 4) * 0.012) + i * 0.137) % 1; Object.assign(of(name), { dx: side * (-420 + 840 * v), y: 172 + ((i * 53) % 170) + 7 * swing(time, 1.9, i), face: side, turn: 4 * swing(time, 2.4, i) }); });
  of('whale/tail').turn = 9 * swing(time, 2); of('whale').y += 10 * swing(time, 0.9); of('turtle/front').turn = 16 * swing(time, 2.2); of('turtle/back').turn = -12 * swing(time, 2.2); of('turtle').y += 8 * swing(time, 1.1);
  of('deep').dx += 6 * swing(time, 0.8);
  if (down) for (const name of [...LAND, ...FISHES, 'whale', 'turtle', 'crown', 'notes']) of(name).y -= down;
}
