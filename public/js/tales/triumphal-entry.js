// He rides into the city, Matthew 21, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a shout. The cloaks lie on the road, the tables go over, and the children are still shouting when somebody asks them to stop.

const [UNTIED, RIDES, TABLES, CHILDREN] = [0, 1, 2, 3];
/** Those along the road: who, from the left, how far off, and what they hold. */
const CROWD = { 'crowd-1': ['man4', -150, 0.5, 'palm'], 'crowd-2': ['woman3', -104, 0.56, ''], 'crowd-3': ['farmer', 96, 0.54, 'palm'], 'crowd-4': ['old2', 140, 0.48, ''], 'crowd-5': ['woman5', -56, 0.6, 'palm'], 'crowd-6': ['man6', 190, 0.56, 'palm'], 'crowd-7': ['woman2', -200, 0.54, ''], 'crowd-8': ['shepherd2', 40, 0.62, ''] };
const KIDS = { 'kid-1': ['child', 86, 0.18], 'kid-2': ['girl', 124, 0.26], 'kid-3': ['child3', 46, 0.12] };
const [NAMES, SMALL] = [Object.keys(CROWD), Object.keys(KIDS)];
const CARPET = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `carpet/c${n}`);
const SELLERS = { 'sell-1': ['merchant', -104, 0.4], 'sell-2': ['merchant2', 104, 0.42] };
const DOVES = ['dove-1', 'dove-2', 'dove-3', 'dove-4', 'dove-5'];

export const cast = {
  wall: { is: 'samaritan-woman/gate', behind: true, over: 0 }, donkey: { is: 'a-donkey', over: 4, shadow: 36 }, colt: { is: 'a-colt', over: 5, shadow: 24 }, post: { is: 'x-pole', over: 2 }, john: { is: { bends: 'johannes-apostel.tend', leads: 'johannes-apostel.give', stands: 'johannes-apostel.stand', lays: 'johannes-apostel.reach+coat', walks: 'johannes-apostel.walk' }, over: 6, shadow: 26 }, philip: { is: { asks: 'filip.talk', lays: 'filip.reach+coat', stands: 'filip.stand', walks: 'filip.walk' }, over: 6, shadow: 26 }, owner: { is: { asks: 'old3.point', stands: 'old3.stand' }, over: 3, shadow: 26 },
  temple: { is: 'herod-king/temple', behind: true, over: 0 }, city: { is: 'resurrection/town', behind: true, over: 0, sharp: 0.6 }, carpet: { over: 1, sharp: 1.1 }, rides: { is: 'jesus.ride^donkey', limbs: false, over: 6, lit: true, sharp: 1.3, shadow: 40 }, ...Object.fromEntries(NAMES.map((name) => { const [look, , , held] = CROWD[name]; return [name, { is: { waves: `${look}.raise${held ? '+palm' : ''}`, spreads: `${look}.reach+coat`, asks: `${look}.point` }, over: 3, shadow: 26 }]; })), ...Object.fromEntries(SMALL.map((name) => { const [look] = KIDS[name]; return [name, { is: { runs: `${look}.childrun`, shouts: `${look}.childup+palm`, stands: `${look}.child` }, over: 9, shadow: 20 }]; })),
  porch: { is: 'herod-king/porch', behind: true, over: 0 }, 'stall-1': { over: 5, shadow: 40 }, 'stall-2': { like: 'stall-1', limbs: true, over: 5, shadow: 40 }, 'spill-1': { over: 8, sharp: 1.2 }, 'spill-2': { like: 'spill-1', limbs: true, over: 8, sharp: 1.2 }, 'cage-1': { over: 6, shadow: 24 }, 'cage-2': { like: 'cage-1', limbs: true, over: 6, shadow: 24 }, 'dove-1': { is: 'jesus-baptism/dove', over: 13, lit: true }, ...Object.fromEntries(DOVES.slice(1).map((name) => [name, { like: 'dove-1', limbs: true, over: 13, lit: true }])),
  ...Object.fromEntries(Object.entries(SELLERS).map(([name, [look]]) => [name, { is: { counts: `${look}.give`, starts: `${look}.raise`, runs: `${look}.run` }, over: 4, shadow: 28 }])), jesus: { is: { walks: 'jesus.walk', pushes: 'jesus.reach', stands: 'jesus.stand', heals: 'jesus.bless', sits: 'jesus.sit', answers: 'jesus.talk' }, over: 7, lit: true, sharp: 1.3 }, blind: { is: { walks: 'beggar.staff+staff', sees: 'beggar.raise', stands: 'beggar.stand' }, over: 6, shadow: 26 }, lame: { is: { crawls: 'beggar2.sitsad', stands: 'beggar2.raise', dances: 'beggar2.dance' }, over: 6, shadow: 26 }, 'priest-1': { is: { stands: 'priest2.stand', points: 'priest2.point' }, over: 4, shadow: 28 }, 'priest-2': { is: { stands: 'scribe.stand', points: 'scribe.one' }, over: 4, shadow: 28 },
};

