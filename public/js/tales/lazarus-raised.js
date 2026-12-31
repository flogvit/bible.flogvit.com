// Lazarus, John 11, as he is told at his stop on the walk (docs/claude/vandring.md).
// What goes through it is a stone. They stand in front of it and weep, and he weeps with them. Then he asks them to take it away.
import { VOICE, sound, thump, DUST, puff } from '../walk-kit.js';

const [MARTHA, WEPT, STONE, CALLED] = [0, 1, 2, 3];
/** Those who have come to comfort them. */
const FOLK = { 'folk-1': ['man5', -132, 0.4], 'folk-2': ['woman4', -96, 0.5], 'folk-3': ['old2', 136, 0.3], 'folk-4': ['woman2', 168, 0.42] };
const NAMES = Object.keys(FOLK);
/** The mouth of the tomb, and where the stone lies when it is away. */
const [MOUTH, AWAY] = [66, 214];
const STRIPS = [1, 2, 3, 4, 5].map((n) => `strip-${n}`);
const folk = (look) => ({ is: { stands: `${look}.stand`, weeps: `${look}.weep`, pushes: `${look}.pull`, shields: `${look}.weep`, wonders: `${look}.heart`, cheers: `${look}.raise`, steps: `${look}.guard` }, over: 5, shadow: 28 });

export const cast = {
  rock: { is: 'resurrection/rock', behind: true, over: 0, sharp: 0.7 }, 'olive-1': { is: 'resurrection/olive-1', behind: true, over: 1, sharp: 0.7 }, stone: { is: 'resurrection/stone', behind: true, over: 3 }, jesus: { is: { walks: 'jesus.walk', stands: 'jesus.stand', speaks: 'jesus.talk', weeps: 'jesus.weep', points: 'jesus.point', thanks: 'jesus.raise', calls: 'jesus.reach' }, over: 7, lit: true, sharp: 1.3 },
  martha: { is: { walks: 'marta.walk', begs: 'marta.plead', points: 'marta.point', stands: 'marta.stand', weeps: 'marta.weep', shields: 'marta.weep', unwinds: 'marta.reach', holds: 'marta.reach' }, over: 6, shadow: 28 }, mary: { is: { walks: 'maria-betania.run', falls: 'maria-betania.kneelsad', weeps: 'maria-betania.weep', stands: 'maria-betania.stand', unwinds: 'maria-betania.reach', cheers: 'maria-betania.raise' }, over: 8, shadow: 28 },
  ...Object.fromEntries(NAMES.map((name) => [name, folk(FOLK[name][0])])), cold: { behind: true, over: 5 }, wrapped: { behind: true, over: 2, sharp: 1.2 }, lazarus: { is: { stands: 'lasarus.stand', opens: 'lasarus.raise' }, over: 5, shadow: 28 }, 'strip-1': { over: 10 }, ...Object.fromEntries(STRIPS.slice(1).map((name) => [name, { like: 'strip-1', over: 10 }])), glow: { is: 'jesus-birth/glow', behind: true, over: 1, lit: true, sharp: 0.5 }, ...VOICE, 'dust-1': DUST['dust-1'], 
};

export const first = {
  rock: { z: 0.74, dx: MOUTH - 100 }, 'olive-1': { x: -190, z: 0.66, size: 1.1 }, stone: { dx: MOUTH, z: 0.72 }, jesus: { dx: -260, z: 0.24, pose: 'walks' }, martha: { dx: 40, z: 0.34, face: -1, pose: 'walks' }, mary: { dx: 260, z: 0.2, face: -1, pose: 'walks' }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: FOLK[name][1], z: FOLK[name][2], face: FOLK[name][1] > 0 ? -1 : 1, pose: 'weeps' }])),
  cold: { dx: MOUTH, y: -20, z: 0.7, size: 0.3, show: 0 }, wrapped: { dx: MOUTH, z: 0.735, size: 0.8, show: 0 }, lazarus: { dx: MOUTH - 26, z: 0.42, show: 0 }, ...Object.fromEntries(STRIPS.map((name, i) => [name, { dx: MOUTH - 26, y: -30 - i * 22, z: 0.4, show: 0 }])), glow: { dx: MOUTH, y: -60, z: 0.76, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'morning' },
};

