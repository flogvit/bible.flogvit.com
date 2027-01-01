// What it costs to follow him, Luke 14,27–33 (docs/claude/vandring.md). A tower that ended too early, a king who counted
// first, and somebody who puts down what he carries.
import { comes, each, goes, leaves, lent, row, says, swing, thump } from '../walk-kit.js';

const [COUNTS, STOPS, KINGS, PEACE, FOLLOWS] = [0, 1, 2, 3, 4];
const [OURS, THEIRS, LAUGH] = [row('our', 3), row('their', 6), row('laugh', 3)];
const WHO = ['man5', 'woman6', 'child2'];
const stones = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => `turm/s${from + i}`);

export const beside = { story: 'kravet-til-disippelskap', verse: '42.14.28', sky: 'morning', land: 'field' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 1, sharp: 0.5 }), turm: { behind: true, over: 4 }, scaffold: { behind: true, over: 5 }, ugras: { over: 6 }, plan: { thinks: 'watchtower@80,110 > #coins2', tail: 'middle', over: 30 }, purse: { is: '#sack', over: 12 },
  man: { is: { sits: 'man4.sit', counts: 'man4.sittalk', stands: 'man4.stand', lifts: 'man4.reach', empty: 'man4.sad', points: 'man4.point' }, over: 9, shadow: 30 }, 'mason-1': { is: { works: 'slave.strike+hammer', walks: 'slave.walk', asks: 'slave.give' }, over: 8, shadow: 30 }, 'mason-2': { is: { works: 'servant2.strike+trowel', walks: 'servant2.walk', asks: 'servant2.give' }, over: 8, shadow: 30 }, ...each(LAUGH, (i) => ({ is: { walks: `${WHO[i]}.walk`, points: `${WHO[i]}.point`, laughs: `${WHO[i]}.raise` }, over: 9, shadow: 28 })),
  king: { is: { stands: 'king3.stand', counts: 'king3.point', thinks: 'king3.heart', sends: 'king3.point' }, over: 10, shadow: 32 }, foe: { is: 'assyrian.stand', over: 5, shadow: 32 }, ...each(OURS, (i) => (i ? { like: 'our-1', over: 8, shadow: 28 } : { is: 'soldier3.guard+spear', over: 8, shadow: 28 })), ...each(THEIRS, (i) => (i ? { like: 'their-1', over: 4, shadow: 26 } : { is: 'assyrian.guard+spear', over: 4, shadow: 26 })), envoy: { is: { walks: 'messenger2.walk+olive', gives: 'messenger2.give+olive' }, over: 9, shadow: 30 },
  jesus: { is: { walks: 'jesus.walk', waits: 'jesus.bless', stands: 'jesus.stand' }, over: 8, shadow: 30, lit: true }, one: { is: { heavy: 'young.headload+bundle', stands: 'young.stand', walks: 'young.walk', puts: 'young.bend', looks: 'young.heart' }, over: 9, shadow: 30 }, bundle: { is: '#bundle', over: 7 }, cloak: { is: '#cloak', over: 6 }, chest: { is: '#chest', over: 6 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, turm: { dx: 42, z: 0.46 }, ...Object.fromEntries([...stones(1, 7), 'turm/top'].map((name) => [name, { show: 0, size: 0.6 }])), scaffold: { dx: 42, z: 0.44 }, ugras: { dx: 42, z: 0.4, size: 0.2 }, plan: { dx: -70, y: -130, z: 0.2, size: 0.1 }, purse: { dx: -34, z: 0.16, size: 0.56 }, man: { dx: -78, z: 0.2, pose: 'sits' }, 'mason-1': { dx: -14, z: 0.4 }, 'mason-2': { dx: 104, z: 0.4, face: -1 }, ...each(LAUGH, (i) => ({ z: [0.22, 0.34, 0.14][i], size: i === 2 ? 0.76 : 1 })),
  king: { dx: -96, z: 0.16 }, foe: { dx: 106, z: 0.62, face: -1 }, ...each(OURS, (i) => ({ dx: [-128, -84, -44][i], z: [0.36, 0.42, 0.34][i] })), ...each(THEIRS, (i) => ({ dx: [20, 54, 88, 122, 38, 72][i], z: i < 4 ? 0.62 : 0.5, face: -1 })), envoy: { dx: -60, z: 0.22 }, jesus: { z: 0.36 }, one: { z: 0.2 }, bundle: { dx: -60, z: 0.18, size: 0.6 }, cloak: { dx: -24, z: 0.2, size: 0.5 }, chest: { dx: -96, z: 0.24, size: 0.5 }, world: { far: 0 }, sky: { is: 'morning' },
};

const LAND = 'ridge groves track';
const layer = (name, at) => [[name, at, 0, { show: 1 }], [name, at, 0.3, { size: 1 }, 'pop']];

