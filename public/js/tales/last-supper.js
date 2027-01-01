// The last supper, Luke 22 and John 13, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is what is handed on round a table: bread, and a cup. Between the two, one of them gets up, and his place is empty.

const [FOLLOW, BREAD, NIGHT, CUP] = [0, 1, 2, 3];
/** Those round the table: who, how far to the side, how far off, and whether we see their backs. Judas is the last. */
const ROUND = { peter: ['peter', -54, 0.44], andrew: ['andreas', -104, 0.42], philip: ['filip', -150, 0.34], thomas: ['tomas', -168, 0.24], alphaeus: ['jakob-alfeus', -158, 0.12, true], thaddaeus: ['taddeus', -108, 0.08, true], zealot: ['simon-seloten', 158, 0.1, true], bartholomew: ['bartolomeus', 168, 0.24], matthew: ['matteus', 150, 0.34], james: ['jakob-sebedeus', 104, 0.42], john: ['johannes-apostel', 54, 0.44], judas: ['judas-iskariot', 106, 0.08, true] };
const NAMES = Object.keys(ROUND);
/** Where a piece of bread lies for each of them, in the order it is passed on. */
const ORDER = ['john', 'james', 'matthew', 'bartholomew', 'judas', 'zealot', 'thaddaeus', 'alphaeus', 'thomas', 'philip', 'andrew', 'peter'];
const BITS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2];
const [HE, TABLE] = [{ dx: 0, z: 0.45 }, { dx: 0, z: 0.26 }];
/** The way the cup goes: past every place, and the empty one too. */
const PLACES = ORDER.map((name) => [ROUND[name][1] * 0.72, name === 'judas' ? 0.17 : ROUND[name][2] - (ROUND[name][3] ? -0.05 : 0.06)]);

export const cast = {
  street: { is: 'resurrection/street', behind: true, over: 1, sharp: 0.62, lit: 'w0 w1 w2l w2r w3l w3r open' }, homes: { is: 'resurrection/town', behind: true, sharp: 0.42, lit: 't1 t2l t2r t3l t3r' }, bearer: { is: 'man4.headload+jar', limbs: false, over: 6, shadow: 28 },
  loft: { behind: true, over: 0 }, table: { over: 4 }, bits: { over: 6, lit: true, sharp: 1.3 }, loaf: { over: 7, lit: true, sharp: 1.4 }, cup: { over: 9, lit: true, sharp: 1.4 }, 'lamp-1': { is: 'resurrection/lamp', over: 5, lit: true }, 'lamp-2': { like: 'lamp-1', limbs: true, over: 5, lit: true }, glow: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.5 },
  jesus: { is: { sits: 'jesus.sit', thanks: 'jesus.sitraise', speaks: 'jesus.sittalk', sad: 'jesus.sitsad' }, over: 3, lit: true, sharp: 1.3 }, ...Object.fromEntries(NAMES.map((name) => { const [look, , , back] = ROUND[name]; return [name, { is: { sits: `${look}.${back ? 'sitback' : 'sit'}`, ...(back ? {} : { asks: `${look}.sittalk`, sings: `${look}.sitraise` }), ...(['peter', 'john'].includes(name) && { walks: `${look}.walk`, stands: `${look}.stand` }), ...(name === 'judas' && { stands: `${look}.back`, walks: `${look}.walk`, looks: `${look}.stand`, takes: `${look}.sit` }) }, over: back ? 12 : 3 }]; })),
};

