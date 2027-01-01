// The widow’s son in Nain, Luke 7,11–17 (docs/claude/vandring.md). Two long rows of people meet in the gate. One of them
// is for a dead man. Only one of them goes back into the town.
import { acts, each, hops, lent, row, swing } from '../walk-kit.js';

const [MEET, MOTHER, RISES, GIVEN, ONE] = [0, 1, 2, 3, 4];
const WITH = row('with', 3), MOURN = row('mourn', 2), BEAR = row('bear', 2);

export const beside = { story: 'enkens-sonn-i-nain-oppvekkes', verse: '42.7.15', sky: 'noon', land: 'hills' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), gate: { is: 'samaritan-woman/gate', behind: true, over: 2, sharp: 0.7, travels: 110 }, jesus: acts('jesus', 'walks stands speaks reaches gives blesses', { over: 8, lit: true }), ...each(WITH, (i) => acts(['peter', 'woman2', 'man4'][i], 'walks stands wonders cheers', { over: 6 })),
  bier: { is: 'bier@80,110*1.5', over: 6 }, son: acts('young2', 'lies sits tells stands walks cheers', { over: 7 }), shroud: { over: 8 }, ...each(BEAR, (i) => acts(['man5', 'man3'][i], 'bears cheers', { over: 8 })), mother: acts('widow', 'weeps grieves begs runs wonders cheers', { over: 9 }), ...each(MOURN, (i) => acts(['mourner2', 'oldwoman'][i], 'weeps walks shields=guard cheers', { over: 5 })), shine: { is: 'jesus-birth/glow', over: 4, lit: true, sharp: 0.5 },
  both: { thinks: 'widow.stand@62&man5.stand@102 widow.stand@62&!man5.stand@102', over: 30 }, two: { thinks: 'widow.stand@50&man5.stand@86&child2.stand@118 widow.stand@64&child2.stand@100', tail: 'right', over: 30 },
};
delete cast.both;

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, gate: { dx: 96, z: 0.86 }, jesus: { dx: -260, x: -90, z: 0.28 }, ...each(WITH, (i) => ({ dx: -290 - i * 26, x: -90, z: [0.44, 0.52, 0.38][i], pose: 'walks' })), bier: { dx: 70, y: -124, z: 0.56, size: 0.8 }, son: { dx: 70, y: -152, z: 0.555, size: 0.8, face: -1, pose: 'lies' }, shroud: { dx: 70, y: -152, z: 0.55, size: 0.8 }, ...each(BEAR, (i) => ({ dx: [30, 110][i], z: 0.55, size: 0.9, face: -1, pose: 'bears' })), mother: { dx: 140, z: 0.5, face: -1, pose: 'weeps' }, ...each(MOURN, (i) => ({ dx: [160, 190][i], z: [0.58, 0.52][i], face: -1, pose: 'weeps' })), shine: { dx: 30, y: -150, z: 0.45, size: 0.1, show: 0 }, two: { dx: 92, y: -156, z: 0.28, size: 0.1 }, world: { far: 0 }, sky: { is: 'noon' },
};

const DEAD = ['bier', 'son', 'shroud', ...BEAR];
/** They carry him together. */
const borne = (at, over, by, z) => DEAD.map((name) => [name, at, over, { dx: first[name].dx + by, z: z + (first[name].z - 0.56), size: z < 0.4 ? 1 : 0.9 }, 'even']);