export const beats = [
  // Martha went to meet him. «Lord, if you had been here, my brother would not have died.» «I am the resurrection and the life.»
  { verse: '43.11.21-25', lasts: 12.6, cues: [
    ['rock olive-1 stone', 0, 0.5, { up: 1 }], [NAMES.join(' '), 0.4, 0.4, { up: 1 }, 'smooth', 0.1], ['sky', 0.2, 1.4, 'fog'], ['jesus', 0.8, 0, { up: 1 }], ['jesus', 0.8, 2, { dx: -74 }, 'even'], ['martha', 0.8, 0, { up: 1 }], ['martha', 1, 1.8, { dx: -14, z: 0.26 }, 'even'], ['jesus', 2.8, 0, { pose: 'stands' }], ['martha', 2.8, 0, { pose: 'begs' }], ['martha', 5, 0, { pose: 'points', face: 1 }], ['stone', 5.4, 0.14, { x: 2 }], ['stone', 5.54, 0.3, { x: 0 }, 'ring'], ['martha', 6.8, 0, { pose: 'weeps', face: -1 }], ['jesus', 7.8, 0, { pose: 'speaks' }], ['jesus/light', 8, 1.4, { size: 1.3 }], ['martha', 9.8, 0, { pose: 'stands' }],
  ] },
  // Jesus wept.
  { verse: '43.11.35', lasts: 13, cues: [
    ['jesus', 0.2, 0, { pose: 'stands' }], ['jesus/light', 0.2, 1, { size: 1 }], ['martha', 0.2, 0.7, { dx: -30, z: 0.44 }], ['mary', 0.4, 0, { up: 1 }], ['mary', 0.4, 1.6, { dx: -22 }, 'even'], ['mary', 2, 0, { pose: 'falls' }], ['martha', 3, 0, { pose: 'weeps' }], ['jesus', 5, 0, { pose: 'weeps' }], ['world', 0, 0, { at: 'jesus', up: 100 }], ['world', 4.4, 4, { zoom: 1.3 }], ['world', 4.4, 2.4, { night: 0.2 }], ['air', 5, 2, { rain: 0.3 }], ['world', 10.6, 1.8, { zoom: 1 }], ['air', 11, 1.4, { rain: 0 }],
  ] },
  // Jesus said: «Take away the stone!» Martha said: «Lord, he smells already. He has been there for four days.»
  { verse: '43.11.39', lasts: 13.4, cues: [
    ['mary', 0.4, 0, { pose: 'stands' }], ['mary', 0.4, 0.8, { dx: -124, z: 0.16, face: 1 }], ['jesus', 0.8, 0, { pose: 'walks', face: 1 }], ['jesus', 0.8, 1, { dx: -26, z: 0.34 }, 'even'], ['jesus', 1.8, 0, { pose: 'stands' }], ['jesus', 2.6, 0, { pose: 'points' }], ['martha', 3.4, 0, { pose: 'begs', face: -1 }], ['martha', 3.4, 0.6, { dx: 26, z: 0.42 }], ['folk-1 folk-3 folk-4', 4.6, 0, { pose: 'stands' }], ['folk-1', 4.6, 1, { dx: MOUTH - 44, z: 0.68 }], ['folk-3', 4.6, 1, { dx: MOUTH - 14, z: 0.66 }], ['folk-1 folk-3', 5.6, 0, { pose: 'pushes', face: 1 }], ['martha', 5.2, 0.6, { dx: -78, z: 0.44 }], ['martha', 5.8, 0, { pose: 'stands', face: 1 }],
    ...[6, 6.6].flatMap((at) => [['stone', at, 0.2, { x: 5, turn: 4 }], ['stone', at + 0.2, 0.3, { x: 0, turn: 0 }]]), ...thump(7.3, 4), ['stone', 7.2, 1.9, { dx: AWAY, turn: 210 }], ['folk-1', 7.2, 1.6, { dx: 126 }], ['folk-3', 7.2, 1.6, { dx: 160 }], ...puff(1, 8.2, 0, 0.7, 0.8), ['dust-1', 8.2, 0, { dx: 180 }], ['cold', 8, 0, { up: 1 }], ['cold', 8, 2.6, { size: 1.3, show: 0.8, dx: MOUTH - 30, y: 6 }, 'out'], ['cold', 10.8, 1.6, { show: 0 }], ['martha', 8.8, 0, { pose: 'shields' }], ['folk-2 folk-4', 9, 0, { pose: 'steps' }, 'smooth', 0.2], ['folk-1 folk-3', 9.2, 0, { pose: 'steps', face: -1 }], ['jesus', 10.4, 0, { pose: 'thanks' }],
  ] },
  // He called with a loud voice: «Lazarus, come out!» And the dead man came out.
  { verse: '43.11.43-44', lasts: 17.4, cues: [
    ['cold', 0, 0, { up: 0 }], ['jesus', 0.6, 0, { pose: 'calls' }], ...sound(0.8, { dx: 8, y: -110, z: 0.36, size: 0.8 }), ...sound(1.4, { dx: 30, y: -90, z: 0.5, size: 0.8 }), ['jesus', 2.4, 0, { pose: 'stands' }], ['world', 1, 2, { night: 0.24 }], ['wrapped', 4.6, 0, { up: 1 }], ['wrapped', 4.6, 1.4, { show: 1 }], ['glow', 5.6, 0, { up: 1 }], ['glow', 5.6, 2, { size: 0.6, show: 0.8 }], ...[6, 6.8, 7.6, 8.4].flatMap((at, i) => [['wrapped', at, 0.4, { z: 0.735 - (i + 1) * 0.075, size: 0.84 + (i + 1) * 0.07, dx: MOUTH - (i + 1) * 6.5, turn: i % 2 ? 5 : -5 }], ['wrapped', at + 0.4, 0.2, { turn: 0 }]]), ['world', 6, 2.4, { night: 0 }], ['sky', 6, 2.6, 'morning'],
    [`${NAMES.join(' ')}`, 6.4, 0, { pose: 'steps' }, 'smooth', 0.16], ['martha', 6.6, 0, { pose: 'stands' }], ['mary', 7.4, 0, { pose: 'cheers' }], ['jesus', 9.2, 0, { pose: 'points' }], ['mary', 9.8, 0, { pose: 'unwinds' }], ['mary', 9.4, 0.8, { dx: -24, z: 0.34 }], ['martha', 9.8, 0, { pose: 'unwinds', face: -1 }], ['martha', 9.4, 0.8, { dx: 106, z: 0.38 }], ['jesus', 9.8, 0.8, { dx: -96, z: 0.24 }], ...STRIPS.flatMap((name, i) => [[name, 10.4 + i * 0.36, 0, { up: 1, show: 1 }], [name, 10.4 + i * 0.36, 2.2, { dx: (i % 2 ? 1 : -1) * (120 + i * 50) + 40, y: -190 - i * 34, turn: (i % 2 ? 1 : -1) * 220 }, 'out'], [name, 11.6 + i * 0.36, 1, { show: 0 }]]),
    ['lazarus', 10.4, 0, { up: 1, dx: MOUTH - 26, z: 0.435 }], ['wrapped', 10.6, 1.8, { show: 0 }], ['lazarus', 10.6, 1.6, { show: 1 }], ['lazarus', 13, 0, { pose: 'opens' }], ['martha', 13.2, 0, { pose: 'holds' }], ['martha', 13.2, 0.6, { dx: 92 }], ['mary', 13.2, 0.6, { dx: -14 }], ['jesus', 11.4, 0, { pose: 'stands' }], ['glow', 12, 1.6, { show: 0 }], [NAMES.join(' '), 13.4, 0, { pose: 'cheers' }, 'smooth', 0.24], ['air', 13, 2, { birds: 0.6 }], ['sky', 12, 2, 'day'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('olive-1/crown').turn += 1.2 * swing(time, 1);
  if (beat === WEPT) for (const [i, name] of ['jesus', 'martha', 'mary', ...NAMES].entries()) if (of(name).pose === 'weeps' || of(name).pose === 'falls') of(name).y += 1.6 * swing(time, 2.4, i);
  if (beat === CALLED && since > 5) of('glow').size *= 1 + 0.05 * swing(time, 1.7);
  if (beat === STONE) of('cold').x += 8 * swing(time, 0.8);
  if (beat === MARTHA) of('jesus').turn += 0.4 * swing(time, 1.1);
}
