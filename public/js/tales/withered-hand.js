// The withered hand, Mark 3,1–6 and its two others (docs/claude/vandring.md). One hand opens, finger by finger. And then
// those of them who close theirs.
import { acts, each, lent, row, says, swing } from '../walk-kit.js';

const [WATCHED, ASKS, HAND, PLAN] = [0, 1, 2, 3];
const LAW = row('law', 3), FOLK = row('folk', 4), FINGERS = [1, 2, 3, 4, 5];

export const beside = { story: 'mannen-med-visnet-hand', verse: '41.3.5 40.12.13 42.6.10', sky: 'day', land: 'city' };

export const cast = {
  ...lent('synagogue-capernaum', ['sal'], { behind: true, over: -4, sharp: 0.6, lit: 'flame', travels: 110 }), man: acts('man3', 'sits slumps stands waits reaches cheers', { over: 6, lit: true }), jesus: acts('jesus', 'speaks stands points blesses walks', { over: 7, lit: true }), ...each(LAW, (i) => acts(['pharisee', 'pharisee2', 'scribe'][i], 'sits tells stands points waits walks', { over: 6 })), ...each(FOLK, (i) => acts(['old', 'woman4', 'man9', 'woman5'][i], 'sits lifts', { over: 4 })),
  rescue: { says: 'x-pit@80,110*1&a-sheep@80,92*0.7 shepherd.carry+lamb', tail: 'left', over: 30 }, hand: { over: 10, sharp: 1.5, lit: true }, shine: { is: 'jesus-birth/glow', over: 4, lit: true, sharp: 0.5 }, ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), child: acts('girl2', 'stands=child cheers=childup', { over: 7, shadow: 18 }), plot: { says: '!jesus.stand', tail: 'right', over: 30 }, herod: acts('man4:purple/saffron', 'stands points tells=talk', { over: 6 }),
};

export const first = {
  sal: { z: 0.66 }, man: { dx: 96, z: 0.36, face: -1, pose: 'slumps' }, jesus: { dx: -24, z: 0.32, pose: 'speaks' }, ...each(LAW, (i) => ({ dx: [-150, -112, -74][i], y: -34, z: [0.58, 0.56, 0.6][i], pose: 'sits' })), ...each(FOLK, (i) => ({ dx: [56, 94, 132, 170][i], y: -38, z: 0.6, face: -1 })), rescue: { dx: 8, y: -150, z: 0.28, size: 0.1 },
  hand: { dx: 0, y: 150, z: 0.1, size: 1.25 }, ...each(FINGERS.map((n) => `hand/f${n}`), (i) => ({ turn: [-26, 5, 0, -3, -8][i], size: 0.2, show: 0 })), shine: { dx: 0, y: -150, z: 0.3, size: 0.3, show: 0 }, street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, child: { dx: 30, z: 0.26, face: -1 }, plot: { dx: -82, y: -150, z: 0.3, size: 0.1 }, herod: { dx: -52, z: 0.35, face: -1 }, world: { far: 0, bare: 1 }, sky: { is: 'day' },
};

