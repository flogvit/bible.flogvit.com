// Behind locked doors, John 20, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is the bar on the door. It stays where it is the whole time, and he stands there all the same.

import { acts, comes, limbs, says, swing, thump } from '../walk-kit.js';

export const beside = { story: 'jesus-viser-seg-for-disiplene', verse: '43.20.19-20 42.24.36', sky: 'evening', land: 'upper' };
export const clears = true;

const [LOCKED, PEACE, BREATH, AWAY, THOMAS, YOU] = [0, 1, 2, 3, 4, 5];
/** Those who sit there: who, where and how far off, and where they stand when they are glad. */
const TEN = { peter: ['peter', -86, 0.22], james: ['jakob-sebedeus', -128, 0.34], andrew: ['andreas', -60, 0.44], john: ['johannes-apostel', 64, 0.44], philip: ['filip', 132, 0.34], matthew: ['matteus', 92, 0.2] };
const NAMES = Object.keys(TEN);
const all = NAMES.join(' ');
const STROKES = limbs('days/s', 8);

export const cast = {
  room: { is: 'pentecost/room', behind: true, over: 0, sharp: 0.6, travels: 60 }, lamp: { is: 'pentecost/lamp', over: 1, lit: 'glow flame' }, days: { over: 2, lit: true }, breath: { over: 12, lit: true }, 'mark-1': { over: 12, lit: true, sharp: 2 }, 'mark-2': { like: 'mark-1', over: 12, lit: true, sharp: 2 }, glow: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 },
  tells: { says: 'jesus.raise', over: 17 }, doubts: { says: '#openhand', over: 17 }, jesus: acts('jesus', 'stands cheers=raise holds=give blesses speaks', { over: 7, lit: true, sharp: 1.4 }), ...Object.fromEntries(NAMES.map((name) => [name, acts(TEN[name][0], 'sits slumps stands cheers wonders speaks', { over: name === 'andrew' || name === 'john' ? 5 : 9 })])), thomas: acts('tomas', 'walks stands waits=fold gives kneels wonders', { over: 10, sharp: 1.2 }),
};

