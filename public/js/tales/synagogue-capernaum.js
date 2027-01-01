// The synagogue in Capernaum, Mark 1,21–28 and Luke 4,31–37 (docs/claude/vandring.md). A voice they have never heard the
// like of, another one that shrieks, and two words that make it still.
import { acts, each, hops, limbs, row, says, swing, thump, VOICE } from '../walk-kit.js';

const [TEACHES, SHRIEKS, STILL, NEWS] = [0, 1, 2, 3];
const FOLK = row('folk', 6), LIGHTS = limbs('villages/l', 7);
const LOOKS = ['old', 'man3', 'man5', 'woman2', 'man9', 'old3'], SAT = [-166, -124, -84, 86, 126, 168];

export const beside = { story: 'demonen-i-synagogen-i-kapernaum', verse: '41.1.25 42.4.35', sky: 'day', land: 'city' };

export const cast = {
  sal: { behind: true, over: -4, sharp: 0.6, lit: 'flame', travels: 110 }, pult: { over: 7 }, jesus: acts('jesus', 'speaks stands points blesses gives', { over: 8, lit: true }), ...VOICE, ...each(FOLK, (i) => acts(LOOKS[i], 'sits lifts tells', { over: 4 })), man: acts('man7', 'sits slumps stands weeps lies cheers wonders grieves', { over: 6 }), wisp: { is: 'empty-house/vind-1', over: 9 }, ...each(row('wisp', 3).slice(1), () => ({ like: 'wisp', limbs: true, over: 9 })),
  villages: { behind: true, over: 2, lit: LIGHTS.map((name) => name.split('/')[1]).join(' '), sharp: 0.7 }, word: { says: '#scroll jesus.bless', tail: 'left', over: 30 }, 'word-2': { says: 'man7.raise', tail: 'right', over: 30 },
};

export const first = {
  sal: { z: 0.66 }, pult: { dx: 30, z: 0.3 }, jesus: { dx: -18, z: 0.34, pose: 'speaks' }, voice: { dx: 10, y: -112, z: 0.33 }, ...each(FOLK, (i) => ({ dx: SAT[i], y: -38, z: 0.6, face: i > 2 ? -1 : 1 })), man: { dx: 128, y: 0, z: 0.36, face: -1, pose: 'slumps' }, wisp: { dx: 128, y: -96, z: 0.35, size: 0.3, show: 0 }, 'wisp-2': { dx: 128, y: -96, z: 0.34, size: 0.3, show: 0 }, 'wisp-3': { dx: 128, y: -96, z: 0.33, size: 0.3, show: 0 },
  villages: { z: 0.9 }, ...each(LIGHTS, () => ({ show: 0 })), word: { dx: -76, y: -152, z: 0.3, size: 0.1 }, 'word-2': { dx: 116, y: -150, z: 0.3, size: 0.1 }, world: { far: 0, bare: 1 }, sky: { is: 'day' },
};

const waves = (at) => [['voice', at, 0, { up: 1, size: 0.3, show: 0.9 }], ['voice', at, 1.5, { size: 1.5, show: 0 }, 'out']];
const ALL = ['wisp', 'wisp-2', 'wisp-3'];

