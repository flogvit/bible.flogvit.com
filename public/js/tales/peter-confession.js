// «Who do you say that I am?», Matthew 16, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is an answer. There are three that others have given, and then it is quiet, and one that somebody dares to give himself. On that a house is built.
import { DUST, puff, thump } from '../walk-kit.js';

const [ASKS, ANSWERS, ROCK] = [0, 1, 2];
/** Those who walk with him: how far to the side, and how far off. */
const WITH = { andrew: ['andreas', -122, 0.36], james: ['jakob-sebedeus', -84, 0.46], philip: ['filip', 96, 0.44], thomas: ['tomas', 134, 0.34], john: ['johannes-apostel', -34, 0.5] };
const NAMES = Object.keys(WITH);
const GUESSES = [['guess-1', 'andrew', 4.4], ['guess-2', 'thomas', 6.8], ['guess-3', 'james', 9.2]];
const FOLK = { 'folk-1': ['woman3', -128, 0.3], 'folk-2': ['child3', -92, 0.16], 'folk-3': ['old2', 128, 0.3], 'folk-4': ['farmer', 92, 0.22] };

export const cast = {
  jesus: { is: { walks: 'jesus.walk', stands: 'jesus.stand', asks: 'jesus.talk', points: 'jesus.point', gives: 'jesus.give+key', blesses: 'jesus.bless' }, over: 6, lit: true, sharp: 1.3, shadow: 30 }, peter: { is: { walks: 'peter.walk', stands: 'peter.stand', thinks: 'peter.sad', answers: 'peter.raise', says: 'peter.talk', holds: 'peter.hold+key', kneels: 'peter.kneel' }, over: 7, shadow: 30 },
  ...Object.fromEntries(NAMES.map((name) => { const [look] = WITH[name]; return [name, { is: { walks: `${look}.walk`, stands: `${look}.stand`, says: `${look}.talk`, still: `${look}.fold` }, over: 4, shadow: 26 }]; })), 'guess-1': { over: 14, sharp: 1.2 }, 'guess-2': { over: 14, sharp: 1.2 }, 'guess-3': { over: 14, sharp: 1.2 }, answer: { over: 15, sharp: 1.4, lit: true }, glow: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 },
  stone: { over: 3 }, gates: { behind: true, over: 2 }, ...Object.fromEntries(Object.keys(FOLK).map((name) => { const [look] = FOLK[name]; return [name, { is: look === 'child3' ? { walks: 'child3.childrun', stands: 'child3.child' } : { walks: `${look}.walk`, stands: `${look}.back` }, over: 5, shadow: 26 }]; })), 'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], 'dust-3': DUST['dust-3'],
};

