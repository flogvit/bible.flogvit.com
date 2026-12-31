// The shepherds, Luke 2, as they are told at their stop on the walk (docs/claude/vandring.md).
// What goes through it is one light in the night: a fire, then the whole sky, then a stable. And when they have run through the town, there is one in every window.

const [ANGEL, HOST, RUN, TELL] = [1, 2, 3, 4];
const MEN = ['old', 'man', 'boy'];
const ALL = MEN.join(' ');
/** The flock: where each lies, how far off, how large, and which way it looks. */
const FLOCK = { 'sheep-1': [-128, 0.3, 1, 1], 'sheep-2': [-84, 0.4, 0.92, 1], 'sheep-3': [112, 0.36, 1, -1], 'sheep-4': [70, 0.44, 0.9, -1], 'sheep-5': [140, 0.2, 1.05, -1] };
const SHEEP = Object.keys(FLOCK);
const HOSTS = ['host-1', 'host-2', 'host-3', 'host-4'];
const WINDOWS = ['street/w0', 'street/w1', 'homes/t1', 'street/w2l street/w2r', 'homes/t2l homes/t2r', 'street/w3l street/w3r', 'homes/t3l homes/t3r', 'hills/h1', 'hills/h2'];
const man = (look, crook) => ({ is: { sits: `${look}.sit${crook}`, stands: `${look}.stand`, falls: `${look}.bow`, kneels: `${look}.kneel`, points: `${look}.point`, runs: `${look}.run`, tells: `${look}.talk`, sings: `${look}.raise`, dances: `${look}.dance` }, over: 7, shadow: 30 });

export const cast = {
  fold: { behind: true, over: 0 }, fire: { is: 'campfire', over: 6, lit: true, sharp: 1 }, 'sheep-1': { is: 'jesus-birth/sheep-1', over: 4 }, ...Object.fromEntries(SHEEP.slice(1).map((name) => [name, { like: 'sheep-1', limbs: true, over: 4 }])), lamb: { is: 'lambstand', over: 9 },
  old: man('shepherd', '+staff'), man: man('shepherd2', ''), boy: { is: { counts: 'child3.child', stands: 'child3.child', falls: 'child3.child', kneels: 'child3.child', runs: 'child3.childrun', sings: 'child3.childup', points: 'child3.childhold' }, over: 8, shadow: 22 },
  town: { behind: true, lit: 'open' }, glory: { behind: true, over: 0, lit: true, sharp: 0.45 }, angel: { is: { stands: 'angel.stand', calms: 'angel.talk', points: 'angel.point', lifts: 'angel.raise' }, over: 3, lit: true, sharp: 1 }, told: { over: 14, sharp: 1.2 },
  'host-1': { behind: true, lit: true, sharp: 0.55 }, ...Object.fromEntries(HOSTS.slice(1).map((name) => [name, { like: 'host-1', limbs: true, behind: true, lit: true, sharp: 0.55 }])),
  stable: { is: 'jesus-birth/stable', behind: true, lit: 'halo lamp' }, ox: { is: 'jesus-birth/ox', behind: true }, ass: { is: 'jesus-birth/ass', behind: true }, mary: { is: 'maria-jesu-mor.kneel', limbs: false, over: 5, lit: true }, josef: { is: 'josef-marias-mann.stand', limbs: false, over: 3, lit: true }, manger: { is: 'jesus-birth/manger', over: 6 }, child: { is: 'jesus-birth/child', over: 7, lit: true, sharp: 1.6 }, glow: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 },
  street: { is: 'resurrection/street', behind: true, over: 1, sharp: 0.62, lit: 'w0 w1 w2l w2r w3l w3r open' }, homes: { is: 'resurrection/town', behind: true, sharp: 0.42, lit: 't1 t2l t2r t3l t3r' }, hills: { is: 'resurrection/hills', behind: true, sharp: 0.3, lit: 'h1 h2' },
  'ear-1': { is: { stands: 'woman4.stand', glad: 'woman4.raise' }, over: 5, shadow: 28 }, 'ear-2': { is: { stands: 'old2.stand', glad: 'old2.raise' }, over: 5, shadow: 28 },
};