export const first = {
  street: { dx: 20, z: 0.62 }, homes: { dx: -60, z: 1.3 }, ...Object.fromEntries(['street/open', 'street/w0', 'street/w1', 'street/w2l', 'street/w2r', 'street/w3l', 'street/w3r', 'homes/t1', 'homes/t3l'].map((name) => [name, { show: 0 }])), bearer: { dx: -120, z: 0.34 }, loft: { dx: -20, z: 0.72, size: 1.16 }, 'loft/night': { show: 1 }, table: { ...TABLE, size: 1.1 }, bits: { ...TABLE, y: -4, z: 0.255, size: 1.1 }, ...Object.fromEntries(BITS.map((n) => [`bits/b${n}`, { show: 0 }])), loaf: { dx: 0, y: -26, z: 0.25, show: 0 }, cup: { dx: 0, y: -26, z: 0.25, size: 0.8, show: 0 },
  'lamp-1': { dx: -58, y: -6, z: 0.27, size: 0.8 }, 'lamp-2': { dx: 54, y: -4, z: 0.27, size: 0.8, face: -1 }, 'lamp-1/smoke': { show: 0 }, 'lamp-2/smoke': { show: 0 }, glow: { dx: 0, y: -60, z: 0.48, size: 0.9, show: 0.6 }, jesus: { ...HE }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: ROUND[name][1], z: ROUND[name][2], face: ROUND[name][1] > 0 ? -1 : 1, pose: 'sits' }])), world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // «You will meet a man carrying a jar of water. Follow him to the house he goes into. He will show you a large room upstairs.»
  { verse: '42.22.10-12 41.14.13-15', lasts: 9.6, cues: [
    ['street homes', 0, 0.5, { up: 1 }], ['world', 0, 0.6, { night: 0.1 }], ['bearer', 0.3, 0.3, { up: 1 }], ['bearer', 0.3, 0, { steps: 1 }], ['bearer', 0.6, 4, { dx: 84, z: 0.5 }, 'even'], ['peter john', 1.2, 0, { up: 1, pose: 'walks', face: 1 }], ['peter', 1.2, 0, { dx: -230, z: 0.26 }], ['john', 1.2, 0, { dx: -280, z: 0.34 }], ['peter', 1.2, 4, { dx: 18, z: 0.34 }, 'even'], ['john', 1.4, 4, { dx: -34, z: 0.4 }, 'even'], ['street/open', 4.4, 0.3, { show: 1 }], ['street/door', 4.4, 0.3, { show: 0 }], ['bearer', 4.6, 0.6, { show: 0, dx: 92, z: 0.56 }], ['peter', 5.4, 1, { dx: 88, z: 0.56 }, 'even'], ['john', 5.6, 1.2, { dx: 84, z: 0.56 }, 'even'], ['peter', 6.2, 0.4, { show: 0 }], ['john', 6.6, 0.4, { show: 0 }], ['street/w2l street/w2r', 7.2, 0.4, { show: 1 }, 'pop', 0.2], ['world', 0, 0, { at: 'street', up: 170 }], ['world', 7.2, 2.2, { zoom: 1.5 }],
  ] },
  // He took bread, gave thanks, broke it and gave it to them. «This is my body, which is given for you. Do this in memory of me.»
  { verse: '42.22.19 41.14.22', lasts: 16.4, cues: [
    ['street homes bearer', 0, 0.3, { up: 0 }], ['world', 0, 0.2, { zoom: 1 }], ['loft', 0, 0.3, { up: 1 }], ['table', 0.2, 0.4, { up: 1 }, 'pop'], ['glow lamp-1 lamp-2', 0.4, 0.4, { up: 1 }], ['peter', 0, 0, { dx: ROUND.peter[1], z: ROUND.peter[2], pose: 'sits', show: 1, up: 0 }], ['john', 0, 0, { dx: ROUND.john[1], z: ROUND.john[2], pose: 'sits', face: -1, show: 1, up: 0 }], ['jesus', 0.4, 0.4, { up: 1 }], [NAMES.join(' '), 0.5, 0.4, { up: 1 }, 'smooth', 0.05], ['world', 0.2, 0.8, { night: 0.04 }], ['world', 0, 0, { at: 'table', up: 100 }], ['world', 6, 1.6, { zoom: 1.16 }], ['world', 14.6, 1.6, { zoom: 1 }],
    ['loaf', 2, 0, { up: 1 }], ['loaf', 2, 0.4, { show: 1 }], ['jesus', 2.4, 0, { pose: 'thanks' }], ['loaf', 2.6, 1, { y: -150, z: 0.4, size: 1.3 }], ['glow', 2.8, 1.6, { size: 1.3, show: 0.9 }], ['loaf/left', 5, 0.5, { x: -16, turn: -16 }, 'out'], ['loaf/right', 5, 0.5, { x: 16, turn: 16 }, 'out'], ['jesus', 6, 0, { pose: 'speaks' }], ['loaf', 6, 0.7, { y: -30, z: 0.28, size: 0.9 }], ['bits', 6.4, 0, { up: 1 }], ...ORDER.flatMap((name, i) => [[`bits/b${BITS[i]}`, 6.8 + i * 0.62, 0, { size: 0.2 }], [`bits/b${BITS[i]}`, 6.8 + i * 0.62, 0.35, { show: 1, size: 1 }, 'pop'], [name, 6.8 + i * 0.62, 0.2, { y: -5 }], [name, 7 + i * 0.62, 0.2, { y: 0 }]]), ['loaf', 13.8, 0.8, { show: 0 }], ['jesus', 14.4, 0, { pose: 'sits' }],
  ] },
  // «It is the one I give this piece of bread to when I have dipped it.» He took the bread and went out at once. And it was night.
  { verse: '43.13.26-30', lasts: 17, cues: [
    ['glow', 0, 1, { size: 0.9, show: 0.6 }], ['jesus', 0.4, 0, { pose: 'sad' }], [NAMES.filter((name) => !ROUND[name][3]).join(' '), 1.6, 0, { pose: 'asks' }, 'smooth', 0.2], ['peter', 2.4, 0, { face: -1 }], ['james', 2.8, 0, { face: 1 }], ['philip', 3.2, 0, { face: -1 }], ['bits', 1, 1, { show: 0.35 }], ['jesus', 4.6, 0, { pose: 'speaks' }], ['loaf', 4.8, 0, { size: 0.5, dx: 14, y: -60, z: 0.3 }], ['loaf/left', 4.8, 0, { show: 0 }], ['loaf', 4.8, 0.3, { show: 1 }], ['loaf', 5.4, 1.4, { dx: 104, y: -46, z: 0.13 }], ['judas', 6, 0, { pose: 'takes' }], ['jesus', 7, 0, { pose: 'sits' }], ['loaf', 7.4, 0.4, { show: 0 }],
    ['judas', 8, 0, { pose: 'stands' }], ['judas', 8.8, 0, { pose: 'walks', face: 1 }], ['judas', 8.8, 1.4, { dx: 152, z: 0.6 }, 'even'], ['loft/door', 9.8, 0.6, { wide: 0.12 }], ['world', 9.8, 1, { night: 0.4 }], ['lamp-1/flame lamp-2/flame', 10, 0.2, { size: 0.5, turn: -24 }], ['lamp-1/flame lamp-2/flame', 11, 0.6, { size: 1, turn: 0 }], ['judas', 10.4, 0, { pose: 'stands' }], ['judas', 10.6, 1, { z: 0.72, show: 0 }], ['bits/b7', 10.4, 0.5, { show: 0 }], ['judas', 11.8, 0, { up: 0 }], [NAMES.filter((name) => !ROUND[name][3]).join(' '), 11.6, 0, { pose: 'sits' }, 'smooth', 0.12], ['peter', 11.6, 0, { face: 1 }], ['james', 11.6, 0, { face: -1 }], ['philip', 11.6, 0, { face: 1 }], ['world', 0, 0, { at: 'loft', up: 130 }],
  ] },
  // He took the cup in the same way: «This cup is the new covenant in my blood, which is poured out for you.»
  { verse: '42.22.20 41.14.23-24', lasts: 15.6, cues: [
    ['loft/door', 0.4, 0.8, { wide: 1 }], ['world', 0.6, 1.4, { night: 0.04 }], ['bits', 0.6, 1, { show: 1 }], ['cup', 1, 0, { up: 1 }], ['cup', 1, 0.5, { show: 1 }], ['jesus', 1.2, 0, { pose: 'thanks' }], ['cup', 1.4, 0.9, { y: -160, z: 0.4, size: 1.2 }], ['glow', 1.4, 1.4, { size: 1.3, show: 0.9 }], ['jesus', 3.6, 0, { pose: 'speaks' }], ...PLACES.flatMap(([dx, z], i) => [['cup', 3.8 + i * 0.66, 0.5, { dx, z, y: -56, size: 0.95 }], ...(ORDER[i] === 'judas' ? [] : [[ORDER[i], 4 + i * 0.66, 0.2, { y: -5 }], [ORDER[i], 4.2 + i * 0.66, 0.2, { y: 0 }]])]), ['cup', 11.8, 0.7, { dx: 0, z: 0.28, y: -34, size: 1 }], ['jesus', 12, 0, { pose: 'sits' }], [NAMES.filter((name) => !ROUND[name][3]).join(' '), 12.8, 0, { pose: 'sings' }, 'smooth', 0.14],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  for (const [i, name] of ['lamp-1', 'lamp-2'].entries()) of(`${name}/flame`).turn += 3 * swing(time, 6, i * 2);
  of('glow').size *= 1 + 0.03 * swing(time, 1.8);
  if (beat !== FOLLOW) for (const [i, name] of NAMES.entries()) of(name).turn += 0.7 * swing(time, 1.1, i * 1.7);
  if (beat === BREAD || beat === CUP) { of('loaf').turn += 1.4 * swing(time, 1.5); of('cup').turn += 2 * swing(time, 1.7); }
  if (beat === NIGHT) of('jesus').turn += 0.6 * swing(time, 0.9);
}