export const beats = [
  // «They were amazed at his teaching, for he taught them as one who has authority.»
  { verse: '41.1.21-22 42.4.31-32', lasts: 9.4, cues: [
    ['sal', 0, 0.5, { up: 1 }], ['pult', 0.4, 0.3, { up: 1 }], [FOLK.join(' '), 0.5, 0.4, { up: 1 }, 'pop', 0.08], ['man', 0.9, 0.4, { up: 1 }, 'pop'], ['jesus', 1.1, 0.4, { up: 1 }], ...[1.8, 3.1, 4.4, 5.7].flatMap(waves), ['jesus', 3.1, 0, { pose: 'blesses' }], ['jesus', 4.6, 0, { pose: 'speaks' }], ['folk-3 folk-4', 3.4, 0, { pose: 'lifts' }], ['folk-2', 4.4, 0, { pose: 'tells', face: -1 }], ['folk-5', 5, 0, { pose: 'tells', face: 1 }], ['folk-3 folk-4', 6.2, 0, { pose: 'sits' }], ['jesus', 7, 0, { pose: 'blesses' }],
  ] },
  // «What do you want with us, Jesus of Nazareth? I know who you are: God’s Holy One!»
  { verse: '41.1.23-24 42.4.33-34', lasts: 8.4, cues: [
    ['world', 0.2, 1.6, { night: 0.42 }], ['sal/flame', 0.4, 0.2, { show: 0.3 }], ['sal/flame', 0.7, 0.2, { show: 1 }], ['sal/flame', 1.2, 0.2, { show: 0.2 }], ['man', 0.6, 0, { pose: 'weeps' }], [ALL.join(' '), 0.8, 0, { up: 1 }], ...ALL.map((name, i) => [name, 0.8 + i * 0.5, 1.6, { show: 1, size: [1.3, 0.95, 1.1][i], dx: [128, 84, 160][i], y: [-196, -140, -128][i] }, 'out']), ['jesus', 1.6, 0, { pose: 'stands', face: 1 }], ...thump(2.4, 6), ...thump(3.6, 7), ['man', 2.4, 0, { pose: 'stands' }], [FOLK.slice(3).join(' '), 2.6, 0, { pose: 'lifts' }], [FOLK.slice(3).join(' '), 2.8, 1, { x: 20, dx: 190 }], ...ALL.map((name, i) => [name, 3.6, 0.5, { size: [1.9, 1.3, 1.5][i] }, 'pop']), ...thump(5.4, 8), ['sal/flame', 5, 0.3, { show: 0 }], ['man', 5.4, 0, { pose: 'weeps' }],
  ] },
  // «Be silent, and come out of him!»
  { verse: '41.1.25-26 42.4.35', lasts: 11.4, cues: [
    ['jesus', 0.5, 0, { pose: 'points' }], ['world', 0.5, 0.3, { shake: 0 }], ...ALL.map((name, i) => [name, 0.6, 0.5, { size: [1.2, 0.8, 0.9][i] }]), ['man', 3, 0, { pose: 'grieves' }], ...thump(3, 6), ...[3, 3.5, 4].flatMap((at, i) => [['man', at, 0.25, { turn: i % 2 ? -9 : 9 }], ['man', at + 0.25, 0.25, { turn: 0 }]]), ['man', 4.6, 0, { pose: 'lies', y: 0 }], ...ALL.flatMap((name, i) => [[name, 4.4 + i * 0.3, 0.4, { dx: 110, y: -150 }], [name, 4.9 + i * 0.3, 1.4, { dx: 220, x: 90, y: -520, turn: 200 }, 'fall'], [name, 6.2 + i * 0.3, 0.2, { show: 0 }]]), ['world', 6, 1.4, { night: 0 }], ['sal/flame', 6.4, 0.8, { show: 1 }], ['jesus', 7.4, 0, { pose: 'gives' }], ['jesus', 7.4, 1, { dx: 66, z: 0.38 }, 'even'], ['man', 8.8, 0, { pose: 'sits' }], ['man', 9.6, 0, { pose: 'stands' }], ['jesus', 9.4, 0, { pose: 'stands' }],
  ] },
  // «And at once the news of him spread over all Galilee.»
  { verse: '41.1.27-28 42.4.36-37', lasts: 12, cues: [
    ['man', 0.3, 0, { pose: 'cheers' }], [FOLK.slice(3).join(' '), 0.2, 0.8, { x: 0, dx: 126 }], ['folk-4', 0.2, 0.8, { dx: 86 }], ['folk-6', 0.2, 0.8, { dx: 168 }], [FOLK.join(' '), 0.8, 0, { pose: 'tells' }], ['folk-1 folk-5', 1.2, 0, { face: -1 }], ['folk-2 folk-4', 1.2, 0, { face: 1 }], ...says('word', 1.2, 3.2, 2), ...says('word-2', 2, 2.8, 1),
    [`sal pult jesus man ${FOLK.join(' ')}`, 5.2, 0.4, { up: 0 }], ['world', 5.2, 0, { bare: 0 }], ['sky', 5.2, 0.8, 'starry'], ['world', 5.2, 0.8, { night: 0.5 }], ['villages', 5.5, 0.5, { up: 1 }], ...LIGHTS.map((name, i) => [name, 6.3 + i * 0.55, 0.5, { show: 1 }]),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  ALL.forEach((name, i) => { const it = of(name), calm = beat === STILL && since > 0.6 && since < 3 ? 0.12 : 1; it.y += 9 * calm * swing(time, 2.6, i); it.turn += 9 * calm * swing(time, 2.1, i * 2); of(`${name}/tail`).turn = 18 * calm * swing(time, 4, i); });
  if (beat === SHRIEKS && since > 2.4) of('man').x += 1.6 * swing(time, 24);
  if (beat === NEWS && since > 0.3 && since < 5.2) hops(of, ['man'], time, 10);
  if (beat === TEACHES) of('sal/flame').y += 0.8 * swing(time, 9);
}
