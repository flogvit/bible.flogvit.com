// He is taken up, Acts 1, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is that they look up, a little too long.

const [LIFTED, STARING] = [0, 1];
/** The eleven, and where they stand round him. */
const ELEVEN = {
  james2: ['jakob-alfeus', -56, 0.66], thaddaeus: ['taddeus', 58, 0.66], philip: ['filip', -168, 0.56], simon: ['simon-seloten', 170, 0.56], bartholomew: ['bartolomeus', -112, 0.54], matthew: ['matteus', 116, 0.54], andrew: ['andreas', -146, 0.4], james: ['jakob-sebedeus', 148, 0.4], thomas: ['tomas', 96, 0.32], john: ['johannes-apostel', -88, 0.32], peter: ['peter', 34, 0.28],
};
const NAMES = Object.keys(ELEVEN);
const TREES = ['olive-1', 'olive-2', 'olive-3'];

export const cast = {
  town: { is: 'resurrection/town', behind: true, over: 0, sharp: 0.42 }, 'olive-1': { is: 'resurrection/olive-1', behind: true, over: 1, sharp: 0.8 }, 'olive-2': { like: 'olive-1', limbs: true, behind: true, over: 1, sharp: 0.8 }, 'olive-3': { like: 'olive-1', limbs: true, behind: true, over: 1, sharp: 0.8 },
  jesus: { is: { talks: 'jesus.talk', blesses: 'jesus.raise' }, over: 5, lit: true, sharp: 1.4 }, cloud: { is: 'transfiguration/bright', over: 20, lit: true, sharp: 0.8 }, 'cloud-2': { like: 'cloud', over: 3, lit: true, sharp: 0.8 }, glow: { is: 'jesus-birth/glow', behind: true, over: 2, lit: true, sharp: 0.5 },
  ...Object.fromEntries(NAMES.map((name) => { const [look] = ELEVEN[name]; return [name, { is: { stands: `${look}.stand`, stares: `${look}.back`, bows: `${look}.kneel`, goes: `${look}.walk`, ...(name === 'john' && { pulls: `${look}.pull` }) }, over: 7, shadow: 26 }]; })), sheep: { is: 'a-sheep', over: 9 }, 'white-1': { is: { stands: 'man.stand:linen/linen', points: 'man.point:linen/linen', gives: 'man.give:linen/linen' }, over: 8, lit: true, shadow: 26 }, 'white-2': { is: { stands: 'young.stand:linen/linen', points: 'young.point:linen/linen' }, over: 8, lit: true, shadow: 26 },
};

export const first = {
  town: { dx: 60, y: 30, z: 1.9 }, 'olive-1': { x: -190, z: 0.8, size: 1.1 }, 'olive-2': { x: 210, z: 0.72, size: 1.2 }, 'olive-3': { x: 96, z: 1.1, size: 1 }, jesus: { dx: -20, z: 0.46, pose: 'talks' }, cloud: { dx: -620, y: -470, z: 0.34, size: 0.9, show: 0 }, 'cloud-2': { dx: 560, y: -520, z: 0.38, size: 0.8, face: -1, show: 0 }, glow: { dx: -20, y: -60, z: 0.5, size: 0.4, show: 0 },
  ...Object.fromEntries(NAMES.map((name) => [name, { dx: ELEVEN[name][1], z: ELEVEN[name][2], face: ELEVEN[name][1] > 0 ? -1 : 1, pose: 'stands' }])), sheep: { dx: -260, z: 0.02 }, 'white-1': { dx: -34, z: 0.12, show: 0 }, 'white-2': { dx: 110, z: 0.14, face: -1, show: 0 }, world: { far: 0 }, sky: { is: 'noon' },
};

