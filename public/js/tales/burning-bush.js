// The burning bush, Exodus 3:1–4:20, as it is told at its stop on the walk (docs/claude/vandring.md):
// a fire that eats nothing, and what can be seen in it: a people that God has heard. The staff is
// there from the first picture. It is only a staff, until it has been thrown on the ground.

import { goes, puff } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [TURNS, HOLY, FIRE, STAFF, GOES] = [0, 1, 2, 3, 4];
const FLOCK = ['sheep-1', 'goat', 'sheep-2', 'lamb'];
const FLAMES = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `bush/f${n}`);
const TALL = FLAMES.slice(0, 5).join(' ');

export const cast = {
  horeb: { behind: true, sharp: 0.7 }, desert: { behind: true, sharp: 0.7 }, glow: { sharp: 0.5 }, holy: { over: -1, sharp: 0.6 },
  blaze: { over: 1, sharp: 0.8 }, bush: { over: 2, sharp: 1.3 }, egypt: { over: 3 }, canaan: { over: 3 }, ray: { over: 4, sharp: 0.5 }, leaf: { over: 5 },
  moses: { is: { goes: 'moses.staff+staff', walks: 'moses.walk', answers: 'moses.heart', bows: 'moses.bow', kneels: 'moses.kneel', me: 'moses.preach', holds: 'moses.guard+staff', throws: 'moses.give', runs: 'moses.run', looks: 'moses.stand', bends: 'moses.bend', lifts: 'moses.one+staff' }, over: 4, shadow: 32 },
  sandals: { over: 3 }, rod: { over: 5 }, snake: { over: 5, sharp: 1.3 }, spark: { over: 8 },
  'sheep-1': { is: 'sheep', over: 3, shadow: 30 }, 'sheep-2': { like: 'sheep-1', over: 3 }, lamb: { like: 'sheep-1', over: 4 }, goat: { is: 'goat', over: 3, shadow: 30 },
  sippora: { is: 'sippora.ride:mantle^donkey', over: 3, shadow: 40 }, 'son-1': { is: 'child.childrun', limbs: false, over: 3 }, 'son-2': { is: 'child2.childrun', limbs: false, over: 3 },
  'dust-1': { is: 'david-goliath/dust-1', over: 12 },
};

export const first = {
  horeb: { x: 24, z: 1.35 }, desert: { z: 0.6 }, glow: { z: 0.38, y: -84, show: 0, size: 0.4 }, holy: { z: 0.36, y: 4 }, 'holy/h1': { show: 0, size: 0.3 }, 'holy/h2': { show: 0, size: 0.3 }, 'holy/h3': { show: 0, size: 0.3 },
  bush: { z: 0.36 }, ...Object.fromEntries(FLAMES.map((name) => [name, { size: 0 }])), 'bush/core': { size: 0 }, blaze: { z: 0.4, y: 10, size: 0.2, show: 0 }, egypt: { z: 0.38, y: -106, size: 0.86, show: 0 }, canaan: { z: 0.38, y: -102, size: 0.86, show: 0 }, ray: { z: 0.37, y: -100, show: 0 }, leaf: { z: 0.3, size: 0.9 },
  moses: { x: -196, z: 0.14, pose: 'goes' }, sandals: { x: 96, dx: 26, z: 0.03, size: 0.9 }, rod: { x: 96, dx: 84, z: 0.17, turn: 86, y: -4 }, snake: { x: 46, z: 0.14 }, spark: { z: 0.12, show: 0, size: 0.3 },
  'sheep-1': { x: -262, z: 0.2 }, goat: { x: -300, z: 0.1, size: 1.1 }, 'sheep-2': { x: -346, z: 0.24 }, lamb: { x: -392, z: 0.16, size: 0.68 },
  sippora: { x: -270, z: 0.2 }, 'son-1': { x: -330, z: 0.16 }, 'son-2': { x: -372, z: 0.24 },
  world: { far: 0 },
  sky: { is: 'dusk' },
};

