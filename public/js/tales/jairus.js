// The daughter of Jairus, Mark 5,21–43 and its two others (docs/claude/vandring.md). Her father has no time, and has to
// wait. Everybody weeps aloud, and then a door is shut and it is quiet.
import { acts, each, lent, row, says, swing } from '../walk-kit.js';

const [BEGS, WAITS, DEAD, NOISE, KUM, BREAD] = [0, 1, 2, 3, 4, 5];
const FOLK = row('folk', 4), MOURN = row('mourn', 4), FLUTES = row('tone', 4);

export const beside = { story: 'jairus-datter', verse: '41.5.41 40.9.25 42.8.54', sky: 'day', land: 'city' };

export const cast = {
  ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), father: acts('man4:teal/saffron', 'runs falls begs stands weeps walks points slumps wonders sits', { over: 7 }), jesus: acts('jesus', 'stands walks speaks reaches points tends blesses', { over: 8, lit: true }), ...each(FOLK, (i) => acts(['woman2', 'man9', 'old', 'fisher2'][i], 'walks stands', { over: i % 2 ? 5 : 9 })), bedside: { says: 'girl2.lie', tail: 'right', over: 30 }, woman: acts('woman5:rose/linen', 'falls stands', { over: 6 }), news: acts('servant', 'runs stands grieves', { over: 7 }), 'news-says': { says: '!girl2.sit', tail: 'right', over: 30 },
  door: { is: 'ten-virgins/portal', behind: true, over: 2, lit: 'inside win-l win-r', sharp: 0.9 }, ...each(MOURN, (i) => acts(['mourner', 'mourner2', 'oldwoman', 'widow'][i], 'weeps cheers=raise grieves walks', { over: 6 })), flute: acts('man6', 'plays=blow+flute stands walks', { over: 6 }), ...each(FLUTES, (i) => ({ is: `philippi-prison/note-${1 + (i % 2)}`, over: 12 })),
  room: { is: 'annunciation/room', behind: true, sharp: 0.55, travels: 110 }, bed: { is: 'bed@80,110*1.5', over: 3, shadow: 60 }, girl: acts('girl2', 'lies sits stands=child walks=childrun cheers=childup', { over: 6, lit: true, shadow: 18 }), mother: acts('woman4', 'weeps wonders sits stands', { over: 5 }), peter: acts('peter', 'stands wonders', { over: 4 }), shine: { is: 'jesus-birth/glow', over: 4, lit: true, sharp: 0.5 }, table: { is: 'table@80,110*1.25', over: 9 }, bread: { is: '#bread', over: 11 }, bowl: { is: '#claybowl', over: 11 },
};

export const first = {
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, father: { dx: 250, x: 60, z: 0.28, face: -1, pose: 'runs' }, jesus: { dx: -40, z: 0.32 }, ...each(FOLK, (i) => ({ dx: [-112, -76, 84, 124][i], z: [0.4, 0.46, 0.44, 0.38][i], face: i > 1 ? -1 : 1, pose: 'stands' })), bedside: { dx: 40, y: -140, z: 0.26, size: 0.1 }, woman: { dx: -84, z: 0.3, pose: 'falls' }, news: { dx: 250, x: 60, z: 0.3, face: -1, pose: 'runs' }, 'news-says': { dx: 104, y: -150, z: 0.28, size: 0.1 },
  door: { dx: 34, z: 0.5 }, 'door/leaf-l': { wide: 0.16 }, 'door/leaf-r': { wide: 0.16 }, 'door/arch': { show: 0 }, ...each(MOURN, (i) => ({ dx: [-108, -64, 96, 136][i], z: [0.38, 0.3, 0.32, 0.4][i], face: i > 1 ? -1 : 1, pose: i % 2 ? 'cheers' : 'weeps' })), flute: { dx: -26, z: 0.26, pose: 'plays' }, ...each(FLUTES, () => ({ dx: -6, y: -126, z: 0.24, size: 0.3, show: 0 })),
  room: { z: 0.54 }, bed: { dx: 30, z: 0.34 }, girl: { dx: 30, y: -40, z: 0.33, size: 0.78, pose: 'lies', face: -1 }, mother: { dx: 116, z: 0.38, face: -1, pose: 'weeps' }, peter: { dx: -128, z: 0.42 }, shine: { dx: 20, y: -70, z: 0.35, size: 0.1, show: 0 }, table: { dx: -4, z: 0.2 }, bread: { dx: -12, y: -50, z: 0.19, size: 0.5 }, bowl: { dx: 26, y: -50, z: 0.19, size: 0.34 }, world: { far: 0 }, sky: { is: 'day' },
};
const STREET = `street town ${FOLK.join(' ')}`;

