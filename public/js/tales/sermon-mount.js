// The sermon on the mount, Matthew 5 to 7, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a light: who gets it, where it is put, and the window that is still lit when the storm is over. In the evening they all carry one home.
import { DUST, puff } from '../walk-kit.js';

const [BLESSED, LAMP, LILIES, HOUSES, HOME] = [0, 1, 2, 3, 4];
/** The first three he looks at: the poor, one who mourns, and one nobody asks. */
const LOW = { poor: ['beggar', -104, 0.24], mourns: ['mourner', -34, 0.16], meek: ['slave', 48, 0.18] };
const FOLK = { 'folk-1': ['man4', 116, 0.26], 'folk-2': ['woman3', -150, 0.36], 'folk-3': ['old', 150, 0.4], 'folk-4': ['woman5', 88, 0.4], 'folk-5': ['farmer', -72, 0.42] };
const [THREE, REST] = [Object.keys(LOW), Object.keys(FOLK)];
const ALL = [...THREE, ...REST];
const LILY = { 'lily-1': [-104, 0.12, 1.2], 'lily-2': [-44, 0.24, 0.86], 'lily-3': [112, 0.12, 1.15], 'lily-4': [-150, 0.26, 0.8], 'lily-5': [74, 0.28, 0.76] };

export const cast = {
  slope: { behind: true, over: 0 }, jesus: { is: { sits: 'jesus.sit', speaks: 'jesus.sittalk', opens: 'jesus.sitraise' }, over: 3, lit: true, sharp: 1.3 },
  ...Object.fromEntries(THREE.map((name) => [`${name}-glow`, { ...(name === 'poor' ? { is: 'jesus-birth/glow' } : { like: 'poor-glow' }), over: 4, lit: true, sharp: 0.7 }])), ...Object.fromEntries(THREE.map((name) => { const [look] = LOW[name]; return [name, { is: { low: `${look}.sitsad`, lifts: `${look}.sitraise`, goes: `${look}.walk+lamp` }, over: 7, shadow: 26, lit: true }]; })),
  ...Object.fromEntries(REST.map((name) => [name, { is: { sits: `${FOLK[name][0]}.sitback`, goes: `${FOLK[name][0]}.walk+lamp` }, over: 6, shadow: 26 }])), uptown: { behind: true, over: 0, lit: 'lights' }, stand: { over: 6, shadow: 20 }, flame: { is: 'resurrection/lamp', over: 7, lit: true, sharp: 1.3 }, shine: { like: 'poor-glow', over: 5, lit: true, sharp: 0.6 }, bushel: { over: 9, sharp: 1.2 }, child: { is: { stands: 'child3.child', lifts: 'child3.childup', runs: 'child3.childrun' }, over: 10, shadow: 20 },
  'lily-1': { over: 9, sharp: 1.2 }, ...Object.fromEntries(Object.keys(LILY).slice(1).map((name) => [name, { like: 'lily-1', limbs: true, over: 9, sharp: 1.2 }])), king: { is: { walks: 'salomo.walk', stands: 'salomo.stand', wonders: 'salomo.heart', kneels: 'salomo.kneel' }, over: 6, shadow: 32 }, bird: { is: 'resurrection/bird', over: 11, sharp: 1.3 },
  'on-rock': { over: 3 }, 'on-sand': { over: 3 }, wise: { is: 'man3.raise', limbs: false, over: 6, shadow: 26 }, fool: { is: 'man6.raise', limbs: false, over: 6, shadow: 26 }, torrent: { over: 8 }, 'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], };

export const first = {
  slope: { z: 0.72, size: 1.06 }, jesus: { dx: 4, y: -92, z: 0.68, size: 1.2 }, ...Object.fromEntries(THREE.map((name) => [name, { dx: LOW[name][1], z: LOW[name][2], pose: 'low' }])), ...Object.fromEntries(THREE.map((name) => [`${name}-glow`, { dx: LOW[name][1], y: -50, z: LOW[name][2] + 0.02, size: 0.05, show: 0 }])), ...Object.fromEntries(REST.map((name) => [name, { dx: FOLK[name][1], z: FOLK[name][2], pose: 'sits' }])),
  uptown: { dx: -40, z: 1.3, y: 30 }, 'uptown/lights': { show: 0 }, stand: { dx: 36, z: 0.24, size: 1 }, flame: { dx: 32, y: -86, z: 0.24, size: 1.2 }, 'flame/smoke': { show: 0 }, shine: { dx: 36, y: -96, z: 0.3, size: 0.9, show: 0.9 }, bushel: { dx: 36, y: -330, z: 0.2, size: 1.34, show: 0 }, child: { dx: -230, z: 0.16 },
  ...Object.fromEntries(Object.entries(LILY).map(([name, [dx, z, size]]) => [name, { dx, z, size: size * 0.05 }])), ...Object.fromEntries(Object.keys(LILY).map((name) => [`${name}/bloom`, { size: 0.2 }])), king: { dx: 260, z: 0.18, face: -1, pose: 'walks' }, bird: { dx: -260, y: -340, z: 0.2, size: 1.2 },
  'on-rock': { dx: -76, z: 0.34, size: 0.86, show: 0 }, 'on-sand': { dx: 78, z: 0.34, size: 0.86, show: 0 }, wise: { dx: -132, z: 0.2 }, fool: { dx: 134, z: 0.2, face: -1 }, torrent: { z: 0.26, y: 300 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // «Blessed are the poor in spirit, for the kingdom of heaven is theirs. Blessed are those who mourn, for they shall be comforted.»
  { verse: '40.5.3-5', lasts: 13, cues: [
    ['slope', 0, 0.5, { up: 1 }], ['jesus', 0.3, 0.4, { up: 1 }], [ALL.join(' '), 0.4, 0.4, { up: 1 }, 'pop', 0.08], ['air', 0, 1, { petals: 0.3 }], ['jesus', 1.6, 0, { pose: 'speaks' }], ...THREE.flatMap((name, i) => [[`${name}-glow`, 2.4 + i * 2.6, 0, { up: 1 }], [`${name}-glow`, 2.4 + i * 2.6, 1.1, { size: 0.3, show: 1 }], [name, 3.2 + i * 2.6, 0, { pose: 'lifts' }], [name, 3.2 + i * 2.6, 0.16, { y: -7 }, 'out'], [name, 3.36 + i * 2.6, 0.2, { y: 0 }, 'fall']]), ['jesus', 10.4, 0, { pose: 'opens' }],
  ] },
  // «A town on a hill cannot be hidden. And nobody lights a lamp and puts it under a tub, but on a stand, and it shines for all in the house.»
  { verse: '40.5.14-15', lasts: 14.4, cues: [
    ['air', 0, 0.8, { petals: 0 }], [`${ALL.join(' ')} ${THREE.map((name) => `${name}-glow`).join(' ')} slope jesus`, 0.2, 0.5, { up: 0 }], ['sky', 0.2, 1.4, 'dusk'], ['uptown', 0.6, 0.6, { up: 1 }], ['sky', 2, 1.2, 'starry'], ['world', 1.8, 1.4, { night: 0.3 }], ['uptown/lights', 2.4, 1.2, { show: 1 }], ['stand flame shine', 3.4, 0.4, { up: 1 }, 'pop'],
    ['bushel', 5, 0, { up: 1 }], ['bushel', 5, 0.3, { show: 1 }], ['bushel', 5, 0.9, { y: -56 }, 'fall'], ['shine', 5.7, 0.5, { show: 0 }], ['flame', 5.8, 0.1, { show: 0 }], ['world', 5.7, 0.5, { night: 0.52 }], ['child', 7, 0, { up: 1, pose: 'runs' }], ['child', 7, 1.3, { dx: 0 }, 'even'], ['child', 8.3, 0, { pose: 'lifts' }], ...[8.8, 9.2].flatMap((at) => [['bushel', at, 0.12, { turn: 7 }], ['bushel', at + 0.12, 0.2, { turn: 0 }]]), ['bushel', 9.8, 0.7, { y: -168, turn: 16 }, 'out'], ['flame', 9.8, 0.1, { show: 1 }], ['shine', 9.8, 1.1, { show: 1, size: 1.3 }], ['world', 9.8, 0.9, { night: 0.16 }], ['bushel', 11, 0.8, { dx: -90, y: -10, turn: 180 }, 'fall'], ['child', 11.2, 0, { jumps: 7 }], ['child', 12.8, 0, { jumps: 0, pose: 'stands' }],
  ] },
  // «Look at the lilies of the field, how they grow. Not even Solomon in all his glory was dressed like one of them.»
  { verse: '40.6.28-29', lasts: 13.6, cues: [
    ['stand flame shine bushel child uptown', 0, 0.4, { up: 0 }], ['sky', 0, 1, 'morning'], ['world', 0, 1, { night: 0 }], ['sky', 1.4, 1, 'day'], ['slope', 0.2, 0.5, { up: 1 }], ...Object.entries(LILY).flatMap(([name, [, , size]], i) => [[name, 0.8 + i * 0.2, 0, { up: 1 }], [name, 0.8 + i * 0.2, 1.4, { size }, 'out'], [`${name}/bloom`, 2 + i * 0.2, 0.9, { size: 1.15 }, 'pop']]),
    ['king', 3.4, 0, { up: 1 }], ['king', 3.4, 2, { dx: 18 }, 'even'], ['king', 5.4, 0, { pose: 'stands' }], ['king', 6.4, 0, { pose: 'wonders' }], ['bird', 5, 0, { up: 1 }], ['bird', 5, 2.6, { dx: 14, y: -164 }], ['king', 8.8, 0, { pose: 'kneels' }], ['bird', 8.8, 0.5, { y: -124, dx: 6 }], ['lily-2', 9.6, 0.6, { turn: 14 }], ['bird', 11, 1.8, { dx: 260, y: -420 }], ['air', 9, 1.6, { petals: 0.6, birds: 0.4 }],
  ] },
  // «The rain fell, the rivers came, and the winds blew and beat against that house. But it did not fall, for it was built on the rock.»
  { verse: '40.7.24-27', lasts: 16, cues: [
    [`king bird ${Object.keys(LILY).join(' ')} slope`, 0, 0.4, { up: 0 }], ['air', 0, 0.6, { petals: 0, birds: 0 }], ['on-rock on-sand', 0.3, 0, { up: 1, y: -40 }], ['on-rock', 0.4, 0.5, { show: 1, y: 0 }, 'fall'], ['on-sand', 0.9, 0.5, { show: 1, y: 0 }, 'fall'], ...puff(1, 0.9, 0, 0.3, 0.7), ['dust-1', 0.9, 0, { dx: -76 }], ...puff(2, 1.4, 0, 0.3, 0.7), ['dust-2', 1.4, 0, { dx: 78 }], ['wise fool', 1.6, 0.4, { up: 1 }, 'pop', 0.2], ['wise fool', 2, 0, { jumps: 5 }], ['wise fool', 3.2, 0, { jumps: 0 }],
    ['sky', 3.4, 1.4, 'storm'], ['world', 3.4, 1.4, { night: 0.26 }], ['wise fool', 4.2, 0.4, { show: 0 }], ['air', 4.4, 0.8, { rain: 1 }], ['torrent', 5, 0, { up: 1 }], ['torrent', 5, 3.4, { y: -10 }], ...[6.4, 7.4, 8.4].flatMap((at) => [['on-rock on-sand', at, 0.12, { x: 5 }], ['on-rock on-sand', at + 0.12, 0.2, { x: 0 }]]), ['on-sand', 7.6, 1, { turn: 5 }], ['on-sand/left', 9, 1.2, { turn: -34, x: -26, y: 20 }, 'fall'], ['on-sand/right', 9.2, 1.3, { turn: 40, x: 34, y: 26 }, 'fall'], ['world', 9.6, 0, { shake: 6 }], ['world', 9.61, 0.6, { shake: 0 }, 'ring'], ['on-sand', 10.2, 2, { y: 150, dx: 150 }], ['on-sand', 11.6, 0.6, { show: 0 }],
    ['air', 12, 1.4, { rain: 0 }], ['torrent', 12, 2.6, { y: 260 }], ['sky', 12.2, 1.6, 'evening'], ['world', 12.2, 1.6, { night: 0.1 }], ['wise', 13.6, 0, { dx: -20, z: 0.2 }], ['wise', 13.6, 0.4, { show: 1 }],
  ] },
  // «Let your light shine for others in the same way.»
  { verse: '40.5.16', lasts: 12, cues: [
    ['on-rock on-sand wise torrent', 0, 0.4, { up: 0 }], ['sky', 0.2, 1.4, 'starry'], ['world', 0.2, 1.4, { night: 0.2 }], ['slope jesus', 0.2, 0.5, { up: 1 }], ['jesus', 0.2, 0, { pose: 'opens' }], ...ALL.flatMap((name, i) => [[name, 0.5, 0, { pose: 'goes', up: 1, show: 0, dx: -20 + (i % 3) * 14, y: -80, z: 0.7, size: 0.8, face: i % 2 ? 1 : -1 }], [name, 0.6 + i * 0.9, 0.4, { show: 1 }], [name, 0.6 + i * 0.9, 4.6, { dx: (i % 2 ? 1 : -1) * (40 + ((i * 37) % 90)), y: 0, z: 0.14 + ((i * 3) % 5) * 0.07, size: 1 }, 'even']]),
    ...THREE.flatMap((name, i) => [[`${name}-glow`, 0.6 + i * 0.9, 0, { up: 1, dx: -20 + (i % 3) * 14, y: -130, z: 0.72, size: 0.16, show: 1 }], [`${name}-glow`, 0.6 + i * 0.9, 4.6, { dx: (i % 2 ? 1 : -1) * (40 + ((i * 37) % 90)), y: -64, z: 0.16 + ((i * 3) % 5) * 0.07, size: 0.22 }, 'even']]), ['uptown', 4, 0, { up: 1, dx: 160, z: 1.6 }], ['uptown', 4, 1, { show: 1 }], ['jesus', 6, 0, { pose: 'sits' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === BLESSED || beat === HOME) for (const [i, name] of THREE.entries()) of(`${name}-glow`).size *= 1 + 0.06 * swing(time, 1.6, i);
  if (beat === LAMP) { of('flame/flame').turn += 5 * swing(time, 6); of('shine').size *= 1 + 0.03 * swing(time, 5); }
  if (beat === LILIES) {
    for (const [i, name] of Object.keys(LILY).entries()) of(name).turn += 2.6 * swing(time, 1.2, i);
    const wing = of('bird/wing'); wing.turn += since < 7.4 || since > 11 ? 26 * swing(time, 14) : 0; of('bird').y += since < 7.4 ? 6 * swing(time, 3) : 0;
  }
  if (beat === HOUSES) of('torrent').dx = ((time * 90) % 200) - 100;
}
