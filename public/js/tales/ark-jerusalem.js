// The ark comes to Jerusalem, 2 Samuel 6, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the music. It stops when Uzzah falls, and it comes back louder. One at a window does not hear it.

import { DUST, goes, puff, thump } from '../walk-kit.js';

const [CART, UZZAH, BLESSED, DANCE, TENT] = [0, 1, 2, 3, 4];
const NOTES = ['note', 'note-2', 'note-3', 'note-4', 'note-5', 'note-6'];
const BAND = { harp: 'levite.walk+harp', drum: 'woman3.walk+timbrel', flute: 'young2.walk+flute', bells: 'man8.walk+cymbals' };
const STILL = { harp: 'levite.stand', drum: 'woman3.stand', flute: 'young2.stand', bells: 'man8.stand' };
const JOY = { harp: 'levite.hold+harp', drum: 'woman3.dance', flute: 'young2.blow+shofar', bells: 'man8.dance' };
const PLAYERS = Object.keys(BAND), ALL = PLAYERS.join(' ');
const DAVID = 'david';

export const cast = {
  'dust-1': DUST['dust-1'], cart: { over: 3, shadow: 90 }, ark: { is: 'arkcovenant', over: 4 }, ox: { is: 'a-oxen', over: 3, shadow: 90 }, ahio: { is: { walks: 'young.walk', stands: 'young.stand', shies: 'young.raise' }, over: 5, shadow: 30 }, uzzah: { is: { walks: 'man5.walk', reaches: 'man5.up', lies: 'man5.lie' }, over: 3, shadow: 30 },
  david: { is: { walks: `${DAVID}.walk`, plays: `${DAVID}.raise`, stands: `${DAVID}.stand`, grieves: `${DAVID}.weep`, dances: `${DAVID}.dance:linen/saffron,beard,bare`, leaps: `${DAVID}.raise:linen/saffron,beard,bare`, goes: `${DAVID}.walk:linen/saffron,beard,bare`, gives: `${DAVID}.give+bread:linen/saffron,beard,bare`, bows: `${DAVID}.kneel:linen/saffron,beard,bare` }, over: 7, shadow: 34 }, ...Object.fromEntries(PLAYERS.map((name) => [name, { is: { walks: BAND[name], stands: STILL[name], plays: JOY[name], kneels: `${STILL[name].split('.')[0]}.kneel` }, over: 5, shadow: 30 }])),
  ...Object.fromEntries(NOTES.map((name, i) => [name, { ...(i && { like: 'note' }), over: 12, lit: true }])), floor: { is: 'gideon/floor', over: 0 }, flash: { is: 'saul-conversion/glare', over: 40, lit: true, sharp: 0.5 },
  blessed: { lit: 'b2', over: 1, sharp: 1.1 }, 'lamb-1': { is: 'a-lambstand', over: 4, shadow: 18 }, 'lamb-2': { like: 'lamb-1', over: 4, shadow: 18 }, 'sheep-1': { is: 'a-sheep', over: 3, shadow: 30 }, host: { is: 'man4.stand', limbs: false, over: 2, shadow: 30 }, wife: { is: 'woman.hold+baby', limbs: false, over: 2, shadow: 30 },
  borne: { is: 'arkcovenant@80,92*.8 priest2.walk@34 priest.walk@126', limbs: false, over: 4, shadow: 110 }, altar: { is: 'altarsmoke', over: 2, shadow: 50 }, casement: { behind: true, over: 0, sharp: 0.9 }, dusk: { behind: true, over: -3 }, michal: { is: 'mikal.stand', behind: true, limbs: false, over: -2 }, 'tie-l': { behind: true, over: -1 }, 'tie-r': { behind: true, over: -1 },
  tent: { is: 'joseph-sold/tent', behind: true, lit: 'glow', over: 1 }, light: { is: 'fall/light', over: 2, sharp: 0.7 }, 'kid-1': { is: { stands: 'child2.stand', eats: 'child2.hold+bread' }, over: 6, shadow: 24 }, 'kid-2': { is: { stands: 'girl.stand', eats: 'girl.hold+bread' }, over: 6, shadow: 24 },
};