export const first = {
  wall: { dx: 40, z: 0.8 }, donkey: { dx: 40, z: 0.34, face: -1 }, colt: { dx: 94, z: 0.26, face: -1 }, post: { dx: 74, z: 0.4, size: 0.6 }, john: { dx: -250, z: 0.3, pose: 'walks' }, philip: { dx: -290, z: 0.24, pose: 'walks' }, owner: { dx: 140, z: 0.5, face: -1, pose: 'stands' }, temple: { dx: 60, y: 40, z: 2.6, size: 1.2 }, 'temple/glow': { show: 0 }, city: { dx: -50, y: 60, z: 1.9 },
  carpet: { dx: 0, z: 0.2, size: 1.05 }, ...Object.fromEntries(CARPET.map((name) => [name, { show: 0 }])), rides: { dx: -230, z: 0.28 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: CROWD[name][1], z: CROWD[name][2], face: CROWD[name][1] > 0 ? -1 : 1 }])), ...Object.fromEntries(SMALL.map((name) => [name, { dx: KIDS[name][1] - 300, z: KIDS[name][2] }])),
  porch: { z: 0.9, size: 1.4 }, 'stall-1': { dx: -82, z: 0.3 }, 'stall-2': { dx: 84, z: 0.32 }, 'spill-1': { dx: -82, y: -56, z: 0.24, show: 0 }, 'spill-2': { dx: 84, y: -56, z: 0.24, show: 0 }, 'cage-1': { dx: -26, z: 0.46, size: 0.9 }, 'cage-2': { dx: 36, z: 0.48, size: 0.9 }, ...Object.fromEntries(DOVES.map((name, i) => [name, { dx: i % 2 ? 36 : -26, y: -20, z: 0.4, size: 0.5, show: 0 }])), ...Object.fromEntries(Object.entries(SELLERS).map(([name, [, dx, z]]) => [name, { dx, z, face: dx > 0 ? -1 : 1, pose: 'counts' }])),
  jesus: { dx: 0, z: 0.7, size: 0.9, pose: 'walks', show: 0 }, blind: { dx: -260, z: 0.26, pose: 'walks' }, lame: { dx: 200, z: 0.18, face: -1, pose: 'crawls' }, 'priest-1': { dx: 220, z: 0.5, face: -1 }, 'priest-2': { dx: 260, z: 0.44, face: -1 }, world: { far: 0 }, sky: { is: 'day' },
};

/** A table goes over, and the money goes everywhere. */
const over = (stall, spill, at, side) => [
  [stall, at, 0.5, { turn: side * 96, y: -18, dx: side * 92 }, 'fall'], [`${stall}/stacks`, at, 0.1, { show: 0 }], [spill, at, 0, { up: 1, show: 1 }], [spill, at + 0.05, 0.5, { y: 4 }, 'fall'], ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`${spill}/m${n}`, at + 0.1, 1.4, { x: (n % 2 ? 1 : -1) * (12 + n * 9), y: (n % 3) * 9 }, 'out']), ['world', at + 0.4, 0, { shake: 5 }], ['world', at + 0.41, 0.6, { shake: 0 }, 'ring'],
];

