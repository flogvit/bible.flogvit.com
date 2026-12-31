// Pompey in Jerusalem, 63 BC, as it is told at its stop on the walk (docs/claude/vandring.md). The Bible has no verse for it.
// What goes through it is a curtain. He has conquered everything there is, and wants to see their god. There is nothing to see.

import { DUST, puff, thump } from '../walk-kit.js';

const [SIEGE, EMPTY] = [0, 1];

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], legion: { over: 9, sharp: 1 }, aquila: { over: 8 }, 'aquila-2': { like: 'aquila', over: 8 }, rampart: { is: 'nehemiah-walls/rampart', behind: true, over: 0 }, port: { is: 'nehemiah-walls/port', behind: true, over: 1 }, house: { is: 'temple-dedication/house', behind: true, over: -2, lit: 'glow' }, tower: { is: 'x-siegetower', behind: true, over: 2, limbs: false }, altar: { is: 'x-altarplain', behind: true, over: 1, limbs: false }, smoke: { is: 'jerusalem-falls/reek', behind: true, over: 0 }, priest: { is: { serves: 'priest.give+bowl', prays: 'priest.raise' }, over: 1, shadow: 26 }, 'boulder-1': { is: 'jerusalem-falls/boulder-1', over: 4 }, 'boulder-2': { like: 'boulder-1', over: 4 },
  bare: { behind: true, over: -4, lit: 'shaft', travels: 60 }, 'veil-l': { is: 'temple-dedication/veil-l', over: 6 }, 'veil-r': { is: 'temple-dedication/veil-r', over: 6 }, candle: { is: 'haggai-zechariah/candle', over: 10, lit: true, limbs: false }, bread: { is: 'x-showbread', over: 10, limbs: false }, pompey: { is: { walks: 'captain.walk:red/purple,young,mantle', reaches: 'captain.reach:red/purple,young,mantle', looks: 'captain.back:red/purple,young,mantle', stands: 'captain.stand:red/purple,young,mantle', shrugs: 'captain.talk:red/purple,young,mantle' }, over: 12, shadow: 36 }, pompeyin: { like: 'pompey', limbs: true, over: 2, shadow: 36 }, 'guard-1': { is: 'roman.guard+spear', limbs: false, over: 12, shadow: 32 }, 'guard-2': { is: 'roman2.guard+spear', limbs: false, over: 12, shadow: 32 },
};

export const first = {
  legion: { y: 240, z: 0.1 }, aquila: { dx: -96, y: 260, z: 0.2 }, 'aquila-2': { dx: 110, y: 260, z: 0.24 }, rampart: { z: 0.8, size: 1.24 }, 'rampart/rubble': { y: 6 }, port: { dx: 0, z: 0.79, size: 1.18 }, 'port/burnt': { show: 0 }, house: { dx: 0, y: -196, z: 1.1, size: 1.1 }, 'house/jachin': { show: 0 }, 'house/boaz': { show: 0 }, tower: { dx: 190, y: 0, z: 0.7, size: 2.2 }, altar: { dx: -118, y: -196, z: 0.98, size: 1.5 }, smoke: { dx: -118, y: -240, z: 1, size: 0.5 }, priest: { dx: -170, y: -196, z: 0.96, size: 1.1, pose: 'serves' }, 'boulder-1': { dx: 90, y: -60, z: 0.5, show: 0 }, 'boulder-2': { dx: 120, y: -80, z: 0.5, show: 0 },
  bare: { z: 0.96 }, 'bare/shaft': { show: 0 }, 'veil-l': { dx: -2, z: 0.44 }, 'veil-r': { dx: 2, z: 0.44 }, candle: { dx: -128, z: 0.34, size: 0.66 }, bread: { dx: 128, z: 0.34, size: 1.1 }, pompey: { dx: 330, z: 0.22, face: -1, pose: 'walks' }, pompeyin: { dx: 6, z: 0.5, pose: 'looks', show: 0 }, 'guard-1': { dx: -340, z: 0.18 }, 'guard-2': { dx: 390, z: 0.18, face: -1 }, world: { far: 0 }, sky: { is: 'silent' },
};

