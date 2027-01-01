// The strong man's house, Luke 11,14–22 and its two others (docs/claude/vandring.md). They say it is the darkness that
// drives out the darkness. Then he tells of a house with locked doors, and of one who is stronger.
import { DUST, acts, each, lent, puff, row, swing, thump } from '../walk-kit.js';

const [FREE, CLAIM, SPLIT, HOUSE] = [0, 1, 2, 3];
const FOLK = row('folk', 3), LAW = row('law', 2), OUT = row('out', 5);

export const beside = { story: 'beelsebul-og-den-sterke-mann', verse: '42.11.22 40.12.29 41.3.27', sky: 'day', land: 'city' };

export const cast = {
  ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), jesus: acts('jesus', 'stands points speaks walks reaches', { over: 8, lit: true }), man: acts('man2', 'stands grieves wonders speaks cheers walks', { over: 7, lit: true }), wisp: { is: 'empty-house/vind-1', over: 11 }, ...each(FOLK, (i) => acts(['woman', 'farmer', 'girl2'][i], i === 2 ? 'stands=child cheers=childup' : 'stands wonders cheers', { over: 5 })), ...each(LAW, (i) => acts(['scribe2', 'pharisee'][i], 'stands points speaks', { over: 6 })), 'say-1': { is: 'deaf-mute/say-1', over: 21, lit: true }, claim: { over: 21 },
  ...lent('prodigal-son', ['ridge', 'groves'], { behind: true, over: 0, sharp: 0.5 }), hill: { over: 2, sharp: 0.8 }, ...DUST,
  yard: { over: 2, behind: true }, keep: { over: 4, lit: 'inside', sharp: 1.1 }, strong: acts('soldier2', 'stands=hold+spear waits=guard shields=back falls=sitsad', { over: 9, sharp: 1.3 }), spear: { over: 10 }, shield: { over: 10 }, shine: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, ...each(OUT, (i) => acts(['man2', 'woman3', 'old2', 'child3', 'young2'][i], i === 3 ? 'walks=childrun cheers=childup stands=child' : 'walks wonders cheers stands', { over: 8, lit: true })),
};