export const beats = [
  // «You will be my witnesses, to the ends of the earth.» While they were looking on, he was lifted up, and a cloud took him out of their sight.
  { verse: '44.1.8-9', lasts: 15, cues: [
    ['town', 0, 0.5, { up: 1 }], [TREES.join(' '), 0, 0.5, { up: 1 }, 'smooth', 0.08], [`jesus ${NAMES.join(' ')}`, 0.2, 0.4, { up: 1 }, 'smooth', 0.03], ['air', 0, 1, { doves: 0.4 }], ['jesus', 2.6, 0, { pose: 'blesses' }], ['glow', 2.6, 0, { up: 1 }], ['glow', 2.6, 1.6, { show: 0.7, size: 0.8 }],
    ['jesus', 4.4, 2, { y: -70 }], ['glow', 4.4, 2, { y: -130 }], ...NAMES.map((name, i) => [name, 5.2 + (i % 4) * 0.2, 0, { pose: 'stares' }]), ['jesus', 6.4, 5, { y: -470, size: 0.72 }], ['glow', 6.4, 5, { y: -510 }], ['world', 6.4, 0, { at: 'jesus', up: 60 }], ['cloud', 7.4, 0, { up: 1, show: 1 }], ['cloud', 7.4, 3.6, { dx: -30, size: 1.2 }], ['cloud-2', 7.4, 0, { up: 1, show: 1 }], ['cloud-2', 7.4, 3.6, { dx: 50, size: 1.1 }], ['jesus', 10.6, 0.8, { show: 0 }], ['glow', 10.4, 2.6, { size: 1.5, show: 0.5 }],
  ] },
  // While they were staring up at the sky, two men in white clothes stood beside them. «Why do you stand looking up at the sky?»
  { verse: '44.1.10-11', lasts: 16, cues: [
    ['jesus', 0, 0, { up: 0 }], ['cloud', 0, 5, { dx: 700, y: -520 }], ['cloud-2', 0, 5, { dx: -640, y: -560 }], ['glow', 0, 3, { show: 0 }], ['cloud cloud-2 glow', 5.2, 0, { up: 0 }], ['sky', 1, 5, 'gold'], ['sheep', 1.4, 0, { up: 1 }], ['sheep', 1.4, 3.6, { dx: -98 }, 'even'], ['sheep', 5.4, 0.5, { turn: -14 }], ['air', 2, 2, { doves: 0 }],
    ['white-1 white-2', 7.4, 0, { up: 1 }], ['white-1', 7.4, 0.9, { show: 1 }], ['white-2', 7.7, 0.9, { show: 1 }], ['white-1', 9.2, 0, { pose: 'gives', face: 1 }], ['white-1', 9.2, 0.4, { dx: -20, z: 0.2 }], ['peter', 9.8, 0, { pose: 'stands', face: -1 }], ['peter', 9.8, 0.14, { y: -10 }, 'out'], ['peter', 9.94, 0.18, { y: 0 }, 'fall'], ['thomas', 10.6, 0, { pose: 'stands' }], ['john', 10.9, 0, { pose: 'stands' }], ['white-1', 11, 0, { pose: 'points', face: 1 }], ['white-2', 11.4, 0, { pose: 'points' }], ['james andrew matthew', 11.6, 0, { pose: 'stands' }, 'smooth', 0.2], ['simon james2 thaddaeus philip', 12.4, 0, { pose: 'stands' }, 'smooth', 0.2], ['sheep', 12.6, 0.4, { turn: 0 }], ['sheep', 13, 3, { dx: 150 }, 'even'],
  ] },
  // They worshipped him, and went back to Jerusalem with great joy.
  { verse: '42.24.52', lasts: 13.6, cues: [
    ['white-1 white-2', 0, 0.8, { show: 0 }], ['bartholomew', 0.2, 0, { pose: 'stares' }], [NAMES.filter((name) => name !== 'bartholomew').join(' '), 0.6, 0, { pose: 'bows' }, 'smooth', 0.05], [NAMES.filter((name) => name !== 'bartholomew').join(' '), 3, 0, { pose: 'goes', face: 1 }, 'smooth', 0.05], ...NAMES.filter((name) => !['bartholomew', 'john'].includes(name)).map((name, i) => [name, 3.2 + i * 0.1, 6, { dx: ELEVEN[name][1] + 330, x: 200, jumps: 9 }, 'even']), ['sheep', 0, 0.6, { show: 0 }],
    ['john', 3.4, 1.6, { dx: 20 }, 'even'], ['john', 5, 0, { pose: 'stands', face: -1 }], ['john', 6.2, 0, { pose: 'goes' }], ['john', 6.2, 1.2, { dx: -62, z: 0.36 }, 'even'], ['bartholomew', 7.8, 0, { pose: 'goes', face: 1 }], ['john', 7.6, 0, { pose: 'pulls' }], ['john', 8, 0, { pose: 'goes', face: 1 }], ['john bartholomew', 8, 5, { dx: 330, x: 160 }, 'even'], [NAMES.filter((name) => !['bartholomew', 'john'].includes(name)).join(' '), 8.4, 0.8, { show: 0 }, 'smooth', 0.06], ['john bartholomew', 12.4, 0.8, { show: 0 }], ['sky', 6, 4, 'dusk'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  for (const [i, name] of TREES.entries()) of(`${name}/crown`).turn += 0.9 * swing(time, 0.9, i);
  if (beat === LIFTED) { of('jesus').turn += 0.8 * swing(time, 1); of('glow').size *= 1 + 0.04 * swing(time, 1.6); }
  if (beat === STARING) for (const [i, name] of NAMES.entries()) if (of(name).pose === 'stares') of(name).turn += 1.2 * swing(time, 0.7, i);
}
