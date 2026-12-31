// The road to Emmaus, Luke 24, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a heart that starts to burn. They walk slowly out of the city, and they run all the way back.

const [TOLD, BREAD] = [1, 2];
const TWO = 'cleopas friend';
const HEARTS = 'burns-1 burns-2';
/** What goes by along the road: where it begins, how far off, how large. */
const ROADSIDE = { 'olive-1': [-150, 0.72, 1.1], 'olive-2': [250, 0.62, 1.3], 'cypress-1': [90, 0.8, 1.1], 'cypress-2': [440, 0.7, 1.2] };
const SIDE = Object.keys(ROADSIDE);
const PICTURES = [1, 2, 3, 4].map((n) => `told-${n}`);
const ELEVEN = { peter: ['peter', -112, 0.3], john: ['johannes-apostel', 118, 0.32], mary: ['maria-magdalena', -76, 0.42], james: ['jakob-sebedeus', 84, 0.44], thaddaeus: ['taddeus', 0, 0.5] };
const NAMES = Object.keys(ELEVEN);

export const cast = {
  homes: { is: 'resurrection/town', behind: true, over: 0, sharp: 0.42, lit: 't1 t2l t2r t3l t3r' }, 'olive-1': { is: 'resurrection/olive-1', behind: true, over: 1, sharp: 0.7 }, 'olive-2': { like: 'olive-1', limbs: true, behind: true, over: 1, sharp: 0.7 }, 'cypress-1': { is: 'resurrection/cypress-1', behind: true, over: 1, sharp: 0.7 }, 'cypress-2': { like: 'cypress-1', behind: true, over: 1, sharp: 0.7 },
  cleopas: { is: { sad: 'kleopas.sad', walks: 'kleopas.walk', stands: 'kleopas.stand', tells: 'kleopas.plead', sits: 'kleopas.sit', starts: 'kleopas.sitraise', feels: 'kleopas.heart', runs: 'kleopas.run', cheers: 'kleopas.raise' }, over: 6, shadow: 28 }, friend: { is: { sad: 'man7.sad', walks: 'man7.walk', stands: 'man7.stand', tells: 'man7.plead', sits: 'man7.sit', starts: 'man7.sitraise', feels: 'man7.heart', runs: 'man7.run', cheers: 'man7.raise' }, over: 7, shadow: 28 },
  stranger: { is: { walks: 'jesus.walk:linen/grey,hood', stands: 'jesus.stand:linen/grey,hood', tells: 'jesus.point:linen/grey,hood', sits: 'jesus.sit:linen/grey,hood', thanks: 'jesus.sitraise:linen/grey,hood' }, over: 5, shadow: 28, sharp: 1.2 }, jesus: { is: 'jesus.sitraise', limbs: false, over: 5, lit: true, sharp: 1.3 }, 'told-1': { over: 14, lit: true, sharp: 1.2 }, 'told-2': { over: 14, lit: true, sharp: 1.2 }, 'told-3': { over: 14, lit: true, sharp: 1.2 }, 'told-4': { over: 14, lit: true, sharp: 1.2 }, 'burns-1': { over: 9, lit: true }, 'burns-2': { like: 'burns-1', over: 9, lit: true },
  inn: { behind: true, over: 0, lit: 'sky' }, table: { is: 'last-supper/table', over: 7 }, loaf: { is: 'last-supper/loaf', over: 9, lit: true, sharp: 1.4 }, lamp: { is: 'resurrection/lamp', over: 8, lit: true }, glow: { is: 'jesus-birth/glow', behind: true, over: 2, lit: true, sharp: 0.5 }, loft: { is: 'last-supper/loft', behind: true, over: 0 }, ...Object.fromEntries(NAMES.map((name) => { const [look] = ELEVEN[name]; return [name, { is: { stands: `${look}.stand`, cheers: `${look}.raise`, tells: `${look}.talk` }, over: 4, shadow: 26 }]; })),
};

export const first = {
  homes: { dx: 0, y: 20, z: 1.6 }, ...Object.fromEntries(['homes/t1', 'homes/t2l', 'homes/t2r', 'homes/t3l', 'homes/t3r'].map((name) => [name, { show: 0 }])), ...Object.fromEntries(SIDE.map((name) => { const [dx, z, size] = ROADSIDE[name]; return [name, { dx, z, size }]; })), cleopas: { dx: -60, z: 0.28, pose: 'sad' }, friend: { dx: 26, z: 0.24, pose: 'sad' }, stranger: { dx: -330, z: 0.32, pose: 'walks' }, 'stranger/light': { show: 0 },
  jesus: { dx: 0, z: 0.42, show: 0 }, ...Object.fromEntries(PICTURES.map((name) => [name, { dx: 150, y: -330, z: 0.4, size: 0.3, show: 0 }])), 'burns-1': { dx: -96, y: -80, z: 0.21, size: 0.1, show: 0 }, 'burns-2': { dx: 64, y: -80, z: 0.19, size: 0.1, show: 0 }, inn: { dx: 0, z: 0.72, size: 1.16 }, table: { dx: 0, z: 0.26, size: 0.9 }, loaf: { dx: 0, y: -26, z: 0.25, show: 0 }, lamp: { dx: 60, y: -8, z: 0.24, size: 0.9, face: -1 }, 'lamp/smoke': { show: 0 }, glow: { dx: 0, y: -80, z: 0.48, size: 0.2, show: 0 }, loft: { dx: -20, z: 0.72, size: 1.16 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: ELEVEN[name][1], z: ELEVEN[name][2], face: ELEVEN[name][1] > 0 ? -1 : 1 }])), world: { far: 0 }, sky: { is: 'dusk' },
};

