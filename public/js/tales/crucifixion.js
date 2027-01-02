// The crucifixion, as the gospels tell it, at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a cloth. The robe is woven in one piece from the top down, and they do not tear it. In the temple the curtain tears, from the top down.
// Vegard has decided that Jesus hangs on the cross here, and that no wounds are seen (31 December 2026). Read it with him before anything in it is changed.
import { VOICE, sound, thump } from '../walk-kit.js';

const [ROAD, RAISED, ROBE, WORDS, MOTHER, DARK, DONE, TORN] = [0, 1, 2, 3, 4, 5, 6, 7];
/** The hill they hang on, and how high it is where the crosses stand. */
const HILL = { y: -50, z: 0.54, size: 0.88 };
const CROSSES = { 'other-1': -172, 'other-2': 172 };
const HUNG = 'hung other-1 other-2';
const WOVEN = [1, 2, 3, 4, 5].map((n) => `tunic/w${n}`);
const RENT = [1, 2, 3, 4, 5, 6].map((n) => `rent/r${n}`);
const HERS = ['mother', 'magdalene', 'john'];

export const cast = {
  wall: { is: 'samaritan-woman/gate', behind: true, over: 0 }, bears: { is: { bears: 'jesus.carry+cross', falls: 'jesus.kneelsad', walks: 'jesus.sad' }, over: 6, lit: true, sharp: 1.3, shadow: 34 }, simon: { is: { stands: 'simon-fra-kyrene.stand', bears: 'simon-fra-kyrene.carry+cross' }, over: 5, shadow: 30 }, fallen: { is: 'cross', over: 4 }, 'road-1': { is: { walks: 'roman.guard+spear', points: 'roman.point' }, over: 7, shadow: 28 }, 'road-2': { is: 'roman2.guard+spear', limbs: false, over: 3, shadow: 28 }, 'weeps-1': { is: 'mourner.weep', limbs: false, over: 3, shadow: 26 }, 'weeps-2': { is: 'woman4.weep', limbs: false, over: 3, shadow: 26 },
  golgotha: { behind: true, over: 0 }, hung: { behind: true, over: 6, lit: 'light', sharp: 1.6 }, 'other-1': { behind: true, over: 3, sharp: 1.2 }, 'other-2': { behind: true, over: 3, sharp: 1.2 }, smith: { is: { strikes: 'roman.strike+hammer', stands: 'roman.stand' }, over: 7, shadow: 26 }, 'rope-1': { is: 'roman2.pull', limbs: false, over: 5, shadow: 26 }, 'rope-2': { is: 'soldier3.pull', limbs: false, over: 5, shadow: 26 },
  mother: { is: { stands: 'maria-jesu-mor.stand', weeps: 'maria-jesu-mor.weep', looks: 'maria-jesu-mor.back', kneels: 'maria-jesu-mor.kneelsad' }, behind: true, over: 8, shadow: 26 }, magdalene: { is: { stands: 'maria-magdalena.stand', weeps: 'maria-magdalena.weep', looks: 'maria-magdalena.back', kneels: 'maria-magdalena.kneelsad' }, behind: true, over: 7, shadow: 26 }, john: { is: { stands: 'johannes-apostel.stand', holds: 'johannes-apostel.give', looks: 'johannes-apostel.back' }, behind: true, over: 9, shadow: 26 },
  tunic: { over: 12, sharp: 1.3 }, 'cast-1': { is: { holds: 'roman.raise', tears: 'roman.reach', kneels: 'roman.kneel', wins: 'roman.raise' }, over: 9, shadow: 28 }, 'cast-2': { is: { stands: 'roman2.stand', stops: 'roman2.point', kneels: 'roman2.kneel' }, over: 10, shadow: 28 }, 'lot-1': { over: 14, sharp: 1.6 }, 'lot-2': { over: 14, sharp: 1.6 }, 'mock-1': { is: { stands: 'priest3.point', shields: 'priest3.guard' }, over: 5, shadow: 28 }, 'mock-2': { is: { stands: 'scribe2.point', shields: 'scribe2.guard' }, over: 5, shadow: 28 },
  glow: { is: 'jesus-birth/glow', behind: true, over: 4, lit: true, sharp: 0.6 }, ...VOICE, room: { is: 'pompey-jerusalem/bare', behind: true, over: 0, lit: true }, 'veil-l': { is: 'temple-dedication/veil-l', over: 20 }, 'veil-r': { is: 'temple-dedication/veil-r', over: 20 }, rent: { over: 24, lit: true, sharp: 0.9 }, split: { over: 1 }, officer: { is: { stands: 'captain.guard+spear', looks: 'captain.back', kneels: 'captain.kneel' }, behind: true, over: 9, shadow: 28 },
};