export const first = {
  fold: { z: 0.6 }, fire: { dx: 16, z: 0.18, size: 0.74 }, ...Object.fromEntries(SHEEP.map((name) => { const [dx, z, size, face] = FLOCK[name]; return [name, { dx, z, size, face }]; })), lamb: { dx: -22, z: 0.1, size: 0.7, show: 0 }, old: { dx: -80, z: 0.26, pose: 'sits' }, man: { dx: 82, z: 0.28, face: -1, pose: 'sits' }, boy: { dx: -30, z: 0.14, pose: 'counts' },
  town: { dx: 40, z: 2.2 }, 'town/open': { show: 0 }, glory: { dx: 0, y: -300, z: 0.7, size: 0.05, show: 0 }, angel: { dx: 0, y: -210, z: 0.6, size: 1.5, show: 0 }, told: { dx: 74, y: -424, z: 0.5, size: 0.1, show: 0 },
  'host-1': { y: -250, z: 1.5, size: 1, show: 0 }, 'host-2': { dx: 90, y: -330, z: 1.1, size: 1, show: 0 }, 'host-3': { dx: -40, y: -400, z: 0.8, size: 1.06, show: 0 }, 'host-4': { dx: 130, y: -480, z: 0.6, size: 1.16, show: 0 },
  stable: { z: 0.6 }, 'stable/halo': { show: 0.8 }, ox: { dx: 116, z: 0.4, face: -1 }, ass: { dx: -116, z: 0.42 }, mary: { dx: 58, z: 0.26, face: -1 }, josef: { dx: 112, z: 0.3, face: -1 }, manger: { dx: 14, z: 0.2 }, child: { dx: 14, y: -52, z: 0.2 }, glow: { dx: 14, y: -56, z: 0.3, size: 0.9 },
  street: { dx: 60, z: 0.62 }, 'street/open': { show: 0 }, homes: { z: 1.3 }, hills: { z: 2.4 }, ...Object.fromEntries(WINDOWS.join(' ').split(' ').map((name) => [name, { show: 0 }])), 'ear-1': { dx: 122, z: 0.42, face: -1 }, 'ear-2': { dx: -128, z: 0.42 }, world: { far: 0 }, sky: { is: 'starry' },
};