export const first = {
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, jesus: { dx: -44, z: 0.3 }, man: { dx: 14, z: 0.28, pose: 'grieves', face: -1 }, wisp: { dx: 16, y: -128, z: 0.27, size: 0.8 }, ...each(FOLK, (i) => ({ dx: [-98, -134, -76][i], z: [0.4, 0.34, 0.24][i] })), ...each(LAW, (i) => ({ dx: [92, 130][i], z: [0.38, 0.32][i], face: -1 })), 'say-1': { dx: 20, y: -146, z: 0.27, size: 0.1, show: 0 }, claim: { dx: 84, y: -150, z: 0.3, size: 0.1, show: 0 },
  ridge: { z: 1.5 }, groves: { z: 1.05 }, hill: { z: 0.42 }, 'hill/crack': { show: 0 }, 'hill/rubble': { show: 0 }, yard: { z: 0.6 }, keep: { dx: 0, z: 0.5 }, 'keep/inside': { show: 0 }, strong: { dx: -2, z: 0.3, size: 1.14, pose: 'stands' }, spear: { dx: 40, y: 0, z: 0.28, show: 0 }, shield: { dx: -40, z: 0.27, show: 0 }, shine: { dx: -300, x: -80, y: -110, z: 0.46, size: 0.5, show: 0 }, ...each(OUT, () => ({ dx: 0, z: 0.49, show: 0, pose: 'walks' })), world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // «He drove out a demon that made a man mute. Then the man began to speak.»
  { verse: '42.11.14 40.12.22-23', lasts: 9, cues: [
    ['town street', 0, 0.5, { up: 1 }], [`${FOLK.join(' ')} ${LAW.join(' ')}`, 0.4, 0.4, { up: 1 }, 'pop', 0.08], ['man jesus', 0.9, 0.4, { up: 1 }, 'pop', 0.1], ['wisp', 1.3, 0.4, { up: 1 }], ['jesus', 2.4, 0, { pose: 'points' }], ['wisp', 2.9, 0.4, { size: 1.3, y: -150 }, 'pop'], ['wisp', 3.4, 1.3, { dx: 240, x: 90, y: -460, turn: 260 }, 'fall'], ['wisp', 4.7, 0.1, { show: 0 }], ['man', 4, 0, { pose: 'wonders' }], ['jesus', 4.6, 0, { pose: 'stands' }], ['man', 5.4, 0, { pose: 'speaks', face: -1 }], ['say-1', 5.4, 0, { up: 1, show: 1 }], ['say-1', 5.41, 0.35, { size: 0.9 }, 'pop'], ['folk-1', 6, 0, { pose: 'wonders' }], ['folk-2 folk-3', 6.4, 0, { pose: 'cheers' }, 'smooth', 0.2], ['say-1', 8.2, 0.3, { show: 0, size: 0.1 }],
  ] },
  // «It is by Beelzebul, the ruler of the evil spirits, that he drives them out.»
  { verse: '42.11.15 40.12.24 41.3.22', lasts: 8, cues: [
    ['man', 0, 0, { pose: 'stands' }], ['law-1', 0.4, 0, { pose: 'points' }], ['claim', 0.8, 0, { up: 1, show: 1 }], ['claim', 0.81, 0.35, { size: 1 }, 'pop'], ['claim/big', 2, 1.6, { dx: 22 }], ['claim/small', 2, 1.6, { dx: 34, show: 0 }], ['claim/big', 4.2, 0, { dx: 0 }], ['claim/small', 4.2, 0.3, { dx: 0, show: 1 }], ['claim/big', 4.8, 1.6, { dx: 22 }], ['claim/small', 4.8, 1.6, { dx: 34, show: 0 }], ['law-2', 2.6, 0, { pose: 'points' }], [FOLK.slice(0, 2).join(' '), 3, 0, { pose: 'stands' }, 'smooth', 0.2], ['folk-3', 3.2, 0, { pose: 'stands' }], ['jesus', 5, 0, { pose: 'speaks' }], ['claim', 7.3, 0.3, { size: 0.1, show: 0 }],
  ] },
  // «Every kingdom divided against itself is laid waste, and house falls upon house.»
  { verse: '42.11.17-18 40.12.25-26 41.3.24-26', lasts: 9.6, cues: [
    ['town street jesus man folk-1 folk-2 folk-3 law-1 law-2', 0, 0.4, { up: 0 }], ['ridge groves', 0.2, 0.5, { up: 1 }], ['hill', 0.5, 0.6, { up: 1 }, 'pop'], ...[1.8, 2.5, 3.2, 3.9].flatMap((at, i) => [['hill/left', at, 0.18, { turn: i % 2 ? 0 : -1.6 }], ['hill/right', at, 0.18, { turn: i % 2 ? 0 : 1.6 }], ['hill/left hill/right', at + 0.3, 0.2, { turn: 0 }]]), ['hill/crack', 2, 2.2, { show: 1 }], ...thump(4.6, 7), ['hill/crack', 4.6, 0.2, { show: 0 }], ['hill/left', 4.6, 1.5, { turn: -62, dx: -30, y: 30 }, 'fall'], ['hill/right', 4.7, 1.5, { turn: 58, dx: 30, y: 30 }, 'fall'], ...puff(1, 5.5, -78, 0.36, 1.6), ...puff(2, 5.7, 76, 0.36, 1.7), ...puff(3, 5.9, -20, 0.34, 1.9), ...puff(4, 6.1, 30, 0.34, 1.5), ...thump(6, 10), ['hill/left hill/right', 6.1, 0.5, { show: 0 }], ['hill/rubble', 5.7, 0.4, { show: 1 }], ['sky', 4.4, 2, 'dusk'],
  ] },
  // «When a strong man in full armour guards his own house, what he owns is safe. But when one who is stronger comes …»
  { verse: '42.11.21-22 40.12.29 41.3.27', lasts: 17, cues: [
    ['hill ridge groves', 0, 0.4, { up: 0 }], ['sky', 0, 1, 'night'], ['world', 0, 1, { night: 0.34 }], ['yard keep', 0.3, 0.5, { up: 1 }], ['strong', 0.9, 0.4, { up: 1 }, 'pop'], ['strong', 2.4, 0, { face: -1 }], ['strong', 3.4, 0, { face: 1 }], ['world', 0, 0, { at: 'keep', up: 90 }], ['world', 1, 2.4, { zoom: 1.2 }], ['strong', 4.4, 0, { pose: 'waits' }],
    ['shine', 4.6, 0, { up: 1 }], ['shine', 4.6, 2.2, { show: 0.95, size: 1.3, dx: -92, x: 0 }], ['strong', 5, 0, { face: -1 }], ['jesus', 5.4, 0, { up: 1, dx: -240, x: -60, z: 0.27, pose: 'walks', face: 1 }], ['jesus', 5.4, 1.9, { dx: -82, x: 0 }, 'even'], ['jesus', 7.3, 0, { pose: 'stands' }], ['strong', 6.4, 0, { pose: 'stands' }], ['strong', 7, 0.5, { dx: 18 }], ['strong', 7.9, 0, { pose: 'shields' }], ['spear', 7.9, 0, { up: 1, show: 1, dx: 44 }], ['spear', 7.9, 0.6, { turn: 84, dx: 60 }, 'fall'], ['strong', 8.7, 0, { pose: 'falls' }], ['strong', 8.7, 0.7, { dx: 84, z: 0.34, size: 1 }], ['shield', 8.8, 0, { up: 1, show: 1, dx: 96, y: -40, z: 0.25 }], ['shield', 8.8, 0.5, { y: 0, turn: 20 }, 'fall'], ...thump(9.2, 6),
    ['jesus', 9.6, 0, { pose: 'points' }], ['keep/inside', 9.8, 0.6, { show: 1 }], ['keep/l', 9.8, 0.9, { wide: 0.14 }], ['keep/r', 9.8, 0.9, { wide: 0.14 }], ['keep/bars', 10.2, 0.6, { show: 0 }], ['world', 9.6, 2, { night: 0.1, zoom: 1 }], ['sky', 9.6, 3, 'dawn'], ...OUT.flatMap((name, i) => [[name, 10.6 + i * 0.7, 0, { up: 1, z: 0.49, dx: 0 }], [name, 10.6 + i * 0.7, 0.4, { show: 1 }], [name, 10.9 + i * 0.7, 2.2, { dx: [-36, 44, -8, 20, 78][i], z: [0.24, 0.36, 0.4, 0.2, 0.3][i], face: [-1, 1, -1, 1, 1][i] }, 'even'], [name, 13.1 + i * 0.5, 0, { pose: i === 2 ? 'wonders' : 'cheers' }]]), ['jesus', 12.4, 0, { pose: 'stands' }], ['shine', 11, 3, { size: 1.9, show: 0.7, dx: -30 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  const it = of('wisp'); it.y += 7 * swing(time, 2.6); it.turn += 10 * swing(time, 2.1); of('wisp/tail').turn = 18 * swing(time, 4);
  of('shine').size *= 1 + 0.05 * swing(time, 2.2); of('claim/big').turn = 14 * swing(time, 3); of('claim/small').turn = -18 * swing(time, 3.4);
  if (beat === HOUSE && since > 15) OUT.forEach((name, i) => { of(name).y -= 7 * Math.abs(swing(time, 5.2, i)); });
}
