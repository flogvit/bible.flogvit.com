// The ten virgins, Matthew 25,1–13 (docs/claude/vandring.md). Ten lights come walking, and nobody can see a difference.
// At midnight five of them go out.
import { comes, each, leaves, row, sound, swing, thump, VOICE } from '../walk-kit.js';

const [COME, SLEEP, CRY, GOES_IN, SHUT, WATCH] = [0, 1, 2, 3, 4, 5];
const [GIRLS, LAMPS, JARS] = [row('girl', 10), row('lykt', 10), row('krus', 5)];
const LOOKS = ['girl', 'woman3', 'girl2', 'woman6', 'maid', 'child3', 'woman', 'young', 'woman2', 'maid2'];
LOOKS[7] = 'greekwoman';
/** The wise are 0 2 4 6 8, and the foolish stand between them. */
const WISE = [0, 2, 4, 6, 8], FOOLISH = [1, 3, 5, 7, 9];
const PLACE = [[-132, 0.42], [-100, 0.2], [-70, 0.44], [-38, 0.2], [-8, 0.42], [22, 0.2], [52, 0.44], [82, 0.22], [110, 0.42], [134, 0.24]];
const names = (which, from = GIRLS) => which.map((i) => from[i]).join(' ');
const part = (which, limb) => which.map((i) => `${LAMPS[i]}/${limb}`).join(' ');
const EVERY = [...WISE, ...FOOLISH];

export const beside = { story: 'de-ti-jomfruene', verse: '40.25.1', sky: 'evening', land: 'city' };

export const cast = {
  homes: { is: 'resurrection/town', behind: true, sharp: 0.42 }, street: { is: 'resurrection/street', behind: true, over: 0, sharp: 0.55 }, portal: { behind: true, lit: 'inside light win-l win-r', over: 2 }, ...VOICE,
  ...each(GIRLS, (i) => ({ is: { walks: `${LOOKS[i]}.walk`, stands: `${LOOKS[i]}.hold`, sleeps: `${LOOKS[i]}.sitsad`, ...(i % 2 ? { begs: `${LOOKS[i]}.give`, sad: `${LOOKS[i]}.weep` } : { glad: `${LOOKS[i]}.up` }) }, over: 6, shadow: 26 })), ...each(LAMPS, (i) => (i ? { like: 'lykt-1', limbs: true, over: 9, lit: true } : { over: 9, lit: true, sharp: 1.3 })), ...each(JARS, (i) => (i ? { like: 'krus-1', over: 10 } : { over: 10 })),
  groom: { is: { walks: 'groom.walk', stands: 'groom.stand', welcomes: 'groom.bless' }, over: 8, shadow: 30, lit: true }, 'torch-1': { is: 'servant.walk+torch', over: 7, shadow: 28, lit: true }, 'torch-2': { is: 'servant2.walk+torch', over: 9, shadow: 28, lit: true },
};

export const first = {
  homes: { dx: -60, z: 1.4 }, street: { dx: 20, z: 0.9 }, portal: { dx: 84, z: 0.66 }, 'portal/light': { show: 0 }, voice: { z: 0.3 }, ...each(GIRLS, (i) => ({ x: -90, dx: -250, z: PLACE[i][1], size: 0.9, pose: 'walks' })), ...each(LAMPS, () => ({ size: 0.9 })), ...each(LAMPS.map((name) => `${name}/smoke`), () => ({ show: 0, size: 0.4 })), ...each(JARS, () => ({ size: 0.8 })),
  groom: { z: 0.3 }, 'torch-1': { z: 0.36 }, 'torch-2': { z: 0.22 }, world: { far: 0, night: 0.2 }, sky: { is: 'evening' },
};