export const beats = [
  // There were shepherds who stayed out in the fields and watched over their flock at night.
  { verse: '42.2.8', lasts: 8.6, cues: [
    ['fold town', 0, 0.5, { up: 1 }], ['fire', 0.2, 0.4, { up: 1 }], [SHEEP.join(' '), 0.2, 0.4, { up: 1 }, 'pop', 0.08], ['old man', 0.5, 0.4, { up: 1 }], ['boy', 0.7, 0.3, { up: 1 }, 'pop'], ['world', 0, 0.6, { night: 0.12 }], ['boy', 1.8, 0, { pose: 'points' }],
    ...SHEEP.flatMap((name, i) => [['boy', 2 + i * 0.8, 0, { face: FLOCK[name][0] < 0 ? -1 : 1 }], [name, 2.1 + i * 0.8, 0.14, { y: -9 }, 'out'], [name, 2.24 + i * 0.8, 0.18, { y: 0 }, 'fall']]), ['boy', 6.4, 0, { pose: 'counts', face: 1 }],
  ] },
  // «Do not be afraid! For I bring you a great joy that will be for all the people: today a Saviour has been born to you in the town of David.»
  { verse: '42.2.10-11', lasts: 13, cues: [
    ['glory', 0.3, 0, { up: 1 }], ['glory', 0.3, 1.2, { size: 1, show: 1 }], ['world', 0.3, 1.2, { night: -0.1 }], ['angel', 0.7, 0, { up: 1 }], ['angel', 0.7, 0.8, { show: 1 }], ['old man', 1.1, 0, { pose: 'falls' }, 'smooth', 0.14], ['boy', 1.2, 0.3, { size: 0.62, dx: -58, z: 0.2 }], [SHEEP.map((name) => `${name}/head`).join(' '), 1, 0.4, { turn: -14 }, 'smooth', 0.08],
    ['angel', 3.4, 0, { pose: 'calms' }], ['boy', 4.4, 0.4, { size: 1, dx: -30 }], ['old man', 4.8, 0, { pose: 'kneels' }, 'smooth', 0.3], ['angel', 6, 0, { pose: 'lifts' }], ['told', 6.2, 0, { up: 1, show: 1 }], ['told', 6.2, 0.5, { size: 1.24 }, 'pop'], ['told/crib', 7.2, 0.3, { turn: 6 }], ['told/crib', 7.5, 0.3, { turn: -6 }], ['told/crib', 7.8, 0.3, { turn: 0 }], ['angel', 9.2, 0, { pose: 'points' }], ['told', 9.4, 0.5, { show: 0, size: 0.4, dx: 80, y: -180 }], ['town/open', 9.9, 0.5, { show: 1 }], ['old', 10.6, 0, { pose: 'points' }], ['boy', 10.8, 0, { pose: 'points', face: 1 }],
  ] },
  // Suddenly there was a great army of the heavens with the angel: «Glory to God in the highest, and peace on earth!»
  { verse: '42.2.13-14', lasts: 11.4, cues: [
    ['told', 0, 0, { up: 0 }], ['old man', 0.3, 0, { pose: 'stands' }], ['boy', 0.3, 0, { pose: 'stands' }], ['angel', 0.6, 0, { pose: 'lifts' }], [HOSTS.join(' '), 0.6, 0, { up: 1 }], [HOSTS.join(' '), 0.8, 0.8, { show: 1 }, 'smooth', 0.34], ['world', 0.8, 1.6, { night: -0.24 }], ['sky', 0.8, 1.6, 'firstlight'], ['old man boy', 3.2, 0, { pose: 'sings' }, 'smooth', 0.24],
    [HOSTS.join(' '), 7, 2.6, { y: -1100 }, 'smooth', 0.12], [HOSTS.join(' '), 8.4, 0.9, { show: 0 }, 'smooth', 0.12], ['angel glory', 7.2, 1.8, { y: -760, show: 0 }], ['sky', 7.8, 1.6, 'starry'], ['world', 7.8, 1.6, { night: 0.12 }], [`${HOSTS.join(' ')} angel glory`, 10.2, 0, { up: 0 }], ['old man boy', 10, 0, { pose: 'stands' }],
  ] },
  // They hurried off and found Mary and Joseph, and the little child who lay in the manger.
  { verse: '42.2.16', lasts: 14.6, cues: [
    ['man', 0.3, 0, { pose: 'points', face: 1 }], ['lamb', 0.8, 0, { up: 1, show: 1 }], [ALL, 1, 0, { pose: 'runs', face: 1 }], ['man', 1, 0.9, { dx: 66, z: 0.2 }], ['old', 1, 0.9, { dx: -46, z: 0.2 }], ['boy', 1, 0.9, { dx: 6, z: 0.12 }], ['lamb', 1, 0.9, { dx: -84, z: 0.1 }], ['lamb', 1, 0, { jumps: 16 }], [ALL, 1, 0, { jumps: 9 }], ['fold fire', 1, 1.6, { dx: -620 }, 'even'], ...SHEEP.map((name) => [name, 1, 1.6, { dx: FLOCK[name][0] - 620 }, 'even']), ['town', 1, 3.2, { z: 0.8, dx: 0 }], ['fold fire', 2.7, 0, { up: 0 }], [SHEEP.join(' '), 2.7, 0, { up: 0 }],
    ['town', 4.2, 0.4, { show: 0 }], ['town', 4.6, 0, { up: 0 }], [ALL, 4.2, 0.4, { dx: 260 }, 'even'], ['lamb', 4.2, 0.5, { dx: 220 }, 'even'], [`${ALL} lamb`, 4.8, 0, { show: 0, jumps: 0 }], ['stable ox ass', 4.8, 0.5, { up: 1 }], ['manger child glow', 5, 0.4, { up: 1 }], ['mary josef', 5.1, 0.4, { up: 1 }],
    [`${ALL} lamb`, 6, 0, { dx: -260, z: 0.18, show: 1 }], ['boy', 6, 1, { dx: -30, z: 0.12 }, 'even'], ['man', 6.2, 1.2, { dx: -62, z: 0.3 }, 'even'], ['old', 6.4, 1.6, { dx: -104, z: 0.2 }, 'even'], ['boy', 7, 0, { pose: 'stands' }], ['man', 7.4, 0, { pose: 'stands' }], ['old', 8, 0, { pose: 'stands' }], ['man', 8.6, 0, { pose: 'kneels' }], ['old', 9.2, 0, { pose: 'kneels' }], ['boy', 8, 0.2, { y: -12 }], ['boy', 8.4, 0.2, { y: 0 }], ['lamb', 8.8, 0, { jumps: 9 }], ['lamb', 8.8, 1.5, { dx: -14, z: 0.1 }, 'even'], ['lamb', 10.3, 0, { jumps: 0 }], ['world', 0, 0, { at: 'manger', up: 90 }], ['world', 8.6, 3, { zoom: 1.3 }],
  ] },
  // When they had seen him, they told what had been said to them about this child.
  { verse: '42.2.17', lasts: 14, cues: [
    ['stable ox ass mary josef manger child glow lamb', 0, 0.4, { up: 0 }], ['world', 0, 0.6, { zoom: 1 }], [ALL, 0, 0.3, { show: 0 }], ['street homes hills', 0.3, 0.5, { up: 1 }], [ALL, 0.8, 0, { dx: -260, z: 0.2, face: 1, pose: 'runs', show: 1 }], ['man', 0.8, 1.7, { dx: 28, z: 0.34 }, 'even'], ['old', 1.1, 2, { dx: -60, z: 0.24 }, 'even'], ['boy', 0.9, 1.5, { dx: 64, z: 0.14 }, 'even'], ['man', 2.5, 0, { pose: 'tells' }], ['old', 3.1, 0, { pose: 'tells', face: -1 }], ['boy', 2.4, 0, { pose: 'sings', jumps: 7 }],
    ['ear-1', 2.6, 0.4, { up: 1 }], ['ear-2', 3, 0.4, { up: 1 }], ['street/open', 2.4, 0.4, { show: 1 }], ...WINDOWS.map((names, i) => [names, 2.8 + i * 0.62, 0.3, { show: 1 }, 'pop', 0.06]), ['ear-1 ear-2', 5.4, 0, { pose: 'glad' }, 'smooth', 0.4], ['world', 4, 4, { night: -0.05 }], ['old man', 7.4, 0, { pose: 'dances', jumps: 5 }, 'smooth', 0.1], ['boy', 7.4, 0, { jumps: 8 }], ['old', 7.4, 0, { face: 1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('fire').size *= 1 + 0.05 * swing(time, 7); of('fire').turn += 1.4 * swing(time, 5);
  if (beat < RUN) for (const [i, name] of SHEEP.entries()) of(`${name}/head`).turn += 2.4 * swing(time, 1.2, i);
  if (beat === ANGEL || beat === HOST) { of('angel').y += 5 * swing(time, 1.3); of('glory/rays').turn += time * 5; }
  if (beat === HOST) for (const [i, name] of HOSTS.entries()) { of(`${name}/odd`).y += 8 * swing(time, 2, i); of(`${name}/even`).y += 8 * swing(time, 2, i + 2.4); }
  if (beat === RUN) of('glow').size *= 1 + 0.05 * swing(time, 1.8);
  if (beat === RUN && since > 10.4) of('lamb').turn += 3 * swing(time, 3);
  if (beat === TELL && since > 7.4) for (const [i, name] of MEN.entries()) of(name).turn += 5 * swing(time, 5, i);
}