export const first = {
  cart: { dx: -330, z: 0.3 }, ark: { dx: -336, y: -54, z: 0.299, size: 0.86 }, ox: { dx: -140, z: 0.3 }, ahio: { dx: -40, z: 0.4, pose: 'walks' }, uzzah: { dx: -250, z: 0.38, pose: 'walks' }, david: { dx: -380, z: 0.12, pose: 'walks' }, ...Object.fromEntries(PLAYERS.map((name, i) => [name, { dx: [-340, -400, -470, -120][i], z: [0.5, 0.56, 0.48, 0.54][i], pose: 'walks', size: 0.96 }])),
  ...Object.fromEntries(NOTES.map((name) => [name, { dx: 0, y: -150, z: 0.1, size: 1, show: 0 }])), floor: { dx: 20, z: 0.42, size: 1.2 }, flash: { show: 0 }, blessed: { dx: 30, z: 0.42, size: 1.1 }, 'blessed/b1': { size: 0.1, show: 0 }, 'blessed/b2': { show: 0 }, 'blessed/b3': { size: 0.1, show: 0 }, 'blessed/b4': { size: 0.1, show: 0 }, 'lamb-1': { dx: -90, z: 0.2, size: 1.1 }, 'lamb-2': { dx: -50, z: 0.16, size: 1.1, face: -1 }, 'sheep-1': { dx: -118, z: 0.28 }, host: { dx: 100, z: 0.3, face: -1 }, wife: { dx: 134, z: 0.34, face: -1 },
  borne: { dx: -270, z: 0.34 }, altar: { dx: 86, z: 0.44, size: 0.8 }, casement: { dx: 74, z: 0.9 }, dusk: { dx: 74, z: 0.93 }, michal: { dx: 74, y: -206, z: 0.92, size: 0.92 }, 'tie-l': { dx: 34, z: 0.91 }, 'tie-r': { dx: 114, z: 0.91 }, tent: { dx: 20, z: 0.6, size: 1.5 }, light: { dx: 20, y: -520, z: 0.5, size: 0.5, show: 0 }, 'kid-1': { dx: 92, z: 0.18, face: -1 }, 'kid-2': { dx: 128, z: 0.24, face: -1 }, world: { far: 0 }, sky: { is: 'day' },
};

/** Notes that rise from those who play, one after the other. */
const music = (from, to, step, spread) => Array.from({ length: Math.floor((to - from) / step) }, (_, i) => { const [name, at] = [NOTES[i % NOTES.length], from + i * step]; const dx = Math.round(spread * Math.sin(i * 2.4)); return [[name, at, 0, { up: 1, dx, y: -120, show: 1, size: 0.7, turn: 0 }], [name, at, step * 5.4, { y: -290, dx: dx + 26 * (i % 2 ? 1 : -1), size: 1.2 }, 'even'], [name, at + step * 3.4, step * 2, { show: 0 }]]; }).flat();