export const first = {
  room: { z: 0.74 }, 'room/beams': { show: 0 }, 'room/bar': { y: -70, show: 0 }, lamp: { dx: 0, y: -620, z: 0.5 }, days: { dx: -96, y: -236, z: 0.7, size: 1.1 }, ...Object.fromEntries(STROKES.map((name) => [name, { show: 0 }])), breath: { dx: 0, y: -150, z: 0.3, size: 0.3, show: 0 }, 'mark-1': { dx: -28, y: -84, z: 0.3, show: 0 }, 'mark-2': { dx: 28, y: -84, z: 0.3, show: 0 }, glow: { dx: 0, y: -90, z: 0.5, size: 0.2, show: 0 },
  tells: { dx: -70, y: -196, z: 0.2, face: 1 }, doubts: { dx: 24, y: -196, z: 0.16, face: 1 }, jesus: { dx: 0, z: 0.36, show: 0 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: TEN[name][1], z: TEN[name][2], face: TEN[name][1] > 0 ? -1 : 1, pose: 'sits' }])), thomas: { dx: 260, z: 0.12, face: -1, pose: 'walks' }, world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // It was the evening of that day, the first of the week, and the disciples were together behind locked doors, for they were afraid.
  { verse: '43.20.19', lasts: 9.4, cues: [
    ['room', 0, 0.5, { up: 1 }], ['lamp', 0.4, 0, { up: 1 }], ['lamp', 0.4, 0.7, { y: -250 }, 'fall'], [all, 0.5, 0.35, { up: 1 }, 'pop', 0.07], ['room/bar', 1.8, 0.12, { show: 1 }], ['room/bar', 1.8, 0.45, { y: 0 }, 'fall'], ...thump(2.25, 3), ['world', 1.6, 2, { night: 0.16 }], ['james matthew', 3, 0, { pose: 'slumps' }, 'smooth', 0.5],
    // A sound on the stairs.
    ...thump(5.2, 2), ['peter', 5.3, 0, { pose: 'stands' }], ['andrew john', 5.4, 0, { pose: 'stands' }, 'smooth', 0.1], ...thump(6.2, 2), ['peter', 7.2, 0, { face: 1 }], ['andrew john', 8, 0, { pose: 'sits' }, 'smooth', 0.2],
  ] },
  // Jesus came and stood among them, and said: «Peace be with you!» And he showed them his hands and his side. The disciples were glad.
  { verse: '43.20.19-20 42.24.36-40', lasts: 11.6, cues: [
    ['glow', 0.4, 0, { up: 1 }], ['glow', 0.4, 1.6, { show: 1, size: 1 }, 'out'], ['jesus', 0.6, 0, { up: 1, pose: 'blesses' }], ['jesus', 0.6, 1.3, { show: 1 }], ['world', 0.4, 1.6, { night: 0 }], ['peter', 1.2, 0, { face: 1 }], ['james matthew', 1.4, 0, { pose: 'sits' }, 'smooth', 0.2], ['jesus', 3.4, 0, { pose: 'cheers' }], ['mark-1 mark-2', 3.8, 0, { up: 1 }], ['mark-1', 3.8, 0, { dx: -40, y: -158 }], ['mark-2', 3.8, 0, { dx: 42, y: -158 }], ['mark-1 mark-2', 3.8, 0.6, { show: 1 }], ['world', 0, 0, { at: 'jesus', up: 110 }], ['world', 3.4, 1.8, { zoom: 1.2 }], ['mark-1 mark-2', 6.4, 0.4, { show: 0 }], ['jesus', 6.8, 0, { pose: 'stands' }], ['world', 6.6, 1.6, { zoom: 1 }],
    ...NAMES.flatMap((name, i) => [[name, 6.4 + i * 0.22, 0, { pose: 'stands' }], [name, 7.2 + i * 0.2, 0, { pose: 'cheers', jumps: 6 }]]),
  ] },
  // «As the Father has sent me, I am sending you.» And he breathed on them: «Receive the Holy Spirit.»
  { verse: '43.20.21-22', lasts: 8.6, cues: [
    [all, 0.2, 0, { pose: 'stands', jumps: 0 }, 'smooth', 0.08], ['mark-1 mark-2', 0, 0, { up: 0 }], ['jesus', 1, 0, { pose: 'speaks' }], ['breath', 2.2, 0, { up: 1 }], ['breath', 2.2, 0.5, { show: 0.9 }], ['breath', 2.2, 2.6, { size: 1.5, y: -140 }, 'out'], ['breath', 4, 1, { show: 0 }], ...NAMES.map((name, i) => [name, 3 + (i % 3) * 0.3, 0, { pose: 'wonders' }]), ['jesus', 5, 0, { pose: 'stands' }], ['glow', 5.6, 1.6, { show: 0, size: 0.4 }], ['jesus', 5.8, 1.4, { show: 0 }], ['breath', 5.2, 0, { up: 0 }],
  ] },
  // Thomas was not with them when Jesus came. «Unless I see the marks of the nails in his hands, and put my finger there, I will not believe.»
  { verse: '43.20.24-25', lasts: 11.4, cues: [
    ['jesus', 0, 0, { up: 0 }], ['room/bar', 0.2, 0.3, { y: -70 }], ['room/bar', 0.5, 0.2, { show: 0 }], ...comes('thomas', 0.6, 1.8, 22, 'stands', 1), ['peter', 1.4, 0, { pose: 'cheers' }], ['peter', 2.4, 0, { pose: 'speaks' }], ...says('tells', 2.5, 3, 1), ['matthew', 3.2, 0, { pose: 'speaks' }], ['john', 3.6, 0, { pose: 'cheers' }], ['thomas', 4.4, 0, { pose: 'waits', face: 1 }], ...says('doubts', 5.2, 2.8, 1), ['peter matthew john', 5.8, 0, { pose: 'stands' }, 'smooth', 0.2],
    // Eight days.
    ['days', 7.4, 0, { up: 1 }], ...STROKES.map((name, i) => [name, 7.6 + i * 0.36, 0.2, { show: 1 }]), ['world', 7.4, 1, { night: 0.3 }], [all, 7.6, 0, { pose: 'sits' }, 'smooth', 0.2], ['room/bar', 9, 0.12, { show: 1 }], ['room/bar', 9, 0.45, { y: 0 }, 'fall'],
  ] },
  // Eight days later the doors were locked, and Jesus came and stood among them. «Put your finger here, and see my hands.» Thomas answered: «My Lord and my God!»
  { verse: '43.20.26-28', lasts: 12.4, cues: [
    ['jesus', 0.3, 0, { up: 1, show: 0, dx: -34, z: 0.3, pose: 'blesses', face: 1 }], ['jesus', 0.5, 1.2, { show: 1 }], ['glow', 0.3, 0, { dx: -34 }], ['glow', 0.3, 1.6, { show: 1, size: 1 }, 'out'], ['world', 0.3, 1.6, { night: 0 }], [all, 1.2, 0, { pose: 'stands' }, 'smooth', 0.12], ['peter', 1.4, 0.8, { dx: -116 }], ['james', 1.4, 0.8, { dx: -146 }], ['thomas', 1.8, 0, { face: -1 }], ['jesus', 3, 0, { pose: 'holds' }], ['mark-1', 3.2, 0, { up: 1, dx: 4, y: -88, z: 0.24 }], ['mark-1', 3.2, 0.5, { show: 1 }], ['world', 0, 0, { at: 'thomas', up: 90 }], ['world', 3, 1.8, { zoom: 1.4 }], ['thomas', 4.8, 0, { pose: 'gives' }], ['thomas', 4.8, 0.7, { dx: 46 }], ['thomas', 6.6, 0, { pose: 'wonders' }], ['mark-1', 7, 0.4, { show: 0 }], ['thomas', 7.6, 0, { pose: 'kneels' }], ['jesus', 8.4, 0, { pose: 'blesses' }], ['world', 9, 1.8, { zoom: 1 }], ['peter john', 9.4, 0, { pose: 'wonders' }, 'smooth', 0.4],
  ] },
  // «You believe because you have seen me. Blessed are those who have not seen, and yet believe.»
  { verse: '43.20.29', lasts: 8.4, cues: [
    ['mark-1', 0, 0, { up: 0 }], [`${all} thomas`, 0.6, 1.4, { show: 0.35 }], ['world', 0.6, 2, { night: 0.28 }], ['jesus', 0.4, 0, { pose: 'stands' }], ['jesus', 0.8, 1.8, { dx: 0, z: 0.14 }], ['glow', 0.8, 1.8, { dx: 0, z: 0.2, size: 1.3 }], ['jesus', 2.8, 0, { pose: 'cheers' }], ['world', 0, 0, { at: 'jesus', up: 100 }], ['world', 2.4, 4, { zoom: 1.2 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('lamp').turn = 1.2 * swing(time, 1.1); of('lamp/flame').tall *= 1 + 0.08 * swing(time, 7); of('lamp/glow').size *= 1 + 0.03 * swing(time, 4.3);
  if (beat === LOCKED && since > 5.2 && since < 7) for (const [i, name] of NAMES.entries()) of(name).turn += 0.9 * swing(time, 15, i);
  if (beat === PEACE || beat === THOMAS || beat === YOU) of('glow').size *= 1 + 0.03 * swing(time, 1.8);
  if (beat === BREATH) of('breath').wide = 1 + 0.05 * swing(time, 3);
  if (beat === AWAY && since > 4.4 && since < 7.4) of('thomas').turn += 0.6 * swing(time, 1.8);
}