export const first = {
  wall: { dx: -60, z: 0.8 }, bears: { dx: -90, z: 0.4, pose: 'bears' }, simon: { dx: 150, z: 0.42, face: -1, pose: 'stands' }, fallen: { dx: -14, y: 6, z: 0.36, turn: 76, size: 0.9, show: 0 }, 'road-1': { dx: -150, z: 0.32, pose: 'walks' }, 'road-2': { dx: -30, z: 0.56, pose: 'walks' }, 'weeps-1': { dx: -210, z: 0.44 }, 'weeps-2': { dx: -250, z: 0.36 },
  golgotha: { z: 0.5 }, hung: { ...HILL, dx: 128, y: -36, turn: -87 }, 'hung/light': { show: 0.8 }, ...Object.fromEntries(Object.entries(CROSSES).map(([name, dx]) => [name, { dx, y: -14, z: 0.72, size: 0.84 }])), smith: { dx: -76, z: 0.44, pose: 'strikes' }, 'rope-1': { dx: 128, z: 0.4 }, 'rope-2': { dx: 164, z: 0.46 },
  mother: { dx: -196, z: 0.94, pose: 'stands' }, magdalene: { dx: -236, z: 0.98, pose: 'stands' }, john: { dx: -160, z: 0.96, pose: 'stands' }, tunic: { dx: 10, y: -72, z: 0.17, size: 0.9, show: 0 }, 'tunic/arms': { show: 0 }, ...Object.fromEntries(WOVEN.map((name) => [name, { show: 0 }])), 'cast-1': { dx: 10, z: 0.2, pose: 'holds' }, 'cast-2': { dx: 104, z: 0.18, face: -1, pose: 'stands' }, 'lot-1': { dx: 30, y: -90, z: 0.12, show: 0 }, 'lot-2': { dx: 44, y: -90, z: 0.12, show: 0 }, 'mock-1': { dx: -330, z: 0.36 }, 'mock-2': { dx: -370, z: 0.3 },
  glow: { dx: -172, y: -210, z: 0.74, size: 0.2, show: 0 }, room: { z: 0.7 }, 'veil-l': { dx: 0, z: 0.4 }, 'veil-r': { dx: 0, z: 0.4 }, rent: { dx: 0, z: 0.39 }, ...Object.fromEntries(RENT.map((name) => [name, { show: 0 }])), split: { dx: 40, y: 40, z: 0.44, size: 0.7, show: 0 }, officer: { dx: 96, z: 0.24, face: -1, pose: 'stands' }, world: { far: 0 }, sky: { is: 'eclipse' },
};