export const beats = [
  // They set the ark of God on a new cart. David and all Israel rejoiced with harps, drums and cymbals.
  { verse: '10.6.5', lasts: 9.6, cues: [
    [`cart ark ox ahio uzzah david ${ALL}`, 0, 0, { up: 1 }], ['cart', 0, 4, { dx: -66 }, 'even'], ['ark', 0, 4, { dx: -72 }, 'even'], ['ox', 0, 4, { dx: 124 }, 'even'], ['ahio', 0, 4, { dx: 210 }, 'even'], ['uzzah', 0, 4, { dx: 14 }, 'even'], ['david', 0, 4, { dx: -116 }, 'even'], ['harp', 0, 4, { dx: -150 }, 'even'], ['drum', 0, 4, { dx: 96 }, 'even'], ['flute', 0, 4, { dx: -200 }, 'even'], ['bells', 0, 4, { dx: 156 }, 'even'],
    ...music(1, 8.6, 0.42, 120), ['cart', 4, 5.6, { dx: -46 }, 'even'], ['ark', 4, 5.6, { dx: -52 }, 'even'], ['ox', 4, 5.6, { dx: 144 }, 'even'], ['david', 4.4, 0, { pose: 'plays' }], ['david', 6.4, 0, { pose: 'walks' }], ['david', 7.6, 0, { pose: 'plays' }],
  ] },
  // The oxen stumbled. Uzzah put out his hand, and took hold of the ark. He died there, beside it.
  { verse: '10.6.7', lasts: 10.6, cues: [
    ['floor', 0, 0.4, { up: 1 }], ...music(0, 2, 0.42, 110), ['ox', 1.6, 0.2, { turn: 9, y: 10 }], ['cart', 1.7, 0.25, { turn: -9, y: -4 }], ['ark', 1.7, 0.3, { turn: -16, dx: -78, y: -50 }], ...thump(1.8, 5), ...puff(1, 1.8, 110, 0.26, 1.4), ['uzzah', 1.9, 0, { pose: 'reaches', face: -1 }], ['uzzah', 1.9, 0.3, { dx: 4, z: 0.32 }],
    ['flash', 1.7, 0, { up: 1 }], ['flash', 1.7, 0.9, { show: 1 }], ['world', 2.6, 0, { night: 0.5 }], ['uzzah', 2.62, 0, { pose: 'lies', dx: 10, z: 0.13, face: 1 }], ['ox', 2.62, 0, { turn: 0, y: 0 }], ['cart', 2.62, 0, { turn: 0, y: 0 }], ['ark', 2.62, 0, { turn: 0, dx: -52, y: -54 }], [`david ${ALL} ahio`, 2.62, 0, { pose: 'stands' }], ['david', 2.62, 0, { dx: -128, z: 0.2 }], ['harp', 2.62, 0, { dx: -166, z: 0.46 }], ['drum', 2.62, 0, { dx: 130, z: 0.5, face: -1 }], ['flute', 2.62, 0, { dx: -210, z: 0.5 }], ['bells', 2.62, 0, { dx: 186, z: 0.46, face: -1 }], ['flash', 2.9, 1.6, { show: 0 }], ...NOTES.flatMap((name, i) => [[name, 2.62, 0, { up: 1, show: 1, dx: -120 + i * 48, y: -190 - (i % 3) * 40, size: 1 }], [name, 3.4 + i * 0.12, 1.1, { y: -2, turn: 80 - i * 30 }, 'fall'], [name, 7.4, 0.8, { show: 0 }]]),
    ['sky', 2.62, 0.6, 'storm'], ['david', 5.4, 0, { pose: 'grieves' }], [ALL, 6, 0, { pose: 'kneels' }, 'smooth', 0.3], ['world', 8.6, 1.6, { night: 0.85 }],
  ] },
  // The ark stood three months in the house of Obed-Edom. And the Lord blessed him and all his house.
  { verse: '10.6.11', lasts: 9.4, cues: [
    [`cart ox ahio uzzah david floor ${ALL} ${NOTES.join(' ')}`, 0, 0, { up: 0 }], ['flash', 0, 0, { up: 0 }], ['blessed', 0, 0, { up: 1 }], ['ark', 0, 0, { dx: -64, y: 0, z: 0.4, size: 0.7 }], ['host', 0, 0, { up: 1 }], ['world', 0.1, 0.9, { night: 0.2 }], ['sky', 0.1, 0.8, 'night'], ['sky', 1.4, 0.7, 'day'], ['world', 1.4, 0.7, { night: 0 }], ['blessed/b1', 1.6, 0, { show: 1 }], ['blessed/b1', 1.6, 0.8, { size: 1 }, 'pop'], ['sky', 3.2, 0.7, 'night'], ['world', 3.2, 0.7, { night: 0.24 }], ['blessed/b2', 3.5, 0.4, { show: 1 }], ['sky', 4.6, 0.7, 'day'], ['world', 4.6, 0.7, { night: 0 }],
    ['wife', 4.8, 0.4, { up: 1 }, 'pop'], ['blessed/b3', 5, 0, { show: 1 }], ['blessed/b3', 5, 0.6, { size: 1 }, 'pop'], ['sheep-1', 5.4, 0.3, { up: 1 }, 'pop'], ['sky', 6, 0.7, 'night'], ['world', 6, 0.7, { night: 0.24 }], ['sky', 7.3, 0.7, 'morning'], ['world', 7.3, 0.7, { night: 0 }], ['blessed/b4', 7.5, 0, { show: 1 }], ['blessed/b4', 7.5, 0.5, { size: 1 }, 'pop'], ['lamb-1 lamb-2', 7.7, 0.3, { up: 1 }, 'pop', 0.2], ['lamb-1 lamb-2', 8, 0, { jumps: 5 }],
  ] },
  // David danced with all his might before the Lord. Michal saw him from the window, and despised him in her heart.
  { verse: '10.6.16', lasts: 15, cues: [
    ['blessed ark host wife sheep-1 lamb-1 lamb-2', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'day'], ['altar', 0, 0.4, { up: 1 }], ['borne', 0, 0, { up: 1 }], ['borne', 0, 2.2, { dx: -96 }, 'even'], ['david', 0, 0, { up: 1, dx: -220, z: 0.18, pose: 'goes', face: 1 }], ['david', 0, 2.2, { dx: 12 }, 'even'], ['david', 2.2, 0, { pose: 'bows' }], ['altar', 3.2, 0.4, { size: 0.94 }, 'ring'],
    ['casement dusk michal tie-l tie-r', 3.6, 0.5, { up: 1 }], ['altar', 3.6, 0.4, { up: 0 }], ['borne', 3.8, 9, { dx: 30 }, 'even'], ['harp', 3.6, 0, { up: 1, dx: -210, z: 0.24, face: 1 }], ['drum', 3.6, 0, { up: 1, dx: 220, z: 0.24, face: -1 }], ['flute', 3.6, 0, { up: 1, dx: 270, z: 0.16, face: -1 }], ['bells', 3.6, 0, { up: 1, dx: -270, z: 0.14, face: 1 }], [ALL, 3.6, 0, { pose: 'plays' }], ['harp', 3.8, 0.9, { dx: -116 }], ['drum', 3.8, 0.9, { dx: 112 }], ['flute', 3.8, 1.1, { dx: 146 }], ['bells', 3.8, 1.1, { dx: -146 }], ['drum bells', 4.8, 0, { jumps: 6 }], ...music(4, 13.6, 0.4, 130),
    ...Array.from({ length: 9 }, (_, i) => [['david', 4.4 + i * 1.1, 0, { pose: i % 2 ? 'leaps' : 'dances', face: i % 3 ? 1 : -1 }], ['david', 4.4 + i * 1.1, 0.4, { y: -44, dx: 8 + 30 * Math.sin(i * 2) }, 'out'], ['david', 4.8 + i * 1.1, 0.34, { y: 0 }, 'fall']]).flat(), ['world', 8, 0, { at: 'casement', up: 300 }], ['world', 8.2, 1.4, { zoom: 1.7 }], ['tie-l', 10.4, 1.4, { dx: 82 }], ['tie-r', 10.4, 1.4, { dx: 66 }], ['michal', 10, 0.4, { face: -1 }], ['world', 12, 1.2, { zoom: 1 }],
  ] },
  // They set the ark in the tent David had put up for it. And he gave bread to everyone, men and women alike.
  { verse: '10.6.17', lasts: 9.4, cues: [
    ['casement michal tie-l tie-r dusk', 0, 0.4, { up: 0 }], ['sky', 0, 1, 'gold'], ['tent', 0, 0.5, { up: 1 }, 'pop'], ['borne', 0, 0, { dx: -200, z: 0.5 }], ['borne', 0, 2, { dx: 0, z: 0.56 }, 'even'], ['borne', 2, 0.4, { show: 0 }], ['ark', 2, 0, { up: 1, show: 0, dx: 20, y: -4, z: 0.59, size: 0.9 }], ['ark', 2, 0.5, { show: 1 }], ['tent/glow', 2.2, 0.6, { size: 1.06 }], ['light', 2.2, 0, { up: 1 }], ['light', 2.2, 1.2, { show: 1, y: -430 }], [ALL, 0, 0, { jumps: 0, pose: 'stands' }], ['harp', 0, 0.8, { dx: -150, z: 0.42 }], ['drum', 0, 0.8, { dx: 176, z: 0.44 }], ['flute', 0, 0.8, { dx: 330 }], ['bells', 0, 0.8, { dx: -330 }], ['flute bells', 0.8, 0, { up: 0 }], [ALL, 2.6, 0, { pose: 'kneels' }], ['david', 0, 0, { pose: 'goes', face: 1 }], ['david', 0, 1.6, { dx: -40, z: 0.24 }], ['david', 2.4, 0, { pose: 'bows' }],
    ['david', 4.8, 0, { pose: 'gives' }], ['kid-1 kid-2', 4.6, 0.4, { up: 1 }, 'pop', 0.3], ['david', 5, 0.8, { dx: 30, z: 0.18 }], ['kid-1', 6, 0, { pose: 'eats' }], ['kid-1', 6, 0, { jumps: 5 }], ['david', 6.6, 0.8, { dx: 60, z: 0.22 }], ['kid-2', 7.6, 0, { pose: 'eats' }], ['kid-2', 7.6, 0, { jumps: 5 }], [ALL, 5, 0, { pose: 'stands' }], ['drum', 8, 0, { pose: 'plays' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light/rays').turn = time * 12;
  NOTES.forEach((name, i) => { if (beat !== UZZAH || since < 2.6) of(name).turn += 10 * swing(time, 4, i); });
  if (beat === CART || (beat === UZZAH && since < 1.6)) { const roll = time * 90; of('cart/wheel-1').turn = roll; of('cart/wheel-2').turn = roll; of('ark').y += 1.4 * Math.abs(swing(time, 6)); of('ox').y -= 2 * Math.abs(swing(time, 5)); }
  if (beat === BLESSED) of('blessed/b3').turn = 2 * swing(time, 2);
  if (beat === DANCE) of('michal').turn = since > 10 ? 0 : 1.2 * swing(time, 1.2);
  if (beat === TENT) of('ark').size *= 1 + 0.015 * swing(time, 2);
}