export const first = {
  jesus: { dx: -300, z: 0.26, pose: 'walks' }, peter: { dx: -340, z: 0.3, pose: 'walks' }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: WITH[name][1] - 330, z: WITH[name][2], pose: 'walks' }])), 'guess-1': { dx: -96, y: -186, z: 0.34, size: 0.1, show: 0 }, 'guess-2': { dx: 104, y: -190, z: 0.34, size: 0.1, show: 0 }, 'guess-3': { dx: -10, y: -206, z: 0.34, size: 0.1, show: 0 }, answer: { dx: -14, y: -160, z: 0.2, size: 0.1, show: 0 },
  glow: { dx: -14, y: -280, z: 0.5, size: 0.2, show: 0 }, stone: { dx: 0, z: 0.36, y: 200, size: 1.06 }, ...Object.fromEntries(['c1', 'c2', 'c3'].map((name) => [`stone/${name}`, { show: 0, y: -70 }])), gates: { dx: -250, z: 0.6, y: 0, size: 1.2, show: 0 }, 'gates/dark': { size: 0.2 }, ...Object.fromEntries(Object.keys(FOLK).map((name) => [name, { dx: FOLK[name][1] * 2.6, z: FOLK[name][2], face: FOLK[name][1] < 0 ? 1 : -1, pose: 'walks' }])), world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // «Who do people say the Son of Man is?» They said: «Some say John the Baptist, others Elijah, others again Jeremiah.»
  { verse: '40.16.13-14 41.8.27-28 42.9.18-19', lasts: 13.4, cues: [
    [`jesus peter ${NAMES.join(' ')}`, 0, 0, { up: 1 }], ['jesus', 0, 2.2, { dx: 38 }, 'even'], ['peter', 0, 2.4, { dx: -44 }, 'even'], ...NAMES.map((name) => [name, 0, 2.3, { dx: WITH[name][1] }, 'even']), [`jesus peter ${NAMES.join(' ')}`, 2.4, 0, { pose: 'stands' }], ['jesus', 2.8, 0, { pose: 'asks', face: -1 }], ['philip thomas', 2.8, 0, { face: -1 }],
    ...GUESSES.flatMap(([bubble, who, at]) => [[who, at, 0, { pose: 'says' }], [bubble, at + 0.2, 0, { up: 1, show: 1 }], [bubble, at + 0.2, 0.5, { size: 1 }, 'pop'], [bubble, at + 2, 1.8, { y: -330 }], [bubble, at + 2.4, 1.2, { show: 0 }], [who, at + 2, 0, { pose: 'stands' }]]), ['jesus', 5, 0, { pose: 'stands' }],
  ] },
  // «But you, who do you say that I am?» Then Simon Peter answered: «You are the Messiah, the Son of the living God!»
  { verse: '40.16.15-16 41.8.29 42.9.20', lasts: 13.6, cues: [
    ['guess-1 guess-2 guess-3', 0.4, 0, { up: 0 }], ['jesus', 0.4, 0, { pose: 'asks' }], [NAMES.join(' '), 1.4, 0, { pose: 'still' }, 'smooth', 0.24], ['peter', 1.8, 0, { pose: 'thinks' }], ['jesus', 2.4, 0, { pose: 'stands' }], ['world', 1.4, 1.6, { night: 0.12 }], ['peter', 4.8, 0, { pose: 'stands', face: 1 }], ['peter', 4.8, 0.7, { dx: -30, z: 0.2 }], ['peter', 5.8, 0, { pose: 'answers' }], ['peter', 5.8, 0.16, { y: -8 }, 'out'], ['peter', 5.96, 0.2, { y: 0 }, 'fall'],
    ['answer', 6.2, 0, { up: 1, show: 1 }], ['answer', 6.2, 0.7, { size: 1.26 }, 'pop'], ['glow', 6.4, 0, { up: 1 }], ['glow', 6.4, 1.8, { size: 1.5, show: 0.9 }], ['world', 6.2, 1.2, { night: -0.05 }], [NAMES.join(' '), 7, 0, { pose: 'stands' }, 'smooth', 0.16], [NAMES.join(' '), 7, 0.2, { y: -6 }, 'smooth', 0.16], [NAMES.join(' '), 7.2, 0.2, { y: 0 }, 'fall', 0.16], ['jesus', 9, 0, { pose: 'blesses' }], ['jesus', 9, 0.8, { dx: 46, z: 0.22 }], ['peter', 9.4, 0, { pose: 'stands' }], ['answer', 11.4, 0.8, { show: 0, size: 0.6 }], ['glow', 11.4, 1.2, { show: 0 }],
  ] },
  // «You are Peter, and on this rock I will build my church, and the gates of the realm of the dead shall not overpower it.»
  { verse: '40.16.18-19', lasts: 17.4, cues: [
    ['answer glow', 0, 0, { up: 0 }], [NAMES.join(' '), 0.2, 0.5, { show: 0 }], [NAMES.join(' '), 0.8, 0, { up: 0 }], ['jesus', 0.2, 0, { pose: 'points' }], ['stone', 0.8, 0, { up: 1 }], ['stone', 0.8, 1.4, { y: 0 }, 'out'], ...thump(1, 3), ['jesus', 0.8, 1, { dx: 116, z: 0.2 }], ['peter', 0.8, 1, { dx: -112, z: 0.2 }], ...['c1', 'c2', 'c3'].flatMap((name, i) => [[`stone/${name}`, 2.8 + i * 1.1, 0.5, { show: 1, y: 0 }, 'fall'], ...puff(i + 1, 3.25 + i * 1.1, 0, 0.35, 0.6 - i * 0.1), [`dust-${i + 1}`, 3.25 + i * 1.1, 0, { dx: 0, y: -44 - i * 32 }]]), ['jesus', 4, 0, { pose: 'stands' }],
    [Object.keys(FOLK).join(' '), 5.6, 0, { up: 1 }], ...Object.keys(FOLK).flatMap((name, i) => [[name, 5.6 + i * 0.2, 1.8, { dx: FOLK[name][1] * 0.92, z: FOLK[name][2] - 0.04 }, 'even'], [name, 7.4 + i * 0.2, 0, { pose: 'stands' }]]), ['peter jesus', 5.6, 0.8, { z: 0.36 }],
    ['sky', 8, 1.4, 'storm'], ['world', 8, 1.4, { night: 0.36 }], ['gates', 8, 0, { up: 1 }], ['gates', 8, 1, { show: 1 }], ['gates', 8, 1.4, { dx: -118 }], ['gates/door-l', 9.2, 0.7, { wide: 0.16 }], ['gates/door-r', 9.2, 0.7, { wide: 0.16 }], ['gates/dark', 9.4, 1.6, { size: 1.9 }], ['stone', 10.2, 0.12, { x: 4 }], ['stone', 10.32, 0.3, { x: 0 }, 'ring'], ['stone', 10.9, 0.12, { x: -4 }], ['stone', 11.02, 0.3, { x: 0 }, 'ring'], ['gates/dark', 11.8, 1.1, { size: 0.2 }], ['gates/door-l gates/door-r', 12.7, 0.4, { wide: 1 }, 'fall'], ...thump(13.1, 5), ['gates', 13.4, 1.2, { show: 0, dx: -260 }], ['sky', 12.8, 1.6, 'day'], ['world', 12.8, 1.4, { night: 0 }],
    ['jesus', 13.6, 0, { pose: 'gives', face: -1 }], ['jesus', 13.6, 0.9, { dx: 40, z: 0.14 }], ['peter', 13.6, 0.9, { dx: -48, z: 0.14 }], ['peter', 15, 0, { pose: 'holds' }], ['jesus', 15, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === ASKS) for (const [i, [bubble]] of GUESSES.entries()) of(bubble).turn += 2 * swing(time, 1.6, i);
  if (beat === ANSWERS) { of('answer').y += 3 * swing(time, 1.4); of('glow').size *= 1 + 0.05 * swing(time, 1.7); }
  if (beat === ROCK && since > 9 && since < 13) of('gates/dark').wide *= 1 + 0.08 * swing(time, 4);
}