/** The road goes by: everything along it moves to the left, or back again. */
const passes = (at, seconds, how) => SIDE.map((name) => [name, at, seconds, { dx: ROADSIDE[name][0] + how }, 'even']);

export const beats = [
  // While they talked, Jesus himself came up and walked with them. But their eyes were kept from recognising him.
  { verse: '42.24.15-17', lasts: 13, cues: [
    ['sky', 0, 0.8, 'gold'], ['homes', 0, 0.5, { up: 1 }], [SIDE.join(' '), 0, 0.5, { up: 1 }, 'smooth', 0.08], [TWO, 0.2, 0.4, { up: 1 }], [TWO, 0.4, 0, { steps: 1 }], ...passes(0.4, 7.2, -150), ['homes', 0.4, 7.2, { dx: -40 }, 'even'], ['stranger', 2.4, 0, { up: 1, steps: 1 }], ['stranger', 2.4, 4, { dx: -14 }, 'even'], ['cleopas', 4.6, 1.8, { dx: -100 }], ['friend', 4.6, 1.8, { dx: 72 }], [`${TWO} stranger`, 7.6, 0, { steps: 0 }], ['stranger', 7.6, 0, { pose: 'stands' }], ['cleopas', 8.6, 0, { pose: 'tells', face: 1 }], ['friend', 10, 0, { pose: 'tells', face: -1 }], ['cleopas', 11.4, 0, { pose: 'sad' }], ['friend', 12.2, 0, { pose: 'sad' }],
  ] },
  // He began with Moses and all the prophets, and explained to them what is said about him in all the scriptures.
  { verse: '42.24.27', lasts: 17, cues: [
    [TWO, 0.2, 0, { pose: 'walks', face: 1, steps: 1 }], ['stranger', 0.2, 0, { pose: 'tells', face: 1 }], ...passes(0.4, 16, -520), ['homes', 0.4, 16, { dx: -130, show: 0 }], ['sky', 1, 9, 'dusk'], ...PICTURES.flatMap((name, i) => { const at = 0.8 + i * 3.4; return [[name, at, 0, { up: 1 }], [name, at, 0.6, { show: 1, size: 1 }, 'pop'], [name, at + 0.6, 3.4, { dx: -190 }, 'even'], [name, at + 3.2, 0.8, { show: 0 }], [HEARTS, at + 1.6, 0, { up: 1 }], [HEARTS, at + 1.6, 0.9, { show: 0.4 + i * 0.2, size: 0.34 + i * 0.2 }, 'out', 0.2]]; }), ['world', 8, 6, { night: 0.12 }],
  ] },
  // He took the bread, blessed it, broke it and gave it to them. Then their eyes were opened, and they knew him. And he vanished from them.
  { verse: '42.24.30-31', lasts: 18, cues: [
    [TWO, 0, 0, { steps: 0, pose: 'stands' }], ['stranger', 0.4, 0, { pose: 'walks', steps: 1 }], ['stranger', 0.4, 1.4, { dx: 60 }, 'even'], ['friend', 0.4, 0.8, { dx: 104 }], [TWO, 1.2, 0, { pose: 'tells' }], ['friend', 1.2, 0, { face: -1 }], ['stranger', 1.8, 0, { pose: 'stands', steps: 0, face: -1 }], [HEARTS, 0.2, 0.6, { show: 0 }], [`homes ${SIDE.join(' ')}`, 3.4, 0.4, { up: 0 }], ['inn', 3.4, 0.4, { up: 1 }], ['table lamp', 3.6, 0.4, { up: 1 }, 'pop', 0.1], ['stranger', 3.4, 0, { dx: 0, z: 0.42, face: 1, pose: 'sits' }], ['cleopas', 3.4, 0, { dx: -104, z: 0.32, face: 1, pose: 'sits' }], ['friend', 3.4, 0, { dx: 104, z: 0.32, face: -1, pose: 'sits' }], ['world', 3.4, 0.6, { night: 0.1 }],
    ['loaf', 5.4, 0, { up: 1 }], ['loaf', 5.4, 0.3, { show: 1 }], ['stranger', 5.8, 0, { pose: 'thanks' }], ['loaf', 5.8, 0.8, { y: -142, z: 0.39, size: 1.2 }], ['glow', 7, 0, { up: 1 }], ['glow', 7.4, 1.6, { size: 1.2, show: 1 }], ['loaf/left', 7.8, 0.4, { x: -18, turn: -18 }, 'out'], ['loaf/right', 7.8, 0.4, { x: 18, turn: 18 }, 'out'], ['jesus', 7.8, 0, { up: 1 }], ['jesus', 7.8, 0.6, { show: 1 }], ['stranger', 8, 0.5, { show: 0 }], [TWO, 8.8, 0, { pose: 'starts' }, 'smooth', 0.2], [TWO, 8.8, 0.18, { y: -10 }, 'smooth', 0.2], [TWO, 9, 0.2, { y: 0 }, 'fall', 0.2],
    ['jesus', 11.6, 1.1, { show: 0 }], ['glow', 11.6, 1.4, { show: 0.2, size: 0.7 }], ['loaf', 12, 0.5, { y: -30, z: 0.24, size: 0.9 }, 'fall'], ['loaf/left', 12.5, 0.2, { turn: 10 }], ['loaf/right', 12.5, 0.2, { turn: -10 }], ['loaf/left loaf/right', 12.7, 0.5, { turn: 0 }, 'ring'], [TWO, 13.6, 0, { pose: 'sits' }, 'smooth', 0.3], [TWO, 15, 0, { pose: 'feels' }, 'smooth', 0.3], ['cleopas', 15, 0.4, { dx: -84, z: 0.36 }], ['friend', 15.3, 0.4, { dx: 84, z: 0.36 }], ['burns-1', 15.2, 0, { dx: -84, y: -82, z: 0.35, size: 0.3 }], ['burns-2', 15.2, 0, { dx: 84, y: -82, z: 0.35, size: 0.3 }], [HEARTS, 15.3, 1, { show: 1, size: 0.9 }, 'out', 0.2],
  ] },
  // «Did not our hearts burn within us?» They set out at once, went back to Jerusalem, and found the eleven.
  { verse: '42.24.32-35', lasts: 15, cues: [
    ['inn table lamp loaf glow', 0, 0.3, { up: 0 }], ['sky', 0, 1, 'starry'], ['world', 0, 0.8, { night: 0.18 }], [SIDE.join(' '), 0.1, 0.4, { up: 1 }], ...SIDE.map((name) => [name, 0, 0, { dx: ROADSIDE[name][0] - 620 }]), ...passes(0.2, 6, 240), ['homes', 0.1, 0.4, { up: 1, show: 1 }], ['homes', 0.2, 6, { dx: 40, z: 1.1 }], ['homes/t2l homes/t2r', 0.2, 0, { show: 1 }], [TWO, 0.1, 0, { pose: 'runs', face: -1, jumps: 10 }], ['cleopas', 0, 0, { dx: -44, z: 0.28 }], ['friend', 0, 0, { dx: 48, z: 0.24 }], ['burns-1', 0, 0, { dx: -48, y: -86, z: 0.27 }], ['burns-2', 0, 0, { dx: 44, y: -86, z: 0.23 }], ['cleopas burns-1', 5, 1.4, { dx: -230 }, 'even'], ['friend burns-2', 5, 1.6, { dx: -230 }, 'even'],
    [`homes ${SIDE.join(' ')}`, 6.6, 0.3, { up: 0 }], ['loft', 6.6, 0.4, { up: 1 }], ['world', 6.6, 0.6, { night: 0 }], [NAMES.join(' '), 6.8, 0.4, { up: 1 }, 'smooth', 0.06], ['glow', 6.8, 0, { up: 1, dx: 0, y: -90, z: 0.6, size: 1, show: 0.7 }], ['loft/door', 7.6, 0.3, { wide: 0.12 }], ['cleopas', 7.4, 0, { dx: 130, z: 0.6, face: -1, jumps: 10 }], ['friend', 7.4, 0, { dx: 150, z: 0.62, face: -1, jumps: 10 }], ['burns-1', 7.4, 0, { dx: 126, z: 0.59 }], ['burns-2', 7.4, 0, { dx: 146, z: 0.61 }], ['cleopas burns-1', 7.8, 1.3, { dx: -26 }, 'even'], ['cleopas', 7.8, 1.3, { z: 0.24 }], ['burns-1', 7.8, 1.3, { z: 0.23 }], ['friend burns-2', 8, 1.3, { dx: 44 }, 'even'], ['friend', 8, 1.3, { z: 0.2 }], ['burns-2', 8, 1.3, { z: 0.19 }], [TWO, 9.3, 0, { pose: 'cheers', jumps: 5 }], [NAMES.join(' '), 9.8, 0, { pose: 'cheers' }, 'smooth', 0.16], [NAMES.join(' '), 9.8, 0, { jumps: 4 }, 'smooth', 0.16], ['peter', 12, 0, { pose: 'tells', jumps: 0 }], [TWO, 12.4, 0, { jumps: 0, pose: 'feels' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  for (const name of ['olive-1', 'olive-2']) of(`${name}/crown`).turn += 0.9 * swing(time, 1);
  for (const [i, name] of ['burns-1', 'burns-2'].entries()) of(name).size *= 1 + 0.12 * swing(time, 5, i);
  if (beat === TOLD) for (const [i, name] of PICTURES.entries()) of(name).y += 6 * swing(time, 1.3, i);
  if (beat === BREAD) { of('lamp/flame').turn += 3 * swing(time, 6); of('glow').size *= 1 + 0.04 * swing(time, 1.7); }
}
