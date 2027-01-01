// The official’s son, John 4,46–54 (docs/claude/vandring.md). It is a day’s walk from Cana to Capernaum, and all he has to
// go home with is four words. The sun shows when they were said.
import { acts, each, lent, row, says, swing } from '../walk-kit.js';

const [FAR, LIVES, NIGHT, HOUR, HOME] = [0, 1, 2, 3, 4];
const MEN = row('man', 2);

export const beside = { story: 'helbredelsen-av-den-kongelige-embetsmannens-sonn', verse: '43.4.50', sky: 'noon', land: 'hills' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), house: { is: 'peter-vision/house', behind: true, over: 2 }, father: acts('merchant2:purple/saffron', 'walks runs begs stands points sits weeps wonders cheers looks=backraise', { over: 7 }), jesus: acts('jesus', 'stands speaks points blesses', { over: 7, lit: true }), ...each(row('folk', 2), (i) => acts(['peter', 'woman2'][i], 'stands wonders', { over: 5 })),
  room: { is: 'annunciation/room', behind: true, sharp: 0.55, travels: 110 }, bed: { is: 'bed@80,110*1.5', over: 3, shadow: 60 }, boy: acts('child2', 'lies sits runs=childrun cheers=childup', { over: 6, shadow: 18 }), mother: acts('woman4', 'weeps wonders stands cheers', { over: 5 }), fire: { is: 'campfire@80,110*1.1', over: 6, lit: true }, glow: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, ...each(MEN, (i) => acts(['servant', 'servant2'][i], 'runs cheers points tells=talk', { over: 6 })),
  news: { says: 'child2.childup #sun', tail: 'left', over: 30 }, then: { thinks: 'jesus.point #sun', tail: 'right', over: 30 }, sick: { says: 'child2.lie', tail: 'left', over: 30 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, house: { dx: -96, z: 0.5 }, father: { dx: 250, x: 60, z: 0.28, face: -1, pose: 'walks' }, jesus: { dx: -58, z: 0.32 }, ...each(row('folk', 2), (i) => ({ dx: [-104, -134][i], z: [0.4, 0.3][i] })), room: { z: 0.54 }, bed: { dx: 30, z: 0.34 }, boy: { dx: 30, y: -42, z: 0.33, size: 0.74, pose: 'lies', face: -1 }, mother: { dx: 110, z: 0.38, face: -1, pose: 'weeps' }, fire: { dx: 36, z: 0.24 }, glow: { dx: 36, y: -40, z: 0.26, size: 0.5 }, ...each(MEN, () => ({ dx: 250, x: 60, face: -1, pose: 'runs', z: 0.34 })), news: { dx: 46, y: -150, z: 0.26, size: 0.1 }, then: { dx: -40, y: -150, z: 0.26, size: 0.1 }, sick: { dx: 54, y: -150, z: 0.26, size: 0.1 }, world: { far: 0, bare: 1 }, sky: { is: 'morning' },
};
const ROAD = 'ridge groves track';