export const beats = [
  // «My little daughter is dying. Come and lay your hands on her, so that she may live.»
  { verse: '41.5.22-23 40.9.18 42.8.41-42', lasts: 9.4, cues: [
    ['town street', 0, 0.5, { up: 1 }], ['jesus', 0.4, 0.4, { up: 1 }], [FOLK.join(' '), 0.6, 0.4, { up: 1 }, 'pop', 0.1], ['father', 1.4, 0, { up: 1 }], ['father', 1.4, 1.5, { dx: 22, x: 0 }, 'even'], ['father', 2.9, 0, { pose: 'falls' }], ['jesus', 3.2, 0, { face: 1 }], ...says('bedside', 3.8, 3.8, 1), ['father', 5, 0, { pose: 'begs' }], ['jesus', 7.4, 0, { pose: 'speaks' }], ['father', 8.4, 0, { pose: 'stands' }],
  ] },
  // «A large crowd followed him and pressed round him.» And a woman had touched his cloak.
  { verse: '41.5.24 40.9.19 42.8.42', lasts: 10.4, cues: [
    ['father', 0.2, 0, { pose: 'walks', face: 1 }], ['father', 0.2, 2, { dx: 104 }, 'even'], ['jesus', 0.5, 0, { pose: 'walks' }], ['jesus', 0.5, 2, { dx: 8 }, 'even'], [FOLK.join(' '), 0.4, 0, { pose: 'walks', face: 1 }], ...FOLK.map((name, i) => [name, 0.4, 2.2, { dx: [-76, -38, 46, 74][i] }, 'even']), [FOLK.join(' '), 2.6, 0, { pose: 'stands' }], ['jesus', 2.5, 0, { pose: 'stands', face: -1 }], ['father', 2.8, 0, { pose: 'points' }], ['woman', 2.8, 0.4, { up: 1 }], ['father', 3.8, 0, { face: -1, pose: 'begs' }], ['jesus', 4, 0, { pose: 'reaches' }], ['jesus', 4, 0.6, { dx: -34 }], ['father', 5.4, 0, { pose: 'stands', face: 1 }], ['woman', 5.8, 0, { pose: 'stands' }], ['sky', 3, 5.4, 'gold'], ['father', 6.6, 0, { pose: 'points' }], ['father', 8, 0, { pose: 'begs', face: -1 }],
  ] },
  // «Your daughter is dead. Why trouble the teacher any further?» «Do not be afraid, only believe!»
  { verse: '41.5.35-36 42.8.49-50', lasts: 9.6, cues: [
    ['woman', 0, 0.3, { up: 0 }], ['news', 0.3, 0, { up: 1 }], ['news', 0.3, 1.4, { dx: 130, x: 0 }, 'even'], ['news', 1.7, 0, { pose: 'grieves' }], ['father', 1.2, 0, { face: 1, pose: 'stands' }], ['father', 1.2, 0.5, { dx: 86 }], ['news-says', 0, 0, { dx: 126 }], ...says('news-says', 2, 2.6, 1), ['father', 3.8, 0, { pose: 'weeps' }], ['world', 3.6, 1.6, { night: 0.3 }], ['father', 5, 0, { pose: 'slumps' }], ['jesus', 5.2, 0, { pose: 'walks', face: 1 }], ['jesus', 5.2, 1, { dx: 46, z: 0.3 }, 'even'], ['jesus', 6.2, 0, { pose: 'reaches' }], ['world', 6.6, 1.6, { night: 0.1 }], ['father', 7.8, 0, { pose: 'stands', face: -1 }],
  ] },
  // «Why do you weep? The child is not dead, she is asleep.» They laughed at him, but he sent them all out.
  { verse: '41.5.38-40 40.9.23-24 42.8.52-53', lasts: 12, cues: [
    [`${STREET} jesus father news`, 0, 0.4, { up: 0 }], ['world', 0, 0, { night: 0 }], ['sky', 0, 1, 'dusk'], ['street town', 0.3, 0.5, { up: 1 }], ['door', 0.3, 0.5, { up: 1 }], [MOURN.join(' '), 0.6, 0.4, { up: 1 }, 'pop', 0.1], ['flute', 0.9, 0.4, { up: 1 }, 'pop'], ...FLUTES.flatMap((name, i) => [0, 2.2].map((again) => [[name, 1.4 + i * 0.5 + again, 0, { up: 1, dx: -6, y: -126, size: 0.3, show: 1 }], [name, 1.4 + i * 0.5 + again, 1.3, { dx: 20 + i * 16, y: -220 - i * 10, size: 0.9, show: 0 }, 'out']]).flat()), ['jesus', 2.8, 0, { dx: -250, x: -60, z: 0.22, pose: 'walks', face: 1 }], ['jesus', 2.8, 0, { up: 1 }], ['jesus', 2.8, 1.8, { dx: -78, x: 0 }, 'even'], ['jesus', 4.6, 0, { pose: 'speaks' }], ['mourn-3 mourn-1', 5.6, 0, { pose: 'cheers' }], ['jesus', 6.8, 0, { pose: 'points' }], ...[...MOURN, 'flute'].flatMap((name, i) => [[name, 7.2 + i * 0.2, 0, { pose: 'walks', face: i % 2 ? 1 : -1 }], [name, 7.2 + i * 0.2, 1.8, { dx: i % 2 ? 260 : -260, x: i % 2 ? 90 : -90 }, 'even'], [name, 9 + i * 0.2, 0, { up: 0 }]]), ['jesus', 9, 0, { pose: 'walks', face: 1 }], ['jesus', 9, 1.2, { dx: 30, z: 0.46 }, 'even'], ['jesus', 10.2, 0.2, { show: 0 }], ['door/arch', 10.3, 0, { show: 1 }], ['door/leaf-l door/leaf-r', 10.3, 0.7, { wide: 1 }, 'fall'],
  ] },
  // «He took the child’s hand and said: Talitha koum! Little girl, I say to you, get up!»
  { verse: '41.5.41-42 40.9.25 42.8.54-55', lasts: 14, cues: [
    ['street town door jesus', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1, night: 0.3 }], ['room', 0.3, 0.5, { up: 1 }], ['bed girl', 0.5, 0.4, { up: 1 }], ['father', 0, 0, { dx: 88, z: 0.42, face: -1, pose: 'weeps' }], ['father mother peter', 0.7, 0.4, { up: 1 }], ['jesus', 0.5, 0, { dx: -96, z: 0.3, pose: 'stands', face: 1, show: 1 }], ['jesus', 0.9, 0.4, { up: 1 }], ['jesus', 2, 0, { pose: 'walks' }], ['jesus', 2, 1.2, { dx: -36 }, 'even'], ['world', 0, 0, { at: 'girl', up: 40 }], ['world', 2.4, 2.4, { zoom: 1.5 }], ['jesus', 3.2, 0, { pose: 'tends' }], ['shine', 5, 0, { up: 1 }], ['shine', 5.2, 1.6, { show: 1, size: 0.6 }], ['world', 5.2, 2, { night: 0 }], ['sky', 5.2, 2, 'gold'], ['girl', 7, 0, { pose: 'sits' }], ['mother', 7.4, 0, { pose: 'wonders' }], ['father', 7.6, 0, { pose: 'wonders' }], ['jesus', 7.6, 0, { pose: 'reaches' }], ['girl', 8.8, 0, { pose: 'stands' }], ['girl', 8.8, 0, { size: 1 }], ['girl', 8.8, 0.4, { y: 0, dx: 14, z: 0.27 }, 'pop'], ['world', 8.6, 1.8, { zoom: 1 }], ['girl', 10, 0, { pose: 'walks', face: 1 }], ['girl', 10, 1.4, { dx: 84 }, 'even'], ['girl', 11.4, 0, { pose: 'cheers' }], ['peter', 9.4, 0, { pose: 'wonders' }], ['shine', 9, 1.6, { show: 0 }],
  ] },
  // «… and he told them to give her something to eat.»
  { verse: '41.5.43 42.8.55', lasts: 7.4, cues: [
    ['bed', 0, 0.4, { up: 0 }], ['table', 0.3, 0.4, { up: 1 }], ['bread bowl', 0.6, 0.3, { up: 1 }, 'pop', 0.1], ['jesus', 0.2, 0, { pose: 'points' }], ['jesus', 0.4, 0.6, { dx: -112, z: 0.34 }], ['girl', 0.4, 0, { pose: 'sits', size: 0.86, dx: -4, y: -18, z: 0.26, face: 1 }], ['father', 0.4, 0, { pose: 'sits', dx: -62, y: -8, z: 0.3, face: 1 }], ['mother', 0.4, 0, { pose: 'sits', dx: 54, y: -8, z: 0.3, face: -1 }], ['bread', 2.4, 0.5, { dx: -4, y: -74 }], ['bread', 3, 0.4, { size: 0.4 }], ['bread', 3.8, 0.4, { size: 0.28 }], ['bread', 4.6, 0.4, { size: 0.1, show: 0 }], ['girl', 5.2, 0, { pose: 'cheers' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('shine').size *= 1 + 0.05 * swing(time, 2.4);
  if (beat === NOISE && since < 6.8) MOURN.forEach((name, i) => { of(name).y -= 4 * Math.abs(swing(time, 4.2, i)); });
  if (beat === KUM && since > 11.4) of('girl').y -= 10 * Math.abs(swing(time, 5.6));
  if (beat === WAITS && since > 2.8) of('father').x += 1.4 * swing(time, 7);
}