export const beats = [
  // «Ten virgins took their lamps and went out to meet the bridegroom. Five were foolish and five were wise.»
  { verse: '40.25.1', lasts: 10.4, cues: [
    ['homes street portal', 0, 0.5, { up: 1 }], ...GIRLS.flatMap((name, i) => { const at = 0.5 + (9 - i) * 0.34; return [[[name, LAMPS[i], ...(i % 2 ? [] : [JARS[i / 2]])].join(' '), at, 0, { up: 1 }], [name, at, 1.8 + i * 0.05, { x: 0, dx: PLACE[i][0] }, 'even'], [name, at + 1.8 + i * 0.05, 0, { pose: 'stands' }]]; }),
    [JARS.join(' '), 6.6, 0.3, { size: 1.5 }, 'pop', 0.22], [JARS.join(' '), 7, 0.4, { size: 0.8 }, 'smooth', 0.22],
  ] },
  // «The bridegroom was long in coming, and they all grew drowsy and fell asleep.»
  { verse: '40.25.5', lasts: 8.6, cues: [
    ['sky', 0, 3, 'starry'], ['world', 0, 3, { night: 0.5 }], [names([4, 1, 8, 3, 6, 9, 0, 5, 2, 7]), 1.4, 0, { pose: 'sleeps' }, 'smooth', 0.24], [part(EVERY, 'flame'), 3, 4, { size: 0.55 }, 'smooth', 0.1], [part(EVERY, 'glow'), 3, 4, { size: 0.6, show: 0.5 }, 'smooth', 0.1],
  ] },
  // «At midnight there was a cry: Look, the bridegroom! … ‹Give us some of your oil. Our lamps are going out.›»
  { verse: '40.25.8', lasts: 13, cues: [
    ...sound(0.3, { dx: -60, y: -190 }), ...sound(1.2, { dx: -60, y: -190 }), [names([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), 1, 0, { pose: 'stands' }, 'smooth', 0.12], ...WISE.flatMap((i, n) => [[JARS[n], 3 + n * 0.3, 0.4, { turn: 74 }], [JARS[n], 4 + n * 0.3, 0.3, { turn: 0 }], [`${LAMPS[i]}/flame`, 3.5 + n * 0.3, 0.5, { size: 1.35 }, 'pop'], [`${LAMPS[i]}/flame`, 4.1 + n * 0.3, 0.5, { size: 1.1 }], [`${LAMPS[i]}/glow`, 3.5 + n * 0.3, 0.8, { size: 1.3, show: 1 }], [GIRLS[i], 4.5 + n * 0.3, 0, { pose: 'glad' }]]),
    ...FOOLISH.flatMap((i, n) => [[`${LAMPS[i]}/flame`, 5 + n * 0.5, 0.9, { size: 0.1, show: 0 }], [`${LAMPS[i]}/glow`, 5 + n * 0.5, 0.9, { show: 0 }], [`${LAMPS[i]}/smoke`, 5.7 + n * 0.5, 0.3, { show: 0.9 }], [`${LAMPS[i]}/smoke`, 5.7 + n * 0.5, 2, { size: 1.1, y: -16 }, 'out'], [`${LAMPS[i]}/smoke`, 6.7 + n * 0.5, 1, { show: 0 }]]), [names(FOOLISH), 8.6, 0, { pose: 'begs' }, 'smooth', 0.1], [names(WISE), 9.8, 0.16, { turn: -4 }], [names(WISE), 9.96, 0.2, { turn: 4 }], [names(WISE), 10.16, 0.2, { turn: 0 }], [names(FOOLISH), 10.8, 0, { pose: 'sad' }, 'smooth', 0.1],
  ] },
  // «While they were on their way to buy, the bridegroom came. Those who were ready went in with him, and the door was shut.»
  { verse: '40.25.10', lasts: 12.4, cues: [
    ...FOOLISH.flatMap((i, n) => [...leaves(GIRLS[i], 0.2 + n * 0.14, 1.8, -1), [LAMPS[i], 2 + n * 0.14, 0, { up: 0 }]]), ['portal/leaf-l portal/leaf-r', 1.8, 0.8, { wide: 0.16 }], ['portal/arch', 1.8, 0.8, { show: 0 }], ['torch-1 torch-2', 2.4, 0, { up: 1, x: -90, dx: -250 }], ...comes('groom', 2.2, 2.2, -4, 'welcomes'), ['torch-1', 2.4, 2.2, { x: 0, dx: -56 }, 'even'], ['torch-2', 2.5, 2.2, { x: 0, dx: -78 }, 'even'], [names(WISE), 3.2, 0, { pose: 'glad' }, 'smooth', 0.1],
    ['groom', 5.8, 0, { pose: 'walks', face: 1 }], ['groom', 5.8, 1.5, { dx: 84, z: 0.64, size: 0.9 }, 'even'], ['groom', 7.4, 0.3, { show: 0 }], ...WISE.flatMap((i, n) => { const at = 6.2 + n * 0.42; return [[GIRLS[i], at, 0, { pose: 'walks', face: 1 }], [GIRLS[i], at, 1.5, { dx: 84, z: 0.64, size: 0.8 }, 'even'], [LAMPS[i], at, 1.5, { size: 0.8 }], [[GIRLS[i], LAMPS[i], JARS[n]].join(' '), at + 1.5, 0.3, { show: 0 }]]; }), ['torch-1 torch-2', 7.8, 1.5, { dx: 84, z: 0.64, size: 0.9 }, 'even'], ['torch-1 torch-2', 9.3, 0.3, { show: 0 }],
    ['portal/arch', 10, 0.3, { show: 1 }], ['portal/leaf-l portal/leaf-r', 10, 0.4, { wide: 1 }, 'fall'], ...thump(10.4, 8), ['portal/light', 10.5, 0.4, { show: 0.9 }],
  ] },
  // «Later the others came too. ‹Lord, lord, open to us!› … ‹I do not know you.›»
  { verse: '40.25.12', lasts: 11, cues: [
    ...FOOLISH.flatMap((i, n) => { const at = 0.5 + n * 0.16; return [[GIRLS[i], at, 0, { up: 1, show: 1, x: -90, dx: -250, z: [0.34, 0.24, 0.4, 0.2, 0.3][n], face: 1, pose: 'walks' }], [LAMPS[i], at, 0, { up: 1 }], [`${LAMPS[i]}/flame`, at, 0, { show: 1, size: 0.9 }], [`${LAMPS[i]}/glow`, at, 0, { show: 0.9, size: 1 }], [GIRLS[i], at, 2.1, { x: 0, dx: [-96, -44, -4, 24, 64][n] }, 'even'], [GIRLS[i], at + 2.1, 0, { pose: 'stands' }]]; }), ...[3.6, 4.1, 4.6].flatMap((at) => [['girl-10', at, 0, { pose: 'begs' }], ...thump(at + 0.1, 2.5)]), [names(FOOLISH), 5.4, 0, { pose: 'begs' }, 'smooth', 0.12], ['portal/light', 6.6, 2, { show: 0.35 }], ['portal/win-l portal/win-r', 7, 1, { show: 0 }], [names(FOOLISH), 8, 0, { pose: 'sad' }, 'smooth', 0.2],
  ] },
  // «So keep watch, for you know neither the day nor the hour.»
  { verse: '40.25.13', lasts: 6, cues: [
    [names(FOOLISH), 0, 1.6, { show: 0 }], [names([1, 3, 7, 9], LAMPS), 0, 1.6, { show: 0 }], ['girl-6', 0, 0, { z: 0.4 }], ['world', 0.2, 0, { at: 'lykt-6', up: 10 }], ['world', 0.4, 4, { zoom: 1.5, night: 0.62 }], ['lykt-6/flame', 1, 2, { size: 1.15 }], ['lykt-6/glow', 1, 3, { size: 1.8, show: 1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  GIRLS.forEach((name, i) => {
    const [it, lamp] = [of(name), of(LAMPS[i])];
    const down = it.pose === 'sleeps', up = it.pose === 'glad';
    if (beat !== WATCH || i !== 5) Object.assign(lamp, { x: it.x, dx: it.dx + (down ? 30 : 21) * it.face * it.size, y: it.y - (down ? 4 : up ? 124 : 74) * it.size, z: it.z - 0.012, face: it.face });
    of(`${LAMPS[i]}/flame`).size *= 1 + 0.08 * swing(time, 9, i * 1.9); of(`${LAMPS[i]}/flame`).turn = 5 * swing(time, 5, i);
    if (i % 2 === 0) { const jar = of(JARS[i / 2]); Object.assign(jar, { x: it.x, dx: it.dx - (down ? 30 : 17) * it.face * it.size, y: it.y - (down ? 2 : jar.turn > 6 ? 96 : 60) * it.size, z: it.z - 0.014 }); if (jar.turn > 6) jar.dx = it.dx + 2; }
    if (down) it.y += 1.2 * swing(time, 1.9, i);
  });
  if (beat === SLEEP || beat === CRY || beat === COME) of('portal').turn = 0;
}