export const beats = [
  // «There was a royal official whose son lay ill in Capernaum.»
  { verse: '43.4.46-47', lasts: 8.3, cues: [
    ['room', 0, 0.5, { up: 1 }], ['bed boy', 0.4, 0.4, { up: 1 }], ['mother', 0.7, 0.4, { up: 1 }], ['father', 0.6, 0, { dx: -40, x: 0, z: 0.3, face: 1, pose: 'weeps' }], ['father', 0.9, 0.4, { up: 1 }], ['father', 2.8, 0, { pose: 'runs', face: -1 }], ['father', 2.8, 1.2, { dx: -250, x: -60 }, 'even'], ['room bed boy mother', 4.2, 0.4, { up: 0 }], ['world', 4.2, 0, { bare: 0 }], [ROAD, 4.5, 0.5, { up: 1 }], ['sky', 4.2, 1, 'day'], ['father', 4.4, 0, { dx: 250, x: 60, pose: 'runs', face: -1 }], ['father', 4.7, 3.6, { dx: -250, x: -60 }, 'even'],
  ] },
  // «Lord, come down before my child dies!» «Go home, your son lives.» The man believed the word, and went.
  { verse: '43.4.48-50', lasts: 13.4, cues: [
    ['house', 0, 0.5, { up: 1 }], ['jesus', 0.3, 0.4, { up: 1 }], ['folk-1 folk-2', 0.5, 0.4, { up: 1 }, 'pop', 0.1], ['father', 0.3, 0, { dx: 250, x: 60 }], ['father', 0.4, 1.3, { dx: 26, x: 0 }, 'even'], ['father', 1.7, 0, { pose: 'begs' }], ...says('sick', 2.2, 3, 1), ['jesus', 3.4, 0, { pose: 'speaks' }], ['father', 5, 0, { pose: 'begs' }], ['sky', 5.4, 1.2, 'noon'], ['jesus', 6.6, 0, { pose: 'points' }], ['father', 8, 0, { pose: 'stands' }], ['father', 9.4, 0, { pose: 'wonders' }], ['father', 10.4, 0, { pose: 'walks', face: 1 }], ['father', 10.4, 2.6, { dx: 250, x: 60 }, 'even'], ['folk-1 folk-2', 9.6, 0, { pose: 'wonders' }],
  ] },
  // «While he was still on his way down …»
  { verse: '43.4.51', lasts: 12.4, cues: [
    ['house jesus folk-1 folk-2', 0, 0.4, { up: 0 }], ['sky', 0.2, 1.4, 'starry'], ['world', 0.2, 1.4, { night: 0.46 }], ['father', 0.2, 0, { dx: -30, x: 0, z: 0.26, pose: 'sits', face: 1 }], ['father', 0.4, 0.4, { up: 1 }], ['fire glow', 0.6, 0.4, { up: 1 }], ['father', 3, 0, { pose: 'looks' }], ['father', 5, 0, { pose: 'walks' }], ['fire glow', 5, 0.5, { show: 0 }], ['sky', 5, 2.6, 'sunrise'], ['world', 5, 2.4, { night: 0 }], ['father', 5, 3, { dx: -44 }], ...MEN.flatMap((name, i) => [[name, 6.8 + i * 0.3, 0, { up: 1 }], [name, 6.8 + i * 0.3, 1.5, { dx: [54, 98][i], x: 0 }, 'even'], [name, 8.3 + i * 0.3, 0, { pose: 'cheers' }]]), ['father', 8, 0, { pose: 'stands' }], ['man-1', 9.6, 0, { pose: 'tells' }], ['father', 10, 0, { pose: 'wonders' }],
  ] },
  // «Yesterday at the seventh hour the fever left him.» That was the hour when Jesus had said: Your son lives.
  { verse: '43.4.52-53', lasts: 10.6, cues: [
    ...says('news', 0.4, 9.4, 2, 1), ['father', 3.2, 0, { pose: 'stands' }], ...says('then', 3.8, 6, 2, 1), ['news/m2', 6.4, 0.3, { size: 1.25 }, 'pop'], ['then/m2', 6.7, 0.3, { size: 1.25 }, 'pop'], ['father', 7.4, 0, { pose: 'cheers' }],
  ] },
  // «And he came to faith, he and all his household.»
  { verse: '43.4.53', lasts: 8, cues: [
    [`${ROAD} man-1 man-2`, 0, 0.4, { up: 0 }], ['father', 0, 0, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['sky', 0, 0.8, 'day'], ['room', 0.3, 0.4, { up: 1 }], ['mother', 0.4, 0, { pose: 'cheers', dx: 104 }], ['mother', 0.5, 0.4, { up: 1 }], ['boy', 0.4, 0, { dx: 60, y: 0, z: 0.27, size: 1, pose: 'cheers', face: -1 }], ['boy', 0.6, 0.4, { up: 1 }], ['father', 0.8, 0, { dx: -250, x: -60, z: 0.28, pose: 'runs', face: 1 }], ['father', 0.9, 0, { up: 1 }], ['father', 0.9, 1.1, { dx: -26, x: 0 }, 'even'], ['boy', 1.3, 0, { pose: 'runs' }], ['boy', 1.3, 0.7, { dx: 4 }, 'even'], ['father', 2, 0, { pose: 'wonders' }], ['boy', 2.1, 0, { pose: 'cheers' }], ['man-1', 2.4, 0, { dx: -96, x: 0, z: 0.38, face: 1, pose: 'cheers' }], ['man-2', 2.4, 0, { dx: -134, x: 0, z: 0.32, face: 1, pose: 'cheers' }], ['man-1 man-2', 2.6, 0.4, { up: 1 }, 'pop', 0.2], ['father', 4.6, 0, { pose: 'cheers' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('glow').size *= 1 + 0.08 * swing(time, 7);
  if (beat === HOME && since > 2.1) { of('boy').y -= 10 * Math.abs(swing(time, 5.6)); for (const name of [...MEN, 'mother']) of(name).y -= 6 * Math.abs(swing(time, 5, name.length)); }
  if (beat === NIGHT && since > 5 && since < 8) of('father').x += 0.6 * swing(time, 6);
}