export const beats = [
  // «Which of you, if he wants to build a tower, does not first sit down and work out what it will cost?»
  { verse: '42.14.28', lasts: 7.6, cues: [[LAND, 0, 0.5, { up: 1 }], ['man', 0.5, 0.4, { up: 1 }, 'pop'], ['purse', 0.9, 0.3, { up: 1 }, 'pop'], ...says('plan', 1.4, 5.4, 3, 0.8), ['man', 2.4, 0, { pose: 'counts' }], ['purse', 4.2, 0.2, { size: 0.64 }], ['purse', 4.4, 0.3, { size: 0.56 }]] },
  // «… Otherwise, when he has laid the foundation and cannot finish, everyone who sees it will laugh at him.»
  { verse: '42.14.29', lasts: 13, cues: [
    ['man', 0, 0, { pose: 'points' }], ['turm scaffold', 0.2, 0, { up: 1 }], ['mason-1 mason-2', 0.3, 0.3, { up: 1 }, 'pop'], ['mason-1 mason-2', 0.3, 0, { pose: 'works' }], ...stones(1, 4).flatMap((name, i) => [...layer(name, 0.9 + i * 0.9), ...thump(1 + i * 0.9, 2), ['purse', 1 + i * 0.9, 0.3, { size: 0.44 - i * 0.1 }]]), ['purse', 4.6, 0.2, { show: 0 }], ['mason-1 mason-2', 4.9, 0, { pose: 'asks', face: -1 }], ['man', 5.2, 0, { pose: 'empty' }], ...leaves('mason-1', 6.2, 1.5, -1), ['mason-1', 6.2, 0, { z: 0.34 }], ...leaves('mason-2', 6.4, 1.5, 1), ['scaffold', 7, 0.5, { up: 0 }], ['ugras', 7.4, 0, { up: 1 }], ['ugras', 7.4, 1.6, { size: 1 }],
    ...LAUGH.flatMap((name, i) => [...comes(name, 7.6 + i * 0.4, 1.3, [88, 120, 44][i], 'points', 1), [name, 9.8 + i * 0.3, 0, { pose: 'laughs' }]]),
  ] },
  // «Or what king goes out to war against another king without first sitting down to consider …»
  { verse: '42.14.31', lasts: 9, cues: [
    [`man turm ugras purse ${LAUGH.join(' ')}`, 0, 0.4, { up: 0 }], ['sky', 0, 1, 'gold'], ['king', 0.3, 0.4, { up: 1 }, 'pop'], [OURS.join(' '), 0.7, 0.3, { up: 1 }, 'pop', 0.3], ['foe', 2.2, 0.3, { up: 1 }], [THEIRS.join(' '), 2.4, 0.3, { up: 1 }, 'pop', 0.3], ['king', 1.6, 0, { pose: 'counts' }], ['king', 5, 0, { pose: 'thinks' }], ['king', 6.4, 0, { face: -1 }], ['king', 7.2, 0, { face: 1 }],
  ] },
  // «If not, he sends messengers while the other is still far away, and asks for peace.»
  { verse: '42.14.32', lasts: 7.4, cues: [
    ['king', 0.2, 0, { pose: 'sends' }], ['envoy', 0.3, 0.3, { up: 1 }], ['envoy', 0.6, 0, { pose: 'walks' }], ['envoy', 0.6, 2.4, { dx: 66, z: 0.46 }, 'even'], ['envoy', 3, 0, { pose: 'gives' }], [THEIRS.join(' '), 4.2, 0, { face: 1 }, 'smooth', 0.1], ['foe', 4.2, 0, { face: 1 }], [[...THEIRS, 'foe'].join(' '), 4.6, 2, { dx: 260, x: 120 }, 'even'], ['king', 5, 0, { pose: 'thinks' }], [[...THEIRS, 'foe'].join(' '), 6.7, 0.2, { show: 0 }],
  ] },
  // «So none of you can be my disciple without giving up everything he has.»
  { verse: '42.14.33', lasts: 11, cues: [
    [`king envoy foe ${OURS.join(' ')} ${THEIRS.join(' ')}`, 0, 0.4, { up: 0 }], ['sky', 0, 1.4, 'sunrise'], ...comes('jesus', 0.4, 1.6, 74, 'stands', -1), ['one', 1, 0, { up: 1, x: -90, dx: -250, pose: 'heavy' }], ['one', 1, 1.6, { x: 0, dx: -46 }, 'even'], ['jesus', 2.6, 0, { pose: 'waits', face: -1 }], ['one', 3, 0, { pose: 'looks' }], ['bundle', 3, 0, { up: 1 }], ['bundle', 3, 0.01, { y: -130, dx: -46 }], ['bundle', 3.02, 0.5, { y: 0, dx: -92 }, 'fall'], ['one', 3.9, 0, { pose: 'puts' }], ['chest', 4.2, 0.3, { up: 1 }, 'pop'], ['cloak', 4.9, 0.3, { up: 1 }, 'pop'], ['one', 5.6, 0, { pose: 'stands' }], ['one', 6.2, 0, { pose: 'walks', face: 1 }], ['one', 6.2, 1.3, { dx: 30, z: 0.3 }, 'even'], ['jesus', 7, 0, { pose: 'walks', face: 1 }], ['jesus', 7, 3, { dx: 150, z: 0.9 }, 'even'], ['one', 7.5, 2.7, { dx: 112, z: 0.86 }, 'even'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === STOPS) { if (since < 4.9) for (const [i, name] of ['mason-1', 'mason-2'].entries()) of(name).turn = 7 * swing(time, 6.4, i * 2); if (since > 9.8) LAUGH.forEach((name, i) => { of(name).y -= 7 * Math.abs(swing(time, 7, i)); }); }
  if (beat === KINGS) for (const name of OURS) of(name).y += 0.6 * swing(time, 2);
}