export const beats = [
  // «They watched him closely, to see whether he would heal the man on the sabbath.»
  { verse: '41.3.1-2 40.12.9-10 42.6.6-7', lasts: 8.4, cues: [
    ['sal', 0, 0.5, { up: 1 }], [`${LAW.join(' ')} ${FOLK.join(' ')}`, 0.4, 0.4, { up: 1 }, 'pop', 0.07], ['jesus', 0.9, 0.4, { up: 1 }], ['man', 1.3, 0.4, { up: 1 }, 'pop'], ['law-2', 3, 0, { pose: 'tells' }], ['law-1', 3.8, 0, { pose: 'tells' }], ['law-3', 4.6, 0, { pose: 'tells' }], ['world', 0, 0, { at: 'law-2', up: 30 }], ['world', 3.4, 1.6, { zoom: 1.5 }], ['world', 6.2, 1.6, { zoom: 1 }], ['law-1 law-3', 6, 0, { pose: 'sits' }],
  ] },
  // «Is it lawful to do good on the sabbath, or to do evil? To save a life, or to kill?» But they were silent.
  { verse: '41.3.3-4 40.12.11-12 42.6.8-9', lasts: 12, cues: [
    ['jesus', 0.4, 0, { pose: 'points', face: 1 }], ['man', 1.4, 0, { pose: 'waits' }], ['man', 1.8, 1.2, { dx: 40, z: 0.3 }, 'even'], ['jesus', 3.4, 0, { pose: 'speaks', face: -1 }], ...says('rescue', 3.8, 4.4, 2, 1), ['law-2', 4, 0, { pose: 'sits' }], [LAW.join(' '), 8.6, 0, { face: -1 }], ['jesus', 8.4, 0, { pose: 'stands' }], ['world', 8.4, 2, { night: 0.28 }], ['sal/flame', 8.6, 1.4, { show: 0.5 }], [FOLK.join(' '), 9, 0, { pose: 'lifts' }, 'smooth', 0.2],
  ] },
  // «Stretch out your hand!» He stretched it out, and the hand was well again.
  { verse: '41.3.5 40.12.13 42.6.10', lasts: 11.4, cues: [
    ['jesus', 0.2, 0, { face: 1, pose: 'blesses' }], [`sal jesus man ${LAW.join(' ')} ${FOLK.join(' ')}`, 1, 0.4, { up: 0 }], ['world', 1, 0.8, { night: 0 }], ['sky', 1, 0.8, 'gold'], ['hand', 1.4, 0, { up: 1 }], ['hand', 1.4, 1.2, { y: 34 }, 'out'], ['shine', 2.4, 0, { up: 1 }], ['shine', 2.6, 5, { show: 0.9, size: 1 }], ...[5, 4, 3, 2, 1].flatMap((n, i) => [[`hand/k${n}`, 3.2 + i * 0.85, 0.3, { show: 0 }], [`hand/f${n}`, 3.2 + i * 0.85, 0, { show: 1 }], [`hand/f${n}`, 3.2 + i * 0.85, 0.9, { turn: [-34, -12, 0, 10, 22][n - 1], size: 1 }]]), ['hand/grey', 6, 1.4, { show: 0 }], ['hand', 8, 0.25, { y: 24 }, 'out'], ['hand', 8.25, 0.5, { y: 34 }], ...FINGERS.map((n, i) => [`hand/f${n}`, 8.8 + i * 0.1, 0.25, { turn: [-20, -4, 0, 4, 12][n - 1] }]), ...FINGERS.map((n, i) => [`hand/f${n}`, 9.3 + i * 0.1, 0.3, { turn: [-34, -12, 0, 10, 22][n - 1] }]),
  ] },
  // «The Pharisees went straight out, and began to plan how they could take his life.»
  { verse: '41.3.6 40.12.14 42.6.11', lasts: 10, cues: [
    ['hand', 0, 0.5, { y: 260 }], ['hand shine', 0.5, 0.2, { show: 0 }], ['sky', 0.2, 1, 'gold'], ['town street', 0.3, 0.5, { up: 1 }], ['world', 0, 0, { bare: 0 }], ['man', 0.4, 0, { dx: 76, z: 0.3, face: 1, pose: 'cheers' }], ['child', 0.4, 0, { dx: 116, z: 0.27, face: -1, pose: 'cheers' }], ['man child', 0.6, 0.4, { up: 1 }, 'pop', 0.2], ['man', 3, 0, { pose: 'reaches' }], [LAW.join(' '), 1.6, 0, { y: 0, z: 0.34, pose: 'walks', face: -1 }], ...LAW.flatMap((name, i) => [[name, 1.6 + i * 0.3, 0, { up: 1, dx: 10 + i * 16 }], [name, 1.6 + i * 0.3, 1.8, { dx: [-150, -122, -98][i] }, 'even'], [name, 3.4 + i * 0.3, 0, { pose: i ? 'waits' : 'points', face: i ? -1 : 1 }]]), ['herod', 3.4, 0.4, { up: 1 }, 'pop'], ['herod', 4.6, 0, { pose: 'tells' }], ['world', 3.6, 3, { night: 0.3 }], ['sky', 3.6, 3, 'red'], ...says('plot', 5, 4.2, 1),
  ] },
];
// They sit in the synagogue, and out in the street they stand.
for (const name of LAW) cast[name].is.tells = cast[name].is.stands.replace('.stand', '.sittalk');

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === HAND && since > 1.4) { of('hand').turn += 1.2 * swing(time, 1.3); of('shine').size *= 1 + 0.03 * swing(time, 2); }
  if (beat === PLAN && since > 0.6) { of('child').y -= 9 * Math.abs(swing(time, 5.4)); if (since < 3) of('man').y -= 9 * Math.abs(swing(time, 5.4, 1)); }
  if (beat === WATCHED) of('man').y += 0.8 * swing(time, 1.6);
}
