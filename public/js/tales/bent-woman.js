// The woman who was bent, Luke 13,10–17 (docs/claude/vandring.md). For eighteen years she has seen the ground and what
// goes by on it. Then somebody asks for her, and the first she sees is a face.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const [GROUND, CALLED, OX, GLAD] = [0, 1, 2, 3];
const FOLK = row('folk', 5), FALLS = ['petal-1', 'petal-2', 'petal-3', 'leaf-1', 'leaf-2', 'leaf-3'], SHOES = row('shoes', 3);

export const beside = { story: 'helbredelsen-av-kvinnen-pa-sabbaten', verse: '42.13.13', sky: 'day', land: 'hills' };

export const cast = {
  floor: { behind: true, over: 0, sharp: 0.7, travels: 320 }, ...each(SHOES, (i) => (i ? { like: 'shoes-1', limbs: true, over: 4 } : { over: 4 })), ...each(FALLS, () => ({ over: 5 })), own: { over: 7 },
  sal: { is: 'synagogue-capernaum/sal', behind: true, over: -4, sharp: 0.6, lit: 'flame', travels: 110 }, jesus: acts('jesus', 'speaks stands reaches blesses points', { over: 8, lit: true }), woman: acts('oldwoman', 'bends=run leans=staff+staff stands wonders cheers', { over: 9 }), bent: { is: 'oldwoman.bow', over: 9 }, cord: { over: 10 }, 'cord-2': { like: 'cord', limbs: true, over: 10 }, ...each(FOLK, (i) => acts(['man4', 'woman2', 'old3', 'man9', 'woman5'][i], 'sits lifts stands cheers wonders', { over: 5 })), ruler: acts('scribe2', 'stands points calls grieves walks gives pulls', { over: 6 }),
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), stall: { over: 2, behind: true }, trough: { over: 9 }, ox: { is: { stands: 'a-ox' }, over: 7, shadow: 60 }, 'say-1': { is: 'deaf-mute/say-1', over: 21, lit: true }, 'say-2': { is: 'deaf-mute/say-2', over: 21, lit: true }, 'say-4': { is: 'deaf-mute/say-4', over: 21, lit: true },
};
delete cast['cord-2']; delete cast.bent;

export const first = {
  floor: { z: 0.5, y: 0, size: 1.3 }, ...each(SHOES, (i) => ({ dx: [-130, 130, -130][i], y: [-330, -180, -420][i], z: 0.34, turn: [90, -90, 90][i] })), ...each(FALLS, (i) => ({ dx: [-70, 40, 96, -96, 10, 74][i], y: [-470, -430, -500, -460, -520, -440][i], z: 0.33, show: 0, size: 1.2 })), own: { dx: 0, y: -90, z: 0.2 },
  sal: { z: 0.66 }, jesus: { dx: -40, z: 0.34, pose: 'speaks' }, woman: { dx: 126, z: 0.3, face: -1, pose: 'bends' }, cord: { dx: 100, y: 0, z: 0.29 }, ...each(FOLK, (i) => ({ dx: [-164, -120, 84, 126, 168][i], y: -38, z: 0.6, face: i > 1 ? -1 : 1 })), ruler: { dx: -112, z: 0.4, face: 1 }, ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, stall: { dx: -70, z: 0.5 }, trough: { dx: 104, z: 0.24 }, ox: { dx: -52, z: 0.36, size: 1 }, ...Object.fromEntries(['say-1', 'say-2', 'say-4'].map((name, i) => [name, { dx: [-116, 74, 124][i], y: -146, z: 0.28, size: 0.1, show: 0 }])), world: { bare: 1, far: 0 }, sky: { is: 'day' },
};
const IN = `sal jesus ${FOLK.join(' ')} ruler`;
const pops = (name, at, over) => [[name, at, 0, { up: 1, show: 1, size: 0.1 }], [name, at + 0.01, 0.35, { size: 0.9 }, 'pop'], [name, at + over, 0.3, { size: 0.1, show: 0 }]];