export const beats = [
  // Three months. While the stones flew, the priests went on with the morning offering.
  { lasts: 13, cues: [
    ['house rampart port', 0, 0.4, { up: 1 }], ['altar priest', 0.1, 0.4, { up: 1 }], ['smoke', 0.4, 0, { up: 1, show: 0 }], ['smoke', 0.4, 1.4, { show: 0.8 }], ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`rampart/s${n}`, 0, 0, { show: 1 }]), ['legion aquila aquila-2', 1.4, 0, { up: 1 }], ['legion', 1.4, 2.4, { y: 30 }, 'out'], ['aquila', 1.8, 2, { y: 20 }, 'out'], ['aquila-2', 2.2, 2, { y: 20 }, 'out'], ['sky', 2, 1.2, 'morning'], ['tower', 3.6, 0, { up: 1, dx: 420 }], ['tower', 3.6, 2.4, { dx: 176 }, 'even'], ['priest', 5, 0, { pose: 'prays' }],
    ...thump(6.4, 5), ['boulder-1 boulder-2', 6.4, 0, { up: 1, show: 1 }], ['boulder-1', 6.4, 0.7, { dx: 20, z: 0.3 }, 'even'], ['boulder-1', 6.4, 0.7, { y: 0, turn: 190 }, 'fall'], ['boulder-2', 6.5, 0.8, { dx: 170, z: 0.3 }, 'even'], ['boulder-2', 6.5, 0.8, { y: 0, turn: -160 }, 'fall'], ['priest', 6.8, 0, { pose: 'serves' }], ...thump(8, 7), ['rampart/s5', 8, 0.7, { y: 120, show: 0 }, 'fall'], ['port/door-r', 8.1, 0.6, { turn: 40, y: 60, show: 0 }, 'fall'], ['port/door-l', 8.3, 0.6, { turn: -40, y: 60, show: 0 }, 'fall'], ['port/bar', 8, 0.3, { show: 0 }], ...puff(1, 8.5, 70, 0.6, 2), ...puff(2, 8.6, 130, 0.6, 2), ['boulder-1 boulder-2', 8, 0.4, { show: 0 }], ['legion', 9.2, 2.6, { z: 0.5, y: 0 }], ['aquila', 9.2, 2.6, { dx: 40, z: 0.66, y: 0 }], ['priest', 9.6, 0, { pose: 'prays' }], ['legion aquila aquila-2 rampart port house altar priest smoke tower boulder-1 boulder-2', 12.5, 0.4, { up: 0 }],
  ] },
  // He went in where no one goes, behind the curtain. There was no image. It was empty.
  { lasts: 15, cues: [
    ['bare veil-l veil-r', 0, 0.4, { up: 1 }], ['world', 0, 0, { night: 0.2 }], ['candle bread', 0.1, 0.4, { up: 1 }], ['pompey', 1, 0, { up: 1 }], ['pompey', 1, 1.8, { dx: 40 }, 'even'], ['guard-1 guard-2', 1.2, 0, { up: 1 }], ['guard-1', 1.2, 1.6, { dx: -118 }, 'even'], ['guard-2', 1.4, 1.6, { dx: 128 }, 'even'], ['pompey', 3.2, 0, { pose: 'reaches' }], ['veil-l', 4, 1.4, { dx: -196 }], ['veil-r', 4, 1.4, { dx: 196 }], ['bare/shaft', 4.2, 1.6, { show: 1 }], ['world', 4.2, 1.4, { night: 0 }], ['candle bread guard-1 guard-2', 4.4, 0.8, { show: 0 }],
    ['pompey', 5.6, 0, { pose: 'looks' }], ['pompey', 5.6, 0.8, { dx: 8, z: 0.36 }], ['pompey', 6.4, 0, { up: 0 }], ['pompeyin', 6.4, 0, { up: 1, show: 1, z: 0.38 }], ['pompeyin', 6.4, 1.2, { z: 0.62 }], ['pompeyin', 8, 0, { pose: 'stands', face: -1 }], ['pompeyin', 8.8, 0, { face: 1 }], ['pompeyin', 9.6, 0, { pose: 'shrugs' }], ['pompeyin', 11, 0, { pose: 'looks' }], ['pompeyin', 12.2, 0, { pose: 'walks', face: -1 }], ['pompeyin', 12.2, 1.8, { dx: -330, z: 0.3 }, 'even'], ['pompeyin', 14, 0, { up: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === SIEGE) { of('legion/back').y = -3 * Math.abs(swing(time, 3.2)); of('legion/front').y = -3 * Math.abs(swing(time, 3.2, 1.57)); of('smoke/b').x = 6 * swing(time, 0.9); of('smoke/c').x = 10 * swing(time, 0.8, 1); }
  if (beat === EMPTY) of('bare/shaft').wide = 1 + 0.02 * swing(time, 0.9);
}
