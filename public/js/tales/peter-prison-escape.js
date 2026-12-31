// Peter gets out of prison, Acts 12, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is doors. The iron gate opens by itself. The door of his friends stays shut, because she who should open it is too glad.
import { thump } from '../walk-kit.js';

const [PRAYED, WOKEN, OUT, SHUT, OPEN] = [0, 1, 2, 3, 4];
/** Those who pray in the house of Mary, the mother of John Mark. */
const FRIENDS = { mary: ['maria-mor-til-markus', -116, 0.44], mark: ['johannes-markus', -164, 0.47], 'friend-1': ['old2', -196, 0.36], 'friend-2': ['widow', -62, 0.48] };
const NAMES = Object.keys(FRIENDS);
/** The door in the wall, and where one stands outside it. */
const [DOOR, STEP] = [22, 74];
const GUARDS = { 'guard-1': ['soldier', -92, 1], 'guard-2': ['soldier3', 96, -1] };

export const cast = {
  home: { behind: true, over: 0, lit: 'gap' }, warm: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.5 }, lamp: { is: 'resurrection/lamp', over: 4, lit: true }, ...Object.fromEntries(NAMES.map((name) => { const [look] = FRIENDS[name]; return [name, { is: { prays: `${look}.kneel`, stands: `${look}.stand`, doubts: `${look}.point`, cheers: `${look}.raise` }, over: 5, shadow: 24 }]; })), rhoda: { is: { prays: 'rode.kneel', walks: 'rode.walk', glad: 'rode.raise', runs: 'rode.run', tells: 'rode.talk', stands: 'rode.stand' }, over: 7, sharp: 1.2, shadow: 24 },
  cell: { is: 'joseph-pharaoh-dreams/pit', behind: true, over: 0, lit: 'beam' }, peter: { is: { sleeps: 'peter.sleep:linen,bare', wakes: 'peter.sit:linen,bare', stands: 'peter.stand:linen,bare', dressed: 'peter.stand', walks: 'peter.walk', feels: 'peter.fold', knows: 'peter.heart', knocks: 'peter.reach', hushes: 'peter.one', tells: 'peter.talk' }, over: 6, sharp: 1.3, shadow: 28 }, ...Object.fromEntries(Object.entries(GUARDS).map(([name, [look]]) => [name, { is: { sleeps: `${look}.sitsad` }, over: 5 }])), 'links-1': { over: 8, sharp: 1.3 }, 'links-2': { like: 'links-1', over: 8, sharp: 1.3 },
  angel: { is: { stands: 'herrens-engel.stand', taps: 'herrens-engel.give', points: 'herrens-engel.point', walks: 'herrens-engel.walk' }, over: 5, lit: true, sharp: 1.2 }, glow: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, irongate: { behind: true, over: 0 }, 'watch-1': { is: 'soldier2.guard+spear', limbs: false, over: 4, shadow: 28 }, 'watch-2': { like: 'watch-1', over: 4, shadow: 28 }, street: { is: 'resurrection/street', behind: true, over: 0, sharp: 0.62, lit: 'w0 w1 w2l w2r w3l w3r open' }, 'knock-1': { over: 12, lit: true, sharp: 1.2 }, 'knock-2': { like: 'knock-1', over: 12, lit: true, sharp: 1.2 },
};

export const first = {
  home: { dx: 0, z: 0.5 }, warm: { dx: -110, y: -50, z: 0.47, size: 0.62, show: 0.9 }, 'home/gap': { show: 0 }, lamp: { dx: -128, y: -6, z: 0.3, size: 0.9 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: FRIENDS[name][1], z: FRIENDS[name][2], face: FRIENDS[name][1] < -128 ? 1 : -1, pose: 'prays' }])), rhoda: { dx: -84, z: 0.3, face: -1, pose: 'prays' },
  cell: { z: 0.7 }, 'cell/beam': { show: 0 }, peter: { dx: 0, y: 6, z: 0.32, pose: 'sleeps' }, ...Object.fromEntries(Object.entries(GUARDS).map(([name, [, dx, face]]) => [name, { dx, z: 0.4, face }])), 'links-1': { dx: -88, y: -34, z: 0.3 }, 'links-2': { dx: 20, y: -30, z: 0.3 }, angel: { dx: 56, y: -40, z: 0.46, face: -1, show: 0 }, glow: { dx: 40, y: -80, z: 0.56, size: 0.4, show: 0 },
  irongate: { z: 0.8 }, 'watch-1': { dx: -108, z: 0.62 }, 'watch-2': { dx: 108, z: 0.62, face: -1 }, street: { dx: 40, z: 0.8 }, ...Object.fromEntries(['w0', 'w1', 'w2l', 'w2r', 'w3l', 'w3r'].map((name) => [`street/${name}`, { show: 0 }])), 'knock-1': { dx: 40, y: -76, z: 0.4, face: 1, show: 0 }, 'knock-2': { dx: 44, y: -92, z: 0.4, face: 1, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};

