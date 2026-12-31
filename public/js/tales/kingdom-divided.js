// The kingdom is divided, 1 Kings 11–12, as it is told at its stop on the walk (docs/claude/vandring.md).
// A prophet tears a new cloak in twelve. What happens to the cloak, happens to the ground they stand on.

import { VOICE, sound, thump } from '../walk-kit.js';

const [CLOAK, GROUND] = [0, 1];
const PIECES = Array.from({ length: 12 }, (_, i) => `r${i + 1}`);
const TRIBES = PIECES.map((_, i) => `t${i + 1}`);
/** The two that are left: Judah, and Benjamin, whose land the city stands on. */
const KEPT = [3, 7];
const FOLK = { 'one-1': 'man3', 'one-2': 'woman2', 'one-3': 'farmer', 'one-4': 'old', 'one-5': 'woman5' };
const ALL = Object.keys(FOLK).join(' ');

export const cast = {
  ...VOICE, mantle: { over: 9, sharp: 1.2 }, ahijah: { is: { stands: 'prophet2.stand', lifts: 'prophet2.raise', gives: 'prophet2.give' }, over: 5, shadow: 34 }, jeroboam: { is: { stands: 'jeroboam-i.stand:beard,bare', takes: 'jeroboam-i.reach:beard,bare', king: 'jeroboam-i.point', walks: 'jeroboam-i.walk' }, over: 5, shadow: 34 },
  rehoboam: { is: { stands: 'rehabeam.stand', threatens: 'rehabeam.up', alone: 'rehabeam.heart' }, over: 6, shadow: 36 }, scourge: { over: 7, sharp: 1.3 }, ...Object.fromEntries(Object.entries(FOLK).map(([name, look]) => [name, { is: { asks: `${look}.plead`, stands: `${look}.stand`, goes: `${look}.walk` }, over: 4, shadow: 30 }])), tribes: { is: 'saul-king/tribes', behind: true, over: 1 }, rift: { over: 1, sharp: 0.9 },
};

export const first = {
  mantle: { dx: 0, y: -26, z: 0.22, size: 0.72 }, ahijah: { dx: 0, z: 0.26, pose: 'lifts' }, jeroboam: { dx: 270, z: 0.24, face: -1, pose: 'walks' }, rehoboam: { dx: 74, z: 0.34, face: -1 }, scourge: { dx: 40, y: -130, z: 0.33, size: 0.9, show: 0 }, ...Object.fromEntries(Object.keys(FOLK).map((name, i) => [name, { dx: [-132, -96, -58, -110, -70][i], z: [0.2, 0.28, 0.18, 0.42, 0.44][i], pose: 'asks' }])),
  tribes: { z: 0.72 }, rift: { dx: 14, y: -8, z: 0.3, wide: 0.04, size: 1.25, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // The prophet took hold of the new cloak he was wearing, and tore it in twelve. «Take ten.»
  { verse: '11.11.31', lasts: 10.4, cues: [
    ['ahijah mantle', 0, 0.4, { up: 1 }], ['jeroboam', 0.4, 0, { up: 1 }], ['jeroboam', 0.4, 1.4, { dx: 104 }, 'even'], ['jeroboam', 1.8, 0, { pose: 'stands' }], ['mantle', 2.4, 0.1, { turn: 5 }], ['mantle', 2.5, 0.1, { turn: -5 }], ['mantle', 2.6, 0.1, { turn: 0 }], ...thump(2.6, 3),
    ...PIECES.flatMap((name, i) => [[`mantle/${name}`, 2.6 + (i % 4) * 0.12 + Math.floor(i / 4) * 0.2, 0.4, { x: ((i % 4) - 1.5) * 22, y: (Math.floor(i / 4) - 1) * 26, turn: [-14, 10, -8, 16][i % 4] }, 'out']]),
    ['ahijah', 4.4, 0, { pose: 'gives' }], ['jeroboam', 4.6, 0, { pose: 'takes' }], ...PIECES.filter((_, i) => !KEPT.includes(i)).flatMap((name, i) => { const n = PIECES.indexOf(name); return [[`mantle/${name}`, 4.8 + i * 0.26, 0.7, { x: 108 - ((n % 4) - 1.5) * 40, y: 10 - (Math.floor(n / 4) - 1) * 50 - i * 5, turn: 0 }], [`mantle/${name}`, 5.4 + i * 0.26, 0.2, { size: 0.7 }]]; }), ...KEPT.map((n, i) => [`mantle/${PIECES[n]}`, 8, 0.8, { x: -96 - i * 20, y: 30 - i * 66, turn: 0 }]),
  ] },
  // «My father struck you with whips. I will strike you with scorpions.» «To your tents, Israel!»
  { verse: '11.12.16', lasts: 13, cues: [
    ['mantle ahijah jeroboam', 0, 0.4, { up: 0 }], ['rehoboam tribes', 0, 0.4, { up: 1 }], [ALL, 0.1, 0.4, { up: 1 }, 'smooth', 0.06], ['rehoboam', 2.2, 0, { pose: 'threatens' }], ['scourge', 2.2, 0, { up: 1, dx: 42, y: -146 }], ['scourge', 2.2, 0.2, { show: 1 }], ['scourge', 2.6, 0.2, { turn: -60 }], ['scourge', 2.8, 0.3, { turn: 0 }], ...sound(2.8, { dx: 0, y: -110, z: 0.3, face: 1 }), ['sky', 2.4, 1, 'storm'], [ALL, 3.4, 0, { pose: 'stands' }, 'smooth', 0.1],
    ['rift', 4.6, 0, { up: 1, show: 1 }], ['rift', 4.6, 1.6, { wide: 1.2 }, 'fall'], ['world', 4.6, 0.3, { shake: 6 }], ['world', 6, 0.8, { shake: 0 }], ['scourge', 5, 0.3, { show: 0 }], ['rehoboam', 5, 0, { pose: 'stands' }], [ALL, 6.2, 0, { pose: 'goes', face: -1 }, 'smooth', 0.12], ...Object.keys(FOLK).map((name, i) => [name, 6.3 + i * 0.12, 3.4, { dx: -330 }, 'even']), ...TRIBES.filter((_, i) => !KEPT.includes(i)).map((name, i) => [`tribes/${name}`, 6.4 + i * 0.1, 3.6, { x: -560 }, 'even']), ...KEPT.map((n) => [`tribes/${TRIBES[n]}`, 6.4, 2, { x: n === 3 ? 176 : 70 }]),
    [ALL, 10, 0, { show: 0 }], ['sky', 9, 2, 'evening'], ['rehoboam', 9.6, 0, { pose: 'alone' }], ['world', 9.6, 2, { night: 0.2 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === CLOAK) PIECES.forEach((name, i) => { if (since > 3) of(`mantle/${name}`).y += 2 * swing(time, 2, i); });
  if (beat === GROUND) TRIBES.forEach((name, i) => { of(`tribes/${name}`).turn = 1.8 * swing(time, 2, i * 0.8); });
}