export const beats = [
  // As they led him away, they seized Simon from Cyrene and laid the cross on him, to carry it behind Jesus.
  { verse: '42.23.26', lasts: 9.8, cues: [
    ['sky', 0, 0.8, 'noon'], ['wall', 0, 0.4, { up: 1 }], ['bears simon road-1 road-2 weeps-1 weeps-2', 0.2, 0.4, { up: 1 }, 'smooth', 0.05], ['bears', 0.8, 2.6, { dx: -26 }, 'even'], ['bears road-1 road-2 weeps-1 weeps-2', 0.8, 0, { steps: 1 }], ['road-1', 0.8, 2.6, { dx: -92 }, 'even'], ['road-2', 0.8, 2.6, { dx: 40 }, 'even'], ['weeps-1', 0.8, 2.6, { dx: -140 }, 'even'], ['weeps-2', 0.8, 2.6, { dx: -178 }, 'even'], ['bears road-1 road-2 weeps-1 weeps-2', 3.4, 0, { steps: 0 }], ['bears', 3.4, 0, { pose: 'falls' }], ['bears', 3.4, 0.3, { y: 4 }, 'fall'], ['fallen', 3.4, 0, { up: 1, show: 1, turn: 20 }], ['fallen', 3.4, 0.5, { turn: 78 }, 'fall'], ...thump(3.8, 4),
    ['road-1', 4.8, 0, { pose: 'points' }], ['simon', 5.4, 0.9, { dx: 12 }, 'even'], ['fallen', 6.3, 0, { show: 0 }], ['simon', 6.3, 0, { pose: 'bears', face: 1 }], ['bears', 6.8, 0, { pose: 'walks' }], ['road-1', 7, 0, { pose: 'walks' }], ['bears simon road-1 road-2 weeps-1 weeps-2', 7.2, 0, { steps: 1 }], ['bears', 7.2, 2.6, { dx: 130 }, 'even'], ['simon', 7.2, 2.6, { dx: 62 }, 'even'], ['road-1', 7.2, 2.6, { dx: 0 }, 'even'], ['road-2', 7.2, 2.6, { dx: 190 }, 'even'], ['weeps-1', 7.2, 2.6, { dx: -56 }, 'even'], ['weeps-2', 7.2, 2.6, { dx: -104 }, 'even'],
  ] },
  // There they crucified him, with the two criminals, one on each side. And Jesus said: «Father, forgive them, for they do not know what they are doing.»
  { verse: '42.23.33-34', lasts: 12.2, cues: [
    ['wall bears simon road-1 road-2 weeps-1 weeps-2', 0, 0.3, { up: 0 }], ['fallen', 0, 0, { up: 0 }], ['golgotha', 0, 0.4, { up: 1 }], ['other-1 other-2', 0.2, 0.5, { up: 1 }], ['hung', 0.3, 0.3, { up: 1 }], ['smith', 0.4, 0.3, { up: 1 }], [HERS.join(' '), 0.5, 0.4, { up: 1 }, 'smooth', 0.1], ...[1.4, 2.4, 3.4].flatMap((at) => [['smith', at - 0.3, 0.26, { turn: -12 }], ['smith', at, 0.08, { turn: 10 }], ...thump(at + 0.06, 5), ['smith', at + 0.2, 0.3, { turn: 0 }]]), ['mother', 1.6, 0, { pose: 'weeps' }], ['magdalene', 2.6, 0, { pose: 'weeps' }],
    ['smith', 4.2, 0.4, { show: 0 }], ['rope-1 rope-2', 4.2, 0.3, { up: 1 }], ['hung', 4.8, 2.8, { turn: 0, dx: 0 }], ['rope-1 rope-2', 4.8, 2.8, { dx: 170 }], ...thump(7.7, 8), ['hung', 7.6, 0.12, { y: -58 }], ['hung', 7.72, 0.12, { y: -50 }, 'fall'], ['rope-1 rope-2', 8, 0.5, { show: 0 }], ['hung/head', 8.8, 1, { turn: -9 }], ['hung/light', 9, 1.6, { show: 1, size: 1.2 }], ['smith rope-1 rope-2', 9, 0, { up: 0 }], ['mother magdalene', 10.4, 0, { pose: 'stands' }],
  ] },
  // The robe had no seam: it was woven in one piece, from the top down. «Let us not tear it, but cast lots for who will have it.»
  { verse: '43.19.23-24', lasts: 11.4, cues: [
    ['hung/head', 0.4, 1, { turn: 6 }], ['cast-1 cast-2', 0.2, 0.4, { up: 1 }], ['tunic', 0.6, 0, { up: 1, show: 1 }], ['tunic/arms', 0.7, 0.3, { show: 1 }], ...WOVEN.flatMap((name, i) => [[name, 0.9 + i * 0.42, 0.3, { show: 1 }]]), ['mock-1 mock-2', 2, 0, { up: 1 }], ['mock-1', 2, 1.4, { dx: -110 }, 'even'], ['mock-2', 2, 1.6, { dx: -146 }, 'even'],
    ['cast-2', 4, 0.6, { dx: 80 }], ['tunic', 4.2, 0.2, { wide: 1.1 }], ['tunic', 4.4, 0.2, { wide: 1 }], ['cast-2', 4.8, 0, { pose: 'stops' }], ['tunic', 5.4, 0.7, { y: 6, dx: -44, size: 0.62, turn: 8 }], ['cast-1 cast-2', 5.8, 0, { pose: 'kneels' }], ['cast-2', 5.8, 0.4, { dx: 88 }], ['lot-1 lot-2', 6.6, 0, { up: 1, show: 1 }], ['lot-1', 6.6, 0.6, { y: 2, dx: 44, turn: 380 }, 'fall'], ['lot-2', 6.7, 0.6, { y: 6, dx: 62, turn: -420 }, 'fall'], ['lot-1', 7.2, 0.3, { dx: 48, turn: 450 }], ['lot-2', 7.3, 0.3, { dx: 66, turn: -450 }], ['cast-1', 8.6, 0, { pose: 'wins' }], ['tunic', 8.6, 0.4, { dx: -4, y: -130, turn: 0, size: 0.7 }], ['lot-1 lot-2', 9.4, 0.4, { show: 0 }], ['cast-1', 10, 1.2, { dx: 40, z: 0.24 }],
  ] },
  // «Jesus, remember me when you come into your kingdom.» «Today you will be with me in paradise.»
  { verse: '42.23.42-43', lasts: 6, cues: [
    ['cast-1 cast-2 tunic mock-1 mock-2', 0, 0.5, { show: 0 }], ['cast-1 cast-2 tunic mock-1 mock-2 lot-1 lot-2', 0.6, 0, { up: 0 }], ['world', 0, 0, { at: 'other-1', up: 130 }], ['world', 0.2, 1.6, { zoom: 1.6 }], ['other-2/head', 0.8, 0.8, { turn: 16 }], ['other-1/head', 1.6, 1, { turn: 15, x: 3 }], ['hung/head', 3, 1, { turn: -16 }], ['glow', 3.8, 0, { up: 1, dx: -172, y: -210 }], ['glow', 3.8, 1.8, { size: 0.46, show: 1 }], ['other-1/head', 5, 1, { turn: 4 }],
  ] },
  // When he saw his mother, and John beside her, he said: «Look, your son.» And to him: «Look, your mother.» From that hour he took her home to him.
  { verse: '43.19.26-27', lasts: 7, cues: [
    ['world', 0.2, 1.4, { zoom: 1 }], [HERS.join(' '), 0.2, 0, { pose: 'stands', face: 1, steps: 1 }], [HERS.join(' '), 2, 0, { steps: 0 }], ['mother', 0.2, 1.8, { dx: -44, z: 0.32 }], ['john', 0.2, 1.8, { dx: 8, z: 0.34 }], ['magdalene', 0.2, 1.8, { dx: -98, z: 0.38 }], [HERS.join(' '), 2, 0, { pose: 'looks' }], ['hung/head', 2.4, 1, { turn: 11 }], ['john', 4.2, 0, { pose: 'holds', face: -1 }], ['john', 4.2, 0.5, { dx: -4, z: 0.3 }], ['mother', 4.4, 0, { pose: 'weeps' }], ['glow', 3.2, 1.4, { show: 0.4 }],
  ] },
  // From the sixth hour there was darkness over the whole land. And Jesus cried: «My God, my God, why have you forsaken me?»
  { verse: '40.27.45-46', lasts: 10.2, cues: [
    ['sky', 0.2, 2, 'eclipse'], ['world', 0.2, 2.4, { night: 0.1 }], ['world', 0, 0, { at: 'hung', up: 230 }], ['world', 4, 3, { zoom: 1.36 }], ['glow', 0.4, 1.4, { show: 0 }], ['hung/head', 1.4, 1.2, { turn: 0 }], ['hung/light', 2, 3.4, { show: 0.14, size: 0.7 }], ['mother', 2.4, 0, { pose: 'looks' }], ['john', 2.4, 0, { pose: 'looks' }], ...sound(5.4, { dx: -12, y: -240, z: 0.5, size: 0.8 }), ...sound(6.4, { dx: -12, y: -240, z: 0.5, size: 0.8 }), ['hung/head', 5, 0.5, { turn: -5, y: -4 }], ['hung/light', 6.4, 1.8, { show: 0 }], ['world', 6.4, 2, { night: 0.24 }],
  ] },
  // He said: «It is finished.» Then he bowed his head and gave up his spirit.
  { verse: '43.19.30', lasts: 6.8, cues: [
    ['voice glow', 0, 0, { up: 0 }], ['hung/head', 0.6, 0.8, { turn: 0, y: 0 }], ['hung/head', 2.4, 1.6, { turn: 24, x: 4, y: 7 }], ['hung/body', 2.8, 1.4, { y: 3 }],
  ] },
  // The curtain in the temple tore in two, from top to bottom. The earth shook. The officer said: «Truly, he was the Son of God!»
  { verse: '40.27.51-54', lasts: 11.6, cues: [
    ['veil-l veil-r', 0, 0.45, { up: 1 }], ['room', 0.5, 0, { up: 1 }], [`golgotha ${HUNG} ${HERS.join(' ')}`, 0.5, 0, { up: 0 }], ['rent', 0, 0, { up: 1 }], ['world', 0.3, 0, { night: 0.1, zoom: 1 }], ...RENT.map((name, i) => [name, 0.8 + i * 0.32, 0.14, { show: 1 }]), ...thump(2.9, 9), ['veil-l', 3, 1.8, { dx: -86, turn: 1.4 }], ['veil-r', 3, 1.8, { dx: 86, turn: -1.4 }], ['rent', 3, 0.7, { show: 0 }], ['world', 3, 1.4, { night: 0 }],
    ['veil-l veil-r room rent', 5.6, 0.3, { show: 0 }], [`golgotha ${HUNG} ${HERS.join(' ')}`, 5.5, 0, { up: 1 }], ['veil-l veil-r room rent', 6, 0, { up: 0 }], ['world', 5.5, 0.4, { night: 0.2 }], ...thump(6, 7), ['split', 6, 0, { up: 1 }], ['split', 6, 0.4, { show: 1 }], ['officer', 5.6, 0.4, { up: 1 }], ['officer', 6.6, 0, { pose: 'looks', face: 1 }], ['officer', 8, 0, { pose: 'kneels', face: -1 }], ['mother magdalene', 6.4, 0, { pose: 'kneels' }], ['john', 6.4, 0, { pose: 'holds' }], ['sky', 7.4, 2.4, 'silent'], ['world', 7.4, 2.4, { night: 0.1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  // He breathes until he does not.
  if (beat > ROAD && beat < DONE) of('hung/body').size *= 1 + 0.008 * swing(time, 1.9);
  for (const [i, name] of Object.keys(CROSSES).entries()) of(`${name}/body`).size *= 1 + 0.008 * swing(time, 1.7, i * 2);
  if (beat === RAISED || beat === WORDS || beat === MOTHER) of('hung/light').size *= 1 + 0.03 * swing(time, 1.4);
  if (beat === TORN) { of('veil-l').turn += 0.5 * swing(time, 1.3); of('veil-r').turn -= 0.5 * swing(time, 1.3); }
  if (beat === DARK) for (const [i, name] of HERS.entries()) of(name).turn += 0.6 * swing(time, 1, i);
  if (beat === ROBE) of('tunic').turn += 1.4 * swing(time, 1.6);
}
