// Nathan before David, 2 Samuel 11–12, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a window that is lit, and a lamb. The king took the one, and is told of the other.

import { thump } from '../walk-kit.js';

const [ROOF, LETTER, POOR, RICH, MAN, GROUND] = [0, 1, 2, 3, 4, 5];
const ARROWS = ['arrow-1', 'arrow-2', 'arrow-3', 'arrow-4', 'arrow-5', 'arrow-6', 'arrow-7'];
/** What is in Nathan's story stands on the ground that is drawn in it. */
const IN = { z: 0.3, y: -212 };
const told = (dx, dy = 0, more = {}) => ({ dx, y: IN.y + dy, z: IN.z, size: 0.58, ...more });

export const cast = {
  town: { behind: true, over: 0, sharp: 0.7 }, pane: { behind: true, lit: true, over: 3, sharp: 1.2 }, edge: { behind: true, over: 20 },
  david: { is: { walks: 'david.walk', looks: 'david.back', stands: 'david.stand', shows: 'david.point', gives: 'david.give', sits: 'david.throne', angry: 'david.thronepoint', struck: 'david.thronesad', falls: 'david.kneelsad:beard,bare', lies: 'david.sleep:beard,bare', prays: 'david.kneel:beard,bare', lifts: 'david.raise:beard,bare' }, over: 6, shadow: 36 }, servant: { is: 'servant.walk', limbs: false, over: 5, shadow: 30 },
  uriah: { is: { takes: 'uria.reach', walks: 'uria.walk', fights: 'uria.guard+shield', falls: 'uria.sleep' }, over: 7, shadow: 34 }, note: { over: 12, sharp: 1.3 }, rabbah: { behind: true, over: 0, sharp: 0.7 }, 'by-1': { is: { stands: 'soldier.guard+spear', leaves: 'soldier.walk+spear' }, over: 5, shadow: 30 }, 'by-2': { is: { stands: 'soldier2.guard+spear', leaves: 'soldier2.walk+spear' }, over: 5, shadow: 30 }, ...Object.fromEntries(ARROWS.map((name, i) => [name, { ...(i ? { like: 'arrow-1' } : { is: 'arrow' }), over: 14 }])),
  nathan: { is: { walks: 'natan.walk', tells: 'natan.talk', stands: 'natan.stand', points: 'natan.point' }, over: 8, shadow: 34 }, cedar: { is: 'davidic-covenant/cedar', behind: true, over: -4, sharp: 0.6, travels: 40 }, fable: { over: 30 },
  hut: { over: 31 }, poor: { is: { sits: 'man3.sit+lamb', cares: 'man3.sit', weeps: 'man3.sitsad' }, over: 34 }, 'kid-1': { is: 'child3.sit', limbs: false, over: 33 }, 'kid-2': { is: 'girl.sit', limbs: false, over: 33 }, lamb: { is: 'a-lambstand', over: 35 }, beaker: { over: 36 },
  villa: { over: 31 }, flock: { is: 'a-flock', over: 32 }, rich: { is: { stands: 'rich.stand', takes: 'rich.reach', king: 'david.stand', kingtakes: 'david.reach' }, over: 36 }, guest: { is: 'man6.staff+staff', limbs: false, over: 33 }, dish: { over: 38 }, 'pane-2': { like: 'pane', over: 37 }, 'note-2': { like: 'note', over: 38 }, crown: { is: 'crown', over: 9 },
  cradle: { is: 'abraham-covenant/cradle-1', over: 5, shadow: 40 }, lamp: { is: 'samuel-called/lamp-1', lit: 'glow flame', over: 4 }, light: { is: 'fall/light', over: 2, lit: true, sharp: 0.7 },
};