export const beats = [
  // «She had been bent double for eighteen years, and could not straighten up at all.»
  { verse: '42.13.11', lasts: 11, cues: [
    ['floor own', 0, 0.5, { up: 1 }], ['floor', 0.6, 10.2, { y: 300 }, 'even'], [FALLS.join(' '), 0.6, 0, { up: 1 }], ...FALLS.flatMap((name, i) => [[name, 1 + i * 1.1, 0.5, { show: 1, turn: 40 }], [name, 1 + i * 1.1, 4.6, { y: 60 }, 'even'], [name, 5.2 + i * 1.1, 0.4, { show: 0 }]]), [SHOES.join(' '), 0.8, 0, { up: 1 }], ['shoes-1', 1.4, 3.4, { dx: 330, y: -250 }, 'even'], ['shoes-2', 4.2, 3.4, { dx: -330, y: -90 }, 'even'], ['shoes-3', 7.2, 3.2, { dx: 330, y: -330 }, 'even'],
  ] },
  // «Woman, you are set free.» And at once she straightened up.
  { verse: '42.13.12-13', lasts: 13.4, cues: [
    ['floor own', 0, 0.4, { up: 0 }], [`${FALLS.join(' ')} ${SHOES.join(' ')}`, 0, 0.1, { up: 0 }], [IN, 0.2, 0.5, { up: 1 }], ['woman cord', 0.5, 0.4, { up: 1 }], ['jesus', 1.6, 0, { pose: 'points', face: 1 }], ['woman cord', 2.4, 2.2, { dx: 46 }, 'even'], ['cord', 2.4, 2.2, { dx: 20 }, 'even'], ['jesus', 4.8, 0, { pose: 'reaches' }], ['jesus', 4.8, 0.5, { dx: -18 }], ['world', 0, 0, { at: 'woman', up: 80 }], ['world', 4.6, 2, { zoom: 1.35 }], ['cord', 6.4, 0.5, { y: 30, turn: 60, show: 0 }, 'fall'], ['woman', 7, 0, { pose: 'stands' }], ['woman', 7, 0.5, { size: 1.04 }, 'pop'], ['woman', 8, 0, { pose: 'wonders' }], ['woman', 9.4, 0, { face: 1 }], ['woman', 10.4, 0, { pose: 'cheers', face: -1 }], ['world', 9.6, 2, { zoom: 1 }], [FOLK.join(' '), 8.4, 0, { pose: 'lifts' }, 'smooth', 0.15],
  ] },
  // «There are six days for work!» «Does not each of you untie his ox from the stall on the Sabbath and lead it out to water it?»
  { verse: '42.13.14-15', lasts: 14, cues: [
    ['ruler', 0.3, 0, { pose: 'points' }], ['ruler', 1.2, 0, { pose: 'calls' }], [FOLK.join(' '), 0.8, 0, { pose: 'sits' }], ['woman', 1.4, 0, { pose: 'stands', face: -1 }], ['jesus', 2.2, 0, { face: -1 }], ['jesus', 3, 0, { pose: 'speaks' }], ['ruler', 3, 0, { pose: 'stands' }], [`${IN} woman`, 4.2, 0.4, { up: 0 }], ['world', 4.2, 0, { bare: 0 }], ['sky', 4.2, 0.6, 'morning'], ['ridge groves track', 4.4, 0.5, { up: 1 }], ['stall trough ox', 4.6, 0.4, { up: 1 }], ['cord', 4.6, 0, { up: 1, show: 1, dx: -96, y: -8, z: 0.35, turn: -36, size: 0.9 }], ['ruler', 4.8, 0, { up: 1, dx: -140, z: 0.3, face: 1, pose: 'gives' }], ['cord', 6.4, 0.5, { turn: 50, y: 26, show: 0 }, 'fall'], ['ruler', 7.4, 0, { pose: 'walks' }], ['ruler', 7.4, 2.6, { dx: 20 }, 'even'], ['ox', 7.6, 3, { dx: 30, z: 0.32 }, 'even'], ['ruler', 10, 0, { pose: 'gives' }], ['ruler', 10, 0.6, { dx: 132 }], ['ox', 11, 0.4, { turn: 3 }],
  ] },
  // «And all the people rejoiced over the glorious things he did.»
  { verse: '42.13.16-17', lasts: 10, cues: [
    ['ridge groves track stall trough ox cord', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['sky', 0, 0.6, 'day'], [`sal jesus woman ${FOLK.join(' ')}`, 0.2, 0.4, { up: 1 }], ['ruler', 0.1, 0, { dx: -112, z: 0.4, face: 1, pose: 'stands' }], ['jesus', 0.4, 0, { pose: 'points', face: 1, dx: -28 }], ['woman', 0.3, 0, { dx: 46, face: -1, pose: 'stands' }], ['ruler', 2.4, 0, { pose: 'grieves' }], ['ruler', 2.8, 0, { face: -1 }], ['jesus', 3, 0, { pose: 'blesses' }], ['woman', 3.4, 0, { pose: 'cheers' }], [FOLK.join(' '), 4, 0, { pose: 'lifts' }, 'smooth', 0.15], ...pops('say-1', 4.4, 2.4), ...pops('say-2', 5.2, 2.4), ...pops('say-4', 6, 2.4), ['sal/rays', 4, 2, { show: 1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === GROUND) { const step = swing(time, 3); of('own/l').y += 16 * step; of('own/r').y -= 16 * step; of('own/tip').y += 22 * swing(time, 3, 0.8); SHOES.forEach((name) => { const s = swing(time, 7); of(`${name}/l`).y += 12 * s; of(`${name}/r`).y -= 12 * s; }); }
  if (beat === GLAD && since > 3.4) of('woman').y -= 8 * Math.abs(swing(time, 4.8));
  if (beat === OX && since > 11.4) of('ox').turn += 1.4 * swing(time, 3);
}