export const beats = [
  // «As he came near the gate of the town, a dead man was being carried out: his mother’s only son, and she was a widow.»
  { verse: '42.7.11-12', lasts: 10.4, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], ['gate', 0.2, 0.5, { up: 1 }], ['jesus', 0.8, 0, { up: 1, pose: 'walks' }], [WITH.join(' '), 0.8, 0, { up: 1 }], ['jesus', 0.8, 4.4, { dx: -70, x: 0 }, 'even'], ...WITH.map((name, i) => [name, 0.8, 4.4, { dx: [-118, -92, -150][i], x: 0 }, 'even']), [`${DEAD.join(' ')} mother ${MOURN.join(' ')}`, 1.6, 0.5, { up: 1 }], ...borne(2, 5, -30, 0.4), ['mother', 2, 5, { dx: 116, z: 0.3, size: 1 }, 'even'], ...MOURN.map((name, i) => [name, 2, 5, { dx: [138, 168][i], z: [0.46, 0.4][i] }, 'even']), ['jesus', 5.2, 0, { pose: 'stands' }], [WITH.join(' '), 5.2, 0, { pose: 'stands' }], [BEAR.join(' '), 2, 5, { steps: 1, jumps: 2 }], ['sky', 4, 4, 'fog'], ['with-2 with-3', 7, 0, { pose: 'wonders' }],
  ] },
  // «When the Lord saw her, he was deeply moved, and said: Do not weep.»
  { verse: '42.7.12-13', lasts: 10, cues: [
    [BEAR.join(' '), 0, 0, { steps: 0 }], ['mother', 0.6, 0, { pose: 'grieves' }], ['two', 1.2, 0, { up: 1, size: 0.1, show: 1 }], ['two', 1.21, 0.35, { size: 1 }, 'pop'], ['two/m1 two/m2', 1.2, 0, { show: 0, size: 0.4 }], ['two/m1', 1.5, 0.3, { show: 1, size: 1 }, 'pop'], ['two/m2', 2.9, 0.3, { show: 1, size: 1 }, 'pop'], ['two', 4.8, 0.3, { size: 0.1, show: 0 }], ['mother', 5, 0, { pose: 'weeps' }], ['jesus', 5.2, 0, { pose: 'walks' }], ['jesus', 5.2, 1.6, { dx: 70, z: 0.27 }, 'even'], ['jesus', 6.8, 0, { pose: 'speaks' }], ['world', 0, 0, { at: 'mother', up: 70 }], ['world', 5.6, 2, { zoom: 1.35 }], ['world', 8.6, 1.3, { zoom: 1 }],
  ] },
  // «He went up and touched the bier, and the bearers stood still. Young man, I say to you: Get up!»
  { verse: '42.7.14-15', lasts: 11, cues: [
    ['jesus', 0.3, 0, { pose: 'walks', face: -1 }], ['jesus', 0.3, 1, { dx: 46, z: 0.3 }, 'even'], ['jesus', 1.3, 0, { pose: 'reaches' }], [BEAR.join(' '), 1.5, 0, { y: 0 }], ['sky', 2, 2, 'noon'], ['shine', 3, 0, { up: 1, dx: 36 }], ['shine', 3.2, 2, { show: 1, size: 0.7 }], ['shroud', 4.8, 0.9, { y: -30, turn: 18, show: 0 }], ['son', 5.4, 0, { pose: 'sits' }], ['son', 5.4, 0.3, { y: -136 }, 'pop'], [MOURN.join(' '), 6, 0, { pose: 'shields' }, 'smooth', 0.15], ['mother', 6.6, 0, { pose: 'begs' }], ['son', 7.4, 0, { pose: 'tells' }], ['shine', 7, 2, { show: 0 }], [WITH.join(' '), 7.6, 0, { pose: 'wonders' }, 'smooth', 0.1],
  ] },
  // «… and Jesus gave him back to his mother.»
  { verse: '42.7.15', lasts: 8, cues: [
    ['bier', 0.4, 0.5, { y: -40 }], ['son', 0.8, 0, { pose: 'stands' }], ['son', 0.8, 0.4, { y: 0, dx: 26, z: 0.27, size: 1 }, 'pop'], ['bier', 1, 0.4, { up: 0 }], ['jesus', 1.2, 0, { pose: 'gives', face: 1 }], ['jesus', 1.2, 0.7, { dx: -18, z: 0.3 }], ['son', 2, 0, { pose: 'walks', face: 1 }], ['son', 2, 0.9, { dx: 62 }, 'even'], ['mother', 2, 0, { pose: 'runs' }], ['mother', 2, 0.9, { dx: 86, z: 0.25 }, 'even'], ['son', 2.9, 0, { pose: 'stands' }], ['mother', 2.9, 0, { pose: 'wonders' }], ['world', 0, 0, { at: 'son', up: 70 }], ['world', 2.6, 1.6, { zoom: 1.4 }], ['mother', 5, 0, { pose: 'cheers' }], ['world', 6.4, 1.4, { zoom: 1 }],
  ] },
  // «A great prophet has appeared among us! God has come to his people!»
  { verse: '42.7.16', lasts: 9, cues: [
    [`${MOURN.join(' ')} ${BEAR.join(' ')} ${WITH.join(' ')}`, 0.3, 0, { pose: 'cheers' }, 'smooth', 0.08], ['bear-1', 0.3, 0.8, { dx: -40, z: 0.44 }], ['bear-2', 0.3, 0.8, { dx: 128, z: 0.44 }], ['sky', 0, 2, 'gold'], ['son', 2.4, 0, { pose: 'walks', face: 1 }], ['mother', 2.4, 0, { pose: 'cheers', face: 1 }], ...[['son', 84], ['mother', 116], ['jesus', 48], ['mourn-1', 78], ['mourn-2', 126], ['bear-1', 56], ['bear-2', 96], ['with-1', 30], ['with-2', 66], ['with-3', 36]].flatMap(([name, to], i) => [[name, 2.6 + (i % 5) * 0.25, 0, { face: 1 }], [name, 2.6 + (i % 5) * 0.25, 4.6, { dx: to, z: 0.84, size: 0.96 }, 'even'], [name, 6.9 + (i % 5) * 0.25, 0.4, { show: 0 }]]), ['jesus', 2.4, 0, { pose: 'walks', face: 1 }], [WITH.slice(0, 2).join(' '), 2.6, 0, { pose: 'walks' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === MEET && since > 2 && since < 7) { const y = 2.4 * Math.abs(swing(time, 4.6)); for (const name of ['bier', 'son', 'shroud']) of(name).y -= y; of('mother').y -= y; }
  if (beat === ONE && since > 0.3) hops(of, [...MOURN, ...BEAR, 'with-3', 'mother'], time, 9);
  if (beat === RISES) of('shine').size *= 1 + 0.04 * swing(time, 3);
}