export const first = {
  town: { dx: -54, y: 128, z: 0.86 }, pane: { dx: -53, y: 9, z: 0.85 }, edge: { z: 0.12 }, david: { dx: 210, z: 0.2, pose: 'walks', face: -1 }, servant: { dx: 160, z: 0.16, face: -1 }, uriah: { dx: 230, z: 0.26, pose: 'walks', face: -1 }, note: { dx: 0, y: -84, z: 0.2, size: 0.8, show: 0 },
  rabbah: { z: 0.9 }, 'by-1': { dx: -92, z: 0.34 }, 'by-2': { dx: 92, z: 0.34, face: -1 }, ...Object.fromEntries(ARROWS.map((name, i) => [name, { dx: -90 + i * 30 + 60, y: -520, z: 0.24 + (i % 3) * 0.05, size: 0.8, turn: 112, show: 0 }])), nathan: { dx: -230, z: 0.2, pose: 'walks' }, cedar: { dx: 30, z: 0.6 }, fable: { dx: 0, y: -108, z: 0.31, size: 0.1 },
  hut: told(-110, -8, { size: 1.2 }), poor: told(-46, 6, { size: 0.94 }), 'kid-1': told(-100, 18, { size: 0.8 }), 'kid-2': told(6, 18, { size: 0.8, face: -1 }), lamb: told(-10, 16, { size: 1.1 }), beaker: told(-6, -22, { size: 1.3, show: 0 }), villa: told(98, -12, { size: 1.2 }), flock: told(112, 16, { size: 0.8, face: -1 }), rich: told(54, 8, { size: 0.94, face: -1 }), guest: told(130, 16, { size: 0.84, face: -1 }), dish: told(92, -16, { size: 1.2 }),
  'pane-2': told(104, -84, { size: 1, show: 0 }), 'note-2': told(104, 4, { size: 1.2, show: 0 }), crown: { dx: 60, y: -160, z: 0.2, show: 0 }, cradle: { dx: 74, z: 0.3 }, 'cradle/star': { show: 0 }, lamp: { dx: 126, z: 0.4, size: 0.8 }, light: { dx: -40, y: -540, z: 0.4, size: 0.5, show: 0 }, world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // One evening David walked on the roof of the palace. From there he saw a woman bathing.
  { verse: '10.11.2', lasts: 11, cues: [
    ['town edge', 0, 0.4, { up: 1 }], ['pane', 0, 0, { up: 1 }], ['world', 0, 0, { night: 0.2 }], ['david', 0.2, 0, { up: 1 }], ['david', 0.2, 3, { dx: 92 }, 'even'], ['sky', 0.6, 2, 'starry'], ['world', 0.6, 2, { night: 0.36 }], ['david', 3.2, 0, { pose: 'looks', face: 1 }], ['world', 3.4, 0, { at: 'pane', up: 40 }], ['world', 3.6, 2.4, { zoom: 1.5 }], ['world', 6.6, 0.8, { zoom: 1 }], ['david', 7, 0, { pose: 'shows', face: -1 }], ['servant', 7.2, 0, { up: 1 }], ['servant', 7.2, 2.2, { dx: -230 }, 'even'], ['servant', 9.4, 0, { up: 0 }], ['pane/shade', 9, 0.4, { show: 0 }], ['pane', 9.6, 0.7, { show: 0 }], ['david', 9.8, 0, { pose: 'walks', face: 1 }], ['david', 9.8, 1.2, { dx: 200 }, 'even'], ['world', 9.8, 1, { night: 0.8 }],
  ] },
  // He wrote a letter, and sent it with Uriah himself: «Set Uriah in the front, where the fighting is hardest.»
  { verse: '10.11.15', lasts: 11.4, cues: [
    ['town edge', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'morning'], ['world', 0, 0.8, { night: 0 }], ['cedar', 0, 0.3, { up: 1 }], ['david', 0, 0, { dx: 84, z: 0.26, pose: 'gives', face: -1 }], ['uriah', 0.2, 0, { up: 1, dx: -230, face: 1 }], ['uriah', 0.2, 1.1, { dx: -20 }, 'even'], ['note', 0.8, 0, { up: 1, show: 1, dx: 34, y: -88 }], ['uriah', 1.4, 0, { pose: 'takes' }], ['note', 1.7, 0.6, { dx: 22 }], ['uriah', 2.8, 0, { pose: 'walks', face: -1 }], ['note', 2.8, 0.3, { dx: -44, y: -66 }], ['uriah', 3, 1.2, { dx: -200 }, 'even'], ['note', 3, 1.2, { dx: -224 }, 'even'],
    ['cedar david', 4.2, 0.4, { up: 0 }], ['rabbah', 4.2, 0.4, { up: 1 }], ['sky', 4.2, 0.7, 'red'], ['uriah', 4.4, 0, { dx: 0, z: 0.28, pose: 'fights', face: 1 }], ['note', 4.4, 0, { show: 0 }], ['by-1 by-2', 4.4, 0.3, { up: 1 }], ['by-1', 5.8, 0, { pose: 'leaves', face: -1 }], ['by-1', 5.8, 1.2, { dx: -260 }, 'even'], ['by-1 by-2', 6.8, 0.6, { show: 0 }], ['by-2', 6.1, 0, { pose: 'leaves', face: 1 }], ['by-2', 6.1, 1.2, { dx: 260 }, 'even'], ['uriah', 6.8, 0, { face: -1 }], ['uriah', 7.2, 0, { face: 1 }], [ARROWS.join(' '), 7.4, 0, { up: 1, show: 1 }, 'smooth', 0.07], ...ARROWS.map((name, i) => [name, 7.4 + i * 0.07, 0.6, { dx: -90 + i * 30, y: -30 - (i % 3) * 8 }, 'even']), ['world', 7.8, 0.5, { night: 0.95 }], ['uriah', 8.4, 0, { pose: 'falls' }], ['note', 8.4, 0, { show: 1, dx: 66, y: -4, z: 0.2 }], ['world', 9, 1, { night: 0.55 }],
  ] },
  // Nathan came to him and said: «There were two men in a town. The poor one had nothing but a little lamb.»
  { verse: '10.12.3', lasts: 12, cues: [
    [`uriah rabbah note by-1 by-2 ${ARROWS.join(' ')}`, 0, 0.3, { up: 0 }], ['cedar', 0, 0.4, { up: 1 }], ['sky', 0, 0.8, 'dusk'], ['world', 0, 0.8, { night: 0.1 }], ['david', 0.1, 0.4, { up: 1, dx: 76, z: 0.44, pose: 'sits', face: 1 }], ['nathan', 0.4, 0, { up: 1 }], ['nathan', 0.4, 1.6, { dx: -100 }, 'even'], ['nathan', 2, 0, { pose: 'tells' }], ['fable', 2.4, 0, { up: 1 }], ['fable', 2.4, 0.5, { size: 0.98 }, 'pop'], ['fable', 2.4, 0.5, { y: -190 }],
    ['hut poor kid-1 kid-2', 3, 0.3, { up: 1 }, 'pop', 0.14], ['poor', 3, 0, { pose: 'cares' }], ['lamb', 3.8, 0.3, { up: 1 }, 'pop'], ['lamb', 4.2, 0, { jumps: 6 }], ['lamb', 5.6, 0, { jumps: 0, face: -1 }], ['beaker', 5.4, 0, { up: 1, show: 1 }], ['beaker', 6, 0.4, { turn: 40 }], ['lamb', 6, 0.3, { y: IN.y + 8 }], ['beaker', 7.6, 0.3, { turn: 0 }], ['beaker', 8, 0.3, { show: 0 }], ['lamb', 8.6, 0.4, { dx: -40, y: IN.y - 8 }], ['lamb', 9, 0.2, { show: 0 }], ['poor', 9, 0, { pose: 'sits' }], ['kid-1 kid-2', 9.4, 0, { sways: 5 }],
  ] },
  // «A guest came to the rich man. He would not take one of his own. He took the poor man's lamb.»
  { verse: '10.12.4', lasts: 11, cues: [
    ['kid-1 kid-2', 0, 0, { sways: 0 }], ['kid-2', 0, 0.3, { up: 0 }], ['villa', 0.2, 0.4, { up: 1 }, 'pop'], ['flock', 0.7, 0.4, { up: 1 }, 'pop'], ['rich', 1.1, 0.4, { up: 1 }, 'pop'], ['guest', 1.9, 0.4, { up: 1 }, 'pop'], ['rich', 2.6, 0, { face: 1 }], ['rich', 3.6, 0, { face: -1 }], ['rich', 4.4, 0.6, { dx: 20 }], ['rich', 5, 0, { pose: 'takes' }], ['lamb', 5.6, 0, { show: 1, dx: -30, y: IN.y - 8, z: 0.29 }], ['poor', 5.6, 0, { pose: 'weeps' }], ['lamb', 5.7, 0.8, { dx: 34, y: IN.y - 44 }], ['rich', 6.5, 0, { pose: 'stands', face: 1 }], ['rich lamb', 6.6, 0.9, { dx: 66 }], ['flock', 7.4, 0.3, { up: 0 }], ['lamb', 7.6, 0.3, { show: 0 }], ['dish', 8, 0.4, { up: 1 }, 'pop'], ['guest', 8.2, 0, { jumps: 4 }], ['guest', 9.6, 0, { jumps: 0 }],
  ] },
  // «The man who did this deserves to die!» «You are that man.»
  { verse: '10.12.7', lasts: 11, cues: [
    ['david', 0.2, 0, { pose: 'angry', face: -1 }], ...thump(0.3, 5), ['david', 0.2, 0.2, { size: 1.14 }], ['david', 0.5, 0.4, { size: 1.06 }], ['nathan', 2, 0, { pose: 'stands' }], ['nathan', 3.4, 0, { pose: 'points' }], ...thump(3.4, 3), ['rich', 3.6, 0.15, { size: 1.12 }], ['rich', 3.75, 0.3, { size: 1.02 }], ['rich', 3.6, 0, { pose: 'king', face: -1 }], ['guest dish villa', 4.4, 0.4, { show: 0 }], ['pane-2', 4.8, 0, { up: 1 }], ['pane-2', 4.9, 0.6, { show: 1 }], ['note-2', 5.8, 0, { up: 1 }], ['note-2', 5.8, 0.5, { show: 1 }], ['world', 4.6, 2, { night: 0.44 }], ['david', 6.8, 0, { pose: 'struck' }], ['david', 6.8, 0.6, { size: 0.94 }], ['nathan', 8, 0, { pose: 'stands' }],
  ] },
  // «I have sinned against the Lord.» He lay on the ground for the child, night after night.
  { verse: '10.12.16', lasts: 14.4, cues: [
    ['fable hut poor kid-1 kid-2 lamb beaker villa flock rich guest dish pane-2 note-2', 0, 0.4, { up: 0 }], ['david', 0.5, 0, { pose: 'falls', size: 1 }], ['david', 0.5, 0.5, { dx: 6, z: 0.26 }], ['crown', 0.5, 0, { up: 1, show: 1, dx: 40, y: -70 }], ['crown', 0.6, 0.5, { y: -2, dx: 62, turn: 100 }, 'fall'], ['light', 1.4, 0, { up: 1, dx: 0 }], ['light', 1.4, 1.4, { show: 0.8, y: -430 }], ['nathan', 2.6, 0, { pose: 'walks', face: -1 }], ['nathan', 2.6, 1.6, { dx: -250 }, 'even'], ['nathan', 4.2, 0, { up: 0 }], ['light', 3.6, 1, { show: 0 }], ['crown', 3.6, 0.4, { show: 0 }],
    ['cradle lamp', 4.2, 0.4, { up: 1 }], ['sky', 4.2, 0.8, 'starry'], ['david', 4.8, 0, { pose: 'lies' }], ['david', 4.8, 0.4, { dx: -34 }], ['sky', 6, 0.7, 'dusk'], ['sky', 7.2, 0.7, 'starry'], ['lamp/glow', 5, 4, { size: 0.4 }], ['lamp/flame', 5, 4, { size: 0.5 }], ['lamp/glow lamp/flame', 9.2, 0.6, { show: 0 }], ['cradle/child', 9.2, 0.6, { show: 0 }], ['world', 9.2, 0.8, { night: 0.7 }], ['david', 10.8, 0, { pose: 'prays' }], ['light', 11, 0, { dx: -30, y: -470 }], ['light', 11, 1.6, { show: 1, y: -410 }], ['sky', 11.2, 1.8, 'sunrise'], ['world', 11.2, 1.8, { night: 0.06 }], ['david', 12.6, 0, { pose: 'lifts' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('light/rays').turn = time * 12;
  if (beat === ROOF) { of('pane/shade').turn = 3 * swing(time, 1.6); of('pane/linen').wide = 1 + 0.02 * swing(time, 2.2); }
  if (beat === LETTER) ARROWS.forEach((name) => { of(name).turn += 2 * swing(time, 20); });
  if (beat === POOR || beat === RICH || beat === MAN) of('fable').turn = 0.4 * swing(time, 1.3);
  if (beat === GROUND) of('lamp/flame').wide = 1 + 0.14 * swing(time, 7);
}