export const beats = [
  // One more evening with the sheep. He is past it when it catches fire.
  { verse: '2.3.2', lasts: 7.4, cues: [
    ['desert', 0, 0.6, { up: 1 }], ['horeb', 0.1, 1, { up: 1 }], ['bush', 0.4, 0.5, { up: 1 }, 'pop'], [`moses ${FLOCK.join(' ')}`, 0.3, 0, { up: 1 }],
    ['moses', 0.5, 3.6, { x: 136 }, 'even'], ['sheep-1', 0.5, 3.6, { x: 74 }, 'even'], ['goat', 0.5, 3.7, { x: 30 }, 'even'], ['sheep-2', 0.5, 3.6, { x: -30 }, 'even'], ['lamb', 0.5, 3.7, { x: -84 }, 'even'], [FLOCK.join(' '), 0.5, 0, { jumps: 4 }], [FLOCK.join(' '), 4.1, 0, { jumps: 0 }],
    ['glow holy', 3, 0, { up: 1 }], ['bush/f5 bush/f3 bush/f1 bush/f4 bush/f2', 3.3, 0.5, { size: 1 }, 'pop', 0.14], ['bush/f7 bush/f8 bush/f6 bush/f9', 3.9, 0.4, { size: 1 }, 'pop', 0.12], ['bush/core', 4.2, 1, { size: 1 }], ['glow', 3.3, 1.6, { show: 0.8, size: 0.8 }],
    ['sky', 3.4, 2, 'evening'], ['lamb', 4.4, 0.16, { y: -14 }, 'out'], ['lamb', 4.56, 0.16, { y: 0 }, 'fall'], ['sheep-2', 4.6, 0, { face: 1 }], ['goat', 4.9, 0, { face: -1 }], ['sheep-1', 5.1, 0, { face: -1 }], ['moses', 5.5, 0, { face: -1 }],
    ['world', 0, 0, { at: 'bush', up: 60 }], ['world', 4.6, 2.8, { zoom: 1.12 }],
  ] },
  // The leaves are green.
  { verse: '2.3.5', lasts: 8.2, cues: [
    ['world', 0, 2.4, { zoom: 1.28 }], ...goes('moses', 0.3, 1.3, { x: 92 }, 'goes', 'goes'), ['sheep-1', 0.4, 1, { x: 178, z: 0.34 }], ['goat', 0.2, 1.2, { x: -128, z: 0.2 }], ['goat', 1.5, 0, { face: 1 }], ['sheep-2', 0.4, 1.2, { x: -160, z: 0.42 }], ['lamb', 0.6, 1.4, { x: -46, z: 0.24 }, 'even'], ['lamb', 0.6, 0, { jumps: 5 }], ['lamb', 2, 0, { jumps: 0 }],
    ['leaf', 1.2, 0, { up: 1, x: 0, dx: -30, y: -112 }], ['leaf', 1.25, 1.7, { dx: -16, y: 4 }, 'even'], ['lamb', 3.1, 0.3, { turn: 12 }], ['leaf', 3.4, 0.1, { show: 0 }], ['lamb', 3.6, 0.3, { turn: 0 }],
    // Come no closer.
    ['bush/core', 3.4, 0.8, { size: 1.24 }, 'pop'], ['glow', 3.4, 1, { show: 1, size: 1 }], ['holy/h1 holy/h2 holy/h3', 3.5, 0.9, { show: 1, size: 1 }, 'out', 0.24], ['moses', 3.8, 0, { pose: 'answers' }], ['moses', 3.8, 0.3, { x: 102 }],
    ['moses', 4.8, 0.14, { y: -10 }, 'out'], ['sandals', 4.92, 0, { up: 1 }], ['moses', 4.94, 0.14, { y: 0 }, 'fall'], ['rod', 5, 0, { up: 1 }], ['moses', 5.5, 0, { pose: 'kneels', x: 96 }], ['moses', 6.4, 0, { pose: 'bows' }],
    ['sky', 3.4, 2, 'night'],
  ] },
  // I have seen, I have heard, and I have come down.
  { verse: '2.3.7', lasts: 9.6, cues: [
    ['world', 0, 1.2, { zoom: 1 }], ['blaze', 0.1, 0, { up: 1, show: 1 }], ['blaze', 0.12, 1.4, { size: 1.15 }, 'pop'], [TALL, 0.4, 0.5, { size: 0.3 }], ['bush/core', 0.4, 0.5, { size: 0.5 }], ['glow', 0.2, 1.4, { size: 1.5, y: -190 }], ['moses', 1, 0, { pose: 'kneels' }], ['sky', 0, 1.2, 'starry'],
    ['egypt', 1.2, 0, { up: 1 }], ['egypt', 1.3, 0.7, { show: 1 }],
    ['ray', 4.2, 0, { up: 1 }], ['ray', 4.3, 0.8, { show: 1 }], ['egypt', 5, 0.7, { show: 0 }], ['canaan', 4.9, 0, { up: 1 }], ['canaan', 5.2, 0.8, { show: 1 }], ['canaan/sun', 5, 0, { size: 0.4 }], ['canaan/sun', 5.3, 1, { size: 1 }, 'pop'], ['ray', 5.9, 0.9, { show: 0 }],
    // Who, me?
    ['moses', 6.7, 0, { pose: 'me', x: 112, face: 1 }], ['moses', 7.9, 0, { face: -1, pose: 'answers' }],
    ['canaan', 8.3, 0.5, { show: 0 }], ['blaze', 8.4, 1, { size: 0.24 }], ['blaze', 9.2, 0.3, { show: 0 }], [TALL, 8.8, 0.6, { size: 1 }], ['bush/core', 8.8, 0.6, { size: 1.1 }], ['glow', 8.4, 1.1, { size: 1, y: -84 }],
  ] },
  // What is that in your hand?
  { verse: '2.4.3', lasts: 8.4, cues: [
    ['moses', 0.2, 0, { pose: 'holds' }], ['rod', 0.2, 0, { up: 0 }], ['bush/core', 0.5, 0.4, { size: 1.3 }, 'pop'], ['bush/core', 1, 0.5, { size: 1.05 }], ['world', 0.2, 1.4, { zoom: 1.1 }],
    ['moses', 1.3, 0, { pose: 'throws' }], ['rod', 1.3, 0, { up: 1, show: 1, x: 96, dx: -50, y: -34, z: 0.14, turn: 6 }], ['rod', 1.32, 0.5, { x: 40, dx: 66, y: -4, turn: -86 }, 'fall'], ...puff(1, 1.75, 46, 0.13, 0.6, 0.7),
    ['rod', 2.1, 0.12, { show: 0 }], ['snake', 2.05, 0, { up: 1, size: 0.4 }], ['snake', 2.06, 0.4, { size: 1 }, 'pop'],
    // He runs. So do they.
    ['moses', 2.4, 0, { pose: 'runs', face: 1 }], ['moses', 2.4, 0.7, { x: 206, z: 0.22 }, 'even'], ['sheep-1', 2.5, 0.6, { x: 236 }, 'even'], ['lamb', 2.4, 0.5, { x: -150, y: 0 }, 'even'], ['lamb', 2.4, 0, { jumps: 26, face: -1 }], ['lamb', 2.9, 0, { jumps: 0, face: 1 }], ['goat', 2.5, 0.5, { x: -196 }, 'even'], ['goat', 2.5, 0, { jumps: 12, face: -1 }], ['goat', 3, 0, { jumps: 0, face: 1 }],
    ['moses', 3.1, 0, { pose: 'looks', face: -1 }], ['snake', 2.9, 1.1, { x: -14 }, 'even'], ['snake', 4.1, 1.2, { x: 40 }, 'even'],
    // By the tail.
    ...goes('moses', 4.3, 1.3, { x: 40, dx: 82, z: 0.13 }, 'bends', 'walks'), ['spark', 6.1, 0, { up: 1, x: 40, dx: 54, y: -30, size: 0.3, show: 0 }], ['spark', 6.15, 0.3, { show: 1, size: 1.4 }, 'out'], ['snake', 6.2, 0.14, { size: 0.3, show: 0 }], ['rod', 6.2, 0, { up: 1, show: 1, x: 40, y: -6, dx: 52, turn: -78 }], ['rod', 6.22, 0.34, { turn: -4, y: -20 }, 'pop'],
    ['rod', 6.6, 0, { up: 0 }], ['moses', 6.6, 0, { pose: 'lifts', face: -1 }], ['spark', 6.6, 0.5, { dx: 40, y: -226, size: 0.9 }], ['sky', 6.4, 2, 'night'],
  ] },
  // And he took the staff of God in his hand.
  { verse: '2.4.20', lasts: 6.4, cues: [
    ['world', 0, 1, { zoom: 1 }], ['sky', 0, 1.6, 'dawn'], ['sky', 2.6, 2.4, 'morning'], ['spark', 0, 0.5, { size: 0.6 }],
    [FLAMES.join(' '), 0.2, 0.7, { size: 0 }, 'smooth', 0.09], ['bush/core', 1, 0.6, { size: 0 }], ['glow', 0.4, 1.4, { show: 0, size: 0.4 }], ['holy/h1 holy/h2 holy/h3', 0.2, 0.8, { show: 0 }], ['sandals', 0.4, 0.2, { show: 0 }],
    ['sippora son-1 son-2', 0.2, 0, { up: 1 }], ['sippora', 0.3, 1.9, { x: 60 }, 'even'], ['son-1', 0.3, 1.9, { x: 4 }, 'even'], ['son-2', 0.3, 1.9, { x: -44 }, 'even'], ['son-1 son-2', 0.3, 0, { jumps: 7 }], ['sippora', 0.3, 0, { jumps: 2 }],
    ['moses', 1, 0, { pose: 'goes', face: 1 }], ['sheep-1 goat sheep-2', 0.8, 0, { face: 1, jumps: 4 }], ['goat', 0.8, 1.6, { x: -96 }, 'even'], ['sheep-2', 0.8, 1.6, { x: -110 }, 'even'],
    // On into the morning, all of them but one.
    ['moses', 1.5, 2.9, { x: 640, z: 0.4 }, 'even'], ['spark', 1, 0.4, { dx: 110, y: -152, size: 0.42 }], ['sheep-1', 1.2, 2.6, { x: 690, z: 0.44 }, 'even'], ['sippora', 2.2, 2.9, { x: 640, z: 0.36 }, 'even'], ['son-1', 2.2, 2.9, { x: 590, z: 0.3 }, 'even'], ['son-2', 2.2, 2.9, { x: 560, z: 0.38 }, 'even'], ['goat', 2.4, 3, { x: 580, z: 0.34 }, 'even'], ['sheep-2', 2.4, 3, { x: 550, z: 0.42 }, 'even'],
    ['lamb', 0.6, 1.2, { x: -58, z: 0.26 }], ['lamb', 2.4, 0.3, { turn: -10 }], ['lamb', 3.6, 0.2, { turn: 0 }], ['lamb', 4.1, 0, { jumps: 24 }], ['lamb', 4.1, 2, { x: 560, z: 0.3 }, 'even'],
    ['world', 1.4, 4.6, { zoom: 1.14 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  FLAMES.forEach((name, i) => {
    const it = of(name);
    it.size *= 1 + 0.09 * swing(time, 5.2 + i * 0.7, i * 1.7);
    it.wide *= 1 + 0.08 * swing(time, 4.1 + i * 0.5, i);
    it.turn += 4.5 * swing(time, 2.6 + i * 0.35, i * 2.1);
  });
  of('bush/core').size *= 1 + 0.05 * swing(time, 2.4);
  of('bush/leaves').turn += 1 * swing(time, 1.7);
  of('glow').size *= 1 + 0.03 * swing(time, 2.1);
  if (beat === FIRE) {
    ['outer', 'mid', 'inner', 'heart'].forEach((name, i) => Object.assign(of(`blaze/${name}`), { size: 1 + (0.022 - i * 0.004) * swing(time, 3.4 + i * 0.6, i), turn: (1.6 - i * 0.35) * swing(time, 2 + i * 0.4, i * 1.4), wide: 1 + 0.02 * swing(time, 4.3, i) }));
    // Up the ramp with their bricks, and there is always one more.
    ['c1', 'c2', 'c3'].forEach((name, i) => {
      const t = (time * 0.11 + i / 3) % 1;
      const x = -104 + 176 * t;
      const it = of(`egypt/${name}`);
      Object.assign(it, { x: x - [-84, -26, 32][i], y: -88 - (x + 104) * 0.226 - [-92, -105, -118][i] - 2.4 * Math.abs(swing(time, 5, i)), show: Math.min(t / 0.1, (1 - t) / 0.1, 1) });
    });
    ['w1', 'w2', 'w3', 'w4'].forEach((name, i) => { const it = of(`canaan/${name}`); it.x += 4.6 * Math.max(since - 5.2, 0); it.y -= 3 * Math.abs(swing(time, 5.4, i * 1.3)); });
  }
  if (beat === HOLY) of('leaf').turn = 40 * swing(time, 4), of('leaf').dx += 12 * swing(time, 4, 1);
  if (beat === STAFF) {
    // It winds from the head and back, and lifts its head to see.
    const on = of('snake');
    on.face = -1;
    const wave = (i) => 7.5 * swing(time, 7, -i * 0.95) * Math.min(1, 0.35 + i * 0.2);
    Object.assign(of('snake/head'), { x: 58, y: -26 + 3 * swing(time, 3), turn: 4 * swing(time, 3) });
    for (let i = 0; i < 8; i += 1) Object.assign(of(`snake/s${i}`), { x: 44 - i * 16, y: i === 0 ? -17 : -9 + wave(i) * 0.6, turn: i === 0 ? -38 : 12 * swing(time, 7, -i * 0.95 + 1.5) });
  }
  if (beat === STAFF || beat === GOES) of('spark').size *= 1 + 0.08 * swing(time, 5);
  if (beat === GOES && since > 1.5) Object.assign(of('spark'), { x: of('moses').x, dx: of('moses').dx + 28, z: of('moses').z });
}