/** He knocks, and it is heard in there. */
const knocks = (at) => [0, 0.45].flatMap((later, i) => [[`knock-${i + 1}`, at + later, 0, { up: 1, show: 1, size: 0.8 }], [`knock-${i + 1}`, at + later + 0.02, 0.7, { show: 0, size: 1.3 }], ...thump(at + later, 1)]);

export const beats = [
  // The church prayed fervently to God for him. That night Peter was asleep between two soldiers, bound with two chains.
  { verse: '44.12.5-6', lasts: 11.6, cues: [
    ['home', 0, 0.4, { up: 1 }], [`warm lamp rhoda ${NAMES.join(' ')}`, 0.1, 0.4, { up: 1 }, 'smooth', 0.05], [`home warm lamp rhoda ${NAMES.join(' ')}`, 5, 0.4, { up: 0 }], ['cell', 5, 0.4, { up: 1 }], ['world', 5, 1, { night: 0.16 }], ['guard-1 guard-2', 5.2, 0.4, { up: 1 }], ['peter', 5.3, 0.4, { up: 1 }], ['links-1 links-2', 5.6, 0.3, { up: 1 }],
  ] },
  // An angel of the Lord stood there, and a light shone in the cell. He tapped Peter on the side: «Get up, quickly!» And the chains fell from his hands.
  { verse: '44.12.7-8', lasts: 14.6, cues: [
    ['angel glow', 0.4, 0, { up: 1 }], ['glow', 0.4, 1.8, { show: 1, size: 1.2 }], ['cell/beam', 0.4, 1.4, { show: 0.8 }], ['angel', 0.8, 1.2, { show: 1, y: 0 }], ['world', 0.4, 1.4, { night: 0 }], ['angel', 3, 0, { pose: 'taps' }], ['angel', 3, 0.3, { dx: 46 }], ['peter', 3.4, 0.14, { y: -2 }, 'out'], ['peter', 3.54, 0.18, { y: 6 }, 'fall'], ['peter', 4.2, 0, { pose: 'wakes', face: 1, y: 0 }], ['links-1', 5.6, 0.4, { y: 6, turn: 12 }, 'fall'], ['links-2', 5.7, 0.4, { y: 8, turn: -10 }, 'fall'], ...thump(6, 3), ['angel', 6.8, 0, { pose: 'points' }], ['peter', 7.6, 0, { pose: 'stands' }], ['peter', 9.2, 0, { pose: 'dressed' }], ['angel', 9.8, 0, { pose: 'walks', face: 1 }], ['angel glow', 10.4, 3.2, { dx: 330 }, 'even'], ['peter', 11, 0, { pose: 'walks' }], ['peter', 11.2, 3, { dx: 330 }, 'even'], ['cell/beam', 11, 2, { show: 0 }], ['world', 11, 2, { night: 0.2 }],
  ] },
  // They passed the first guard and the second, and came to the iron gate. It opened to them by itself. And at once the angel left him.
  { verse: '44.12.9-10', lasts: 15.6, cues: [
    ['cell guard-1 guard-2 links-1 links-2', 0, 0.3, { up: 0 }], ['irongate watch-1 watch-2', 0, 0.4, { up: 1 }], ['world', 0, 0.6, { night: 0.1 }], ['angel', 0, 0, { dx: -250, z: 0.4, pose: 'walks' }], ['glow', 0, 0, { dx: -250, z: 0.44, size: 0.8, show: 0.8 }], ['peter', 0, 0, { dx: -320, z: 0.36, pose: 'walks' }], ['angel glow', 0.3, 3, { dx: 0 }, 'even'], ['peter', 0.3, 3.2, { dx: -60 }, 'even'], ['irongate/left irongate/right', 3.4, 1.4, { wide: 0.1 }], ['angel', 4.6, 1.6, { z: 0.79 }, 'even'], ['glow', 4.6, 1.6, { z: 0.82 }, 'even'], ['peter', 5, 1.8, { dx: 0, z: 0.78 }, 'even'],
    ['irongate watch-1 watch-2', 7.2, 0.3, { up: 0 }], ['street', 7.2, 0.4, { up: 1 }], ['angel', 7.2, 0, { dx: 46, z: 0.42 }], ['glow', 7.2, 0, { dx: 46, z: 0.46 }], ['peter', 7.2, 0, { dx: -40, z: 0.36 }], ['angel glow', 7.4, 1.8, { dx: 96 }, 'even'], ['peter', 7.4, 1.8, { dx: 10 }, 'even'], ['angel glow', 9.2, 0.8, { show: 0 }], ['peter', 9.4, 0, { pose: 'dressed' }], ['peter', 10.6, 0, { face: -1 }], ['peter', 11.6, 0, { face: 1 }], ['peter', 12.4, 0, { pose: 'feels' }], ['peter', 14, 0, { pose: 'knows' }],
  ] },
  // He knocked at the door, and a servant girl called Rhoda came to answer. When she knew Peter's voice, she was so glad that she did not open, but ran in and told them. «You are out of your mind!»
  { verse: '44.12.13-15', lasts: 17.2, cues: [
    ['street angel glow', 0, 0.3, { up: 0 }], ['home', 0, 0.4, { up: 1 }], [`warm lamp rhoda ${NAMES.join(' ')}`, 0.1, 0.4, { up: 1 }], ['peter', 0, 0, { dx: 260, z: 0.4, face: -1, pose: 'walks' }], ['peter', 0.3, 1.8, { dx: STEP }, 'even'], ['peter', 2.2, 0, { pose: 'knocks' }], ...knocks(2.4), ['rhoda', 3.4, 0, { pose: 'walks', face: 1 }], ['rhoda', 3.4, 1.4, { dx: -8, z: 0.42 }, 'even'], ['peter', 4, 0, { pose: 'tells' }], ['rhoda', 5, 0, { pose: 'glad', jumps: 6 }], ['rhoda', 6.4, 0, { pose: 'runs', face: -1, jumps: 0 }], ['rhoda', 6.4, 0.9, { dx: -84, z: 0.3 }, 'even'], ['rhoda', 7.4, 0, { pose: 'tells', jumps: 5 }], ['peter', 7.6, 0, { pose: 'knocks' }], ...knocks(7.8), [NAMES.join(' '), 8.4, 0, { pose: 'stands' }, 'smooth', 0.12], ['mark friend-1', 9.8, 0, { pose: 'doubts' }, 'smooth', 0.5], ...knocks(10.6), ['mary friend-2', 11.6, 0, { pose: 'doubts' }, 'smooth', 0.4], ['rhoda', 12, 0, { face: 1 }], ['rhoda', 13, 0, { face: -1 }], ...knocks(13.4), [NAMES.join(' '), 14.6, 0, { pose: 'stands', face: 1 }, 'smooth', 0.1], ...knocks(15.6),
  ] },
  // Peter went on knocking. When they opened, they saw him and were amazed. He motioned to them with his hand to be silent.
  { verse: '44.12.16-17', lasts: 13, cues: [
    ['rhoda', 0.2, 0, { pose: 'runs', face: 1, jumps: 0 }], ['rhoda', 0.2, 0.8, { dx: -18, z: 0.42 }, 'even'], ...NAMES.map((name, i) => [name, 0.5, 1.2, { dx: FRIENDS[name][1] * 0.56 - 24, z: 0.34 + i * 0.05 }]), ['rhoda', 1.4, 0, { pose: 'tells' }], ['home/door', 2, 0.4, { wide: 0.2 }], ['home/gap', 2, 0.4, { show: 1 }], ['peter', 2.2, 0, { pose: 'dressed' }], [NAMES.join(' '), 2.8, 0, { pose: 'cheers', jumps: 4 }, 'smooth', 0.08], ['rhoda', 2.8, 0, { pose: 'glad', jumps: 6 }], ['peter', 5, 0, { pose: 'hushes' }], [`${NAMES.join(' ')} rhoda`, 5.8, 0, { pose: 'stands', jumps: 0 }, 'smooth', 0.06], ['peter', 7.4, 0, { pose: 'walks' }], ['peter', 7.4, 1, { dx: DOOR + 4, z: 0.44 }, 'even'], ['peter', 8.6, 0, { pose: 'tells' }], ['glow', 9, 0, { up: 1, dx: 0, y: -120, z: 0.48, size: 0.4, show: 0 }], ['glow', 9, 1.8, { show: 0.8, size: 1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === PRAYED || beat === SHUT || beat === OPEN) of('lamp/flame').turn += 4 * swing(time, 6);
  if (beat === PRAYED || beat === WOKEN) for (const [i, name] of ['guard-1', 'guard-2'].entries()) of(name).turn += 1.2 * swing(time, 1.1, i * 2);
  if (beat === PRAYED) of('peter').size *= 1 + 0.012 * swing(time, 1.4);
  if (beat === WOKEN || beat === OUT) of('glow').size *= 1 + 0.04 * swing(time, 2);
}