export const beats = [
  // They brought the donkey and the foal, laid their cloaks on them, and he sat on top.
  { verse: '40.21.6-7 41.11.4-7 42.19.33-35', lasts: 11.4, cues: [
    ['wall post', 0, 0.4, { up: 1 }], ['donkey colt', 0.2, 0.4, { up: 1 }, 'pop', 0.1], ['john philip', 0.6, 0, { up: 1 }], ['john', 0.6, 1.8, { dx: -8 }, 'even'], ['philip', 0.6, 1.8, { dx: -62 }, 'even'], ['john', 2.4, 0, { pose: 'bends' }], ['philip', 2.4, 0, { pose: 'stands' }], ['owner', 2.8, 0.4, { up: 1 }], ['owner', 3.4, 0, { pose: 'asks' }], ['philip', 4.4, 0, { pose: 'asks' }], ['owner', 5.4, 0, { pose: 'stands' }], ['john', 5.4, 0, { pose: 'leads', face: -1 }], ['john', 5.6, 2, { dx: -96 }, 'even'], ['donkey', 5.8, 2, { dx: -34 }, 'even'], ['colt', 6, 2, { dx: 24 }, 'even'], ['donkey colt', 5.8, 0, { jumps: 8 }], ['donkey colt', 7.9, 0, { jumps: 0 }], ['philip', 5.4, 0.8, { dx: -96, z: 0.4 }], ['john', 8, 0, { pose: 'lays', face: 1 }], ['philip', 8.4, 0, { pose: 'lays', face: 1 }], ['philip', 8.4, 0.5, { dx: -74 }],
  ] },
  // The crowd spread their cloaks on the road, and shouted: «Hosanna to the Son of David!»
  { verse: '40.21.8-9 41.11.8-10 42.19.36-38', lasts: 16, cues: [
    ['wall post donkey john philip owner', 0, 0.4, { up: 0 }], ['city temple', 0, 0.5, { up: 1 }], ['carpet', 0, 0, { up: 1 }], ['rides', 0.2, 0, { up: 1 }], ['rides', 0.2, 2, { dx: -34 }, 'even'], ['rides', 0.2, 0, { jumps: 12 }], ['colt', 0.2, 0, { dx: -330, z: 0.2, face: 1, jumps: 16 }], ['colt', 0.2, 2.2, { dx: -96 }, 'even'], [NAMES.join(' '), 0.3, 0.4, { up: 1 }, 'pop', 0.08], ['crowd-2 crowd-4 crowd-7 crowd-8', 1, 0, { pose: 'spreads' }, 'smooth', 0.6], ...CARPET.flatMap((name, i) => [[name, 1.4 + i * 0.5, 0, { y: -60, turn: i % 2 ? 14 : -14 }], [name, 1.4 + i * 0.5, 0.45, { show: 1, y: 0, turn: 0 }, 'fall']]), ['crowd-2 crowd-4 crowd-7 crowd-8', 3.6, 0, { pose: 'waves' }, 'smooth', 0.5], [NAMES.join(' '), 2, 0, { jumps: 5 }, 'smooth', 0.1],
    [SMALL.join(' '), 3, 0, { up: 1, pose: 'runs' }], ...SMALL.map((name, i) => [name, 3 + i * 0.2, 2, { dx: KIDS[name][1] }, 'even']), [SMALL.join(' '), 5.2, 0, { pose: 'shouts', jumps: 7 }, 'smooth', 0.2], ['carpet', 5.6, 10, { dx: -70 }, 'even'], ['temple', 1, 14, { z: 1.5, y: 20 }], ['city', 1, 14, { z: 1.3, y: 20 }], ['air', 1, 1.6, { petals: 0.6 }],
  ] },
  // Jesus went into the temple and drove out all who bought and sold there. He turned over the tables, and the seats of those who sold doves.
  { verse: '40.21.12 41.11.15 42.19.45', lasts: 15.6, cues: [
    [`rides colt carpet city temple ${NAMES.join(' ')} ${SMALL.join(' ')}`, 0, 0.4, { up: 0 }], ['air', 0, 0.6, { petals: 0 }], ['porch', 0, 0.4, { up: 1 }], ['stall-1 stall-2 cage-1 cage-2', 0.2, 0.4, { up: 1 }, 'pop', 0.1], ['sell-1 sell-2', 0.4, 0.4, { up: 1 }], ['jesus', 1.6, 0, { up: 1 }], ['jesus', 1.6, 0.5, { show: 1 }], ['jesus', 1.6, 1.8, { dx: 4, z: 0.3, size: 1 }, 'even'], ['jesus', 3.4, 0, { pose: 'stands' }],
    ['jesus', 5, 0, { pose: 'pushes', face: -1 }], ['jesus', 5, 0.3, { dx: -30 }], ...over('stall-1', 'spill-1', 5.3, -1), ['sell-1', 5.4, 0, { pose: 'starts' }], ['jesus', 7, 0, { face: 1 }], ['jesus', 7, 0.3, { dx: 32 }], ...over('stall-2', 'spill-2', 7.3, 1), ['sell-2', 7.4, 0, { pose: 'starts' }], ['sell-1', 6.8, 0, { pose: 'runs', face: -1 }], ['sell-1', 6.8, 1.4, { dx: -330 }, 'even'], ['sell-2', 8.8, 0, { pose: 'runs', face: 1 }], ['sell-2', 8.8, 1.4, { dx: 330 }, 'even'],
    ['jesus', 8.8, 0.4, { dx: 4, z: 0.36 }], ['jesus', 8.8, 0, { pose: 'stands' }], ['cage-1', 9.4, 0.4, { turn: -84, y: -14 }, 'fall'], ['cage-2', 9.7, 0.4, { turn: 84, y: -14 }, 'fall'], ['cage-1/birds cage-2/birds', 9.6, 0.1, { show: 0 }], ...DOVES.flatMap((name, i) => [[name, 9.6 + i * 0.24, 0, { up: 1, show: 1 }], [name, 9.6 + i * 0.24, 2.8, { dx: [-130, 120, -50, 70, 10][i], y: -470 - i * 34, size: 0.9 }, 'out'], [name, 12 + i * 0.24, 0.6, { show: 0 }]]), ['sell-1 sell-2', 10.4, 0, { up: 0 }], ['air', 10, 1, { doves: 0.6 }],
  ] },
  // The blind and the lame came to him, and he healed them. And the children shouted in the temple.
  { verse: '40.21.14-16', lasts: 15.4, cues: [
    ['air', 0, 1.4, { doves: 0 }], [DOVES.join(' '), 0.6, 0, { up: 0 }], ['stall-1 stall-2 cage-1 cage-2', 0, 0.8, { z: 0.56 }], ['stall-1', 0, 0.8, { dx: -128 }], ['stall-2', 0, 0.8, { dx: 132 }], ['blind lame', 0.4, 0, { up: 1 }], ['blind', 0.4, 2.2, { dx: -62 }, 'even'], ['lame', 0.4, 2.4, { dx: 70 }, 'even'], ['blind', 2.6, 0, { pose: 'stands' }], ['jesus', 3, 0, { pose: 'heals', face: -1 }], ['jesus', 2.6, 0.6, { dx: -6, z: 0.28 }], ['blind', 4, 0, { pose: 'sees' }], ['blind', 4, 0, { jumps: 5 }], ['jesus', 5, 0, { face: 1 }], ['lame', 6, 0, { pose: 'stands' }], ['lame', 6, 0.2, { y: -20 }, 'out'], ['lame', 6.2, 0.24, { y: 0 }, 'fall'], ['lame', 7, 0, { pose: 'dances', jumps: 6 }],
    [SMALL.join(' '), 6.4, 0, { up: 1, pose: 'runs', dx: -300, jumps: 0 }], ...SMALL.map((name, i) => [name, 6.4 + i * 0.2, 1.8, { dx: [-116, -66, 58][i], z: [0.14, 0.08, 0.1][i] }, 'even']), [SMALL.join(' '), 8.3, 0, { pose: 'shouts', jumps: 8 }, 'smooth', 0.16], ['priest-1 priest-2', 7.4, 0, { up: 1 }], ['priest-1', 7.4, 1.4, { dx: 112 }, 'even'], ['priest-2', 7.4, 1.4, { dx: 150 }, 'even'], ['priest-1', 9, 0, { pose: 'points' }], ['priest-2', 9.4, 0, { pose: 'points' }], [SMALL.join(' '), 9.8, 0, { pose: 'stands', jumps: 0 }], ['blind lame', 9.8, 0, { jumps: 0 }], ['jesus', 10.6, 0, { pose: 'answers', face: 1 }], ['kid-3', 11.4, 0, { pose: 'shouts', jumps: 8 }], ['kid-1 kid-2', 11.9, 0, { pose: 'shouts', jumps: 9 }, 'smooth', 0.2], ['priest-1 priest-2', 12.4, 0, { pose: 'stands' }], ['blind', 12.4, 0, { pose: 'sees', jumps: 5 }], ['lame', 12.6, 0, { jumps: 6 }], ['jesus', 13, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === UNTIED) { of('donkey').turn += 0.8 * swing(time, 1.3); of('colt').turn += 1.4 * swing(time, 1.9); }
  if (beat === RIDES) {
    for (const [i, name] of NAMES.entries()) of(name).turn += 3 * swing(time, 4, i);
  }
  if (beat === TABLES) for (const [i, name] of DOVES.entries()) { of(`${name}/wing-l`).wide = 0.7 + 0.4 * swing(time, 13, i); of(`${name}/wing-r`).wide = 0.7 + 0.4 * swing(time, 13, i); }
  if (beat === CHILDREN) of('lame').turn += since > 7 ? 5 * swing(time, 5) : 0;
}
