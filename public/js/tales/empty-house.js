// The house that stood empty, Luke 11,24–26 and Matthew 12,43–45 (docs/claude/vandring.md). It is swept and put in order,
// there are flowers in the windows, and nobody lives there.
import { comes, each, goes, lent, row, swing } from '../walk-kit.js';

const [OUT, DRY, SWEPT, SEVEN] = [0, 1, 2, 3];
const WISPS = row('vind', 8);

export const beside = { story: 'den-urene-anden-og-sju-andre', verse: '42.11.24 40.12.43', sky: 'morning', land: 'hills' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 1, sharp: 0.5 }), hus: { behind: true, over: 3, lit: 'lit', sharp: 1.1 }, dunes: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, desert: { is: 'passover/desert', behind: true, over: 0, sharp: 0.6, travels: 100 }, ...each(WISPS, (i) => (i ? { like: 'vind-1', limbs: true, over: 9 } : { over: 9 })), man: { is: { stands: 'man7.stand', free: 'man7.raise', sweeps: 'man7.reach', rests: 'man7.sit', sad: 'man7.sitsad', walks: 'man7.walk', waits: 'man7.heart' }, over: 7, shadow: 30 }, broom: { is: 'lost-coin/broom', over: 8 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, hus: { dx: 26, z: 0.44, size: 1.1 }, 'hus/lit': { show: 0 }, 'hus/dim': { show: 1 }, 'hus/flowers': { show: 0 }, dunes: { z: 1.2 }, desert: { z: 0.7 }, ...each(WISPS, (i) => ({ dx: 20, y: -30, z: 0.4 - i * 0.02, size: 0.7, show: 0 })), man: { dx: -84, z: 0.26, pose: 'sad' }, broom: { z: 0.24, show: 0 }, world: { far: 0 }, sky: { is: 'storm' },
};

export const beats = [
  // «When an unclean spirit has come out of a person …»
  { verse: '42.11.24 40.12.43', lasts: 8, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], ['hus', 0.3, 0.5, { up: 1 }], ['man', 0.6, 0.4, { up: 1 }, 'pop'], ['vind-1', 1.6, 0, { up: 1 }], ['vind-1', 1.6, 0.6, { show: 1 }], ['vind-1', 1.8, 2.6, { dx: -90, y: -240, size: 0.9 }, 'smooth'], ['hus/dim', 2.6, 1, { show: 0 }], ['hus/lit', 2.6, 1.2, { show: 1 }], ['sky', 2.6, 2, 'morning'], ['vind-1', 4.4, 2, { dx: -270, x: -130, y: -300 }, 'even'], ['man', 4.2, 0, { pose: 'free' }],
  ] },
  // «… it goes through dry places looking for rest, and finds none.»
  { verse: '42.11.24 40.12.43', lasts: 8.6, cues: [
    ['ridge groves track hus man', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'noon'], ['desert dunes', 0.3, 0.5, { up: 1 }], ['vind-1', 0.2, 0, { x: -90, dx: -250, y: -120, size: 0.8, z: 0.3, face: 1 }], ['vind-1', 0.5, 1.8, { x: 0, dx: -30, y: -60 }, 'even'], ['vind-1', 2.6, 0, { face: -1 }], ['vind-1', 2.6, 1.2, { dx: -96, y: -30 }], ['vind-1', 4, 0, { face: 1 }], ['vind-1', 4, 1.6, { dx: 90, y: -150 }], ['vind-1', 6, 0, { face: -1 }], ['vind-1', 6.6, 1.8, { x: -130, dx: -270, y: -220 }, 'even'],
  ] },
  // «I will go back to the house I left. And when it comes, it finds it swept and put in order.»
  { verse: '42.11.25 40.12.44', lasts: 12, cues: [
    ['desert dunes', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'day'], ['ridge groves track hus', 0.3, 0.5, { up: 1 }], ['hus/dirt', 0.3, 0, { show: 1 }], ['man', 0.4, 0, { dx: -62, z: 0.28, pose: 'sweeps' }], ['man broom', 0.5, 0.3, { up: 1 }], ['broom', 0.5, 0.3, { show: 1 }], ['man', 0.8, 2.6, { dx: 60 }, 'even'], ['hus/dirt', 1.4, 2, { show: 0 }], ['hus/flowers', 3.4, 0.6, { show: 1 }, 'pop'], ['broom', 3.8, 0.3, { show: 0 }], ['man', 4, 0, { pose: 'walks', face: -1 }], ['man', 4, 1.6, { dx: -96, z: 0.3 }, 'even'], ['man', 5.6, 0, { pose: 'rests', face: 1 }], ['hus/lit', 6, 1.4, { show: 0 }], ['sky', 6, 2, 'dusk'],
    ['vind-1', 6.6, 0, { up: 1, x: 90, dx: 250, y: -250, face: -1, show: 1, z: 0.36 }], ['vind-1', 6.6, 1.8, { x: 0, dx: 112, y: -190 }, 'even'], ['vind-1', 8.6, 1, { dx: 66, y: -110 }], ['vind-1', 10, 0, { face: 1 }], ['vind-1', 10.2, 1.5, { x: 90, dx: 260, y: -260 }, 'even'],
  ] },
  // «Then it goes and brings seven others worse than itself, and they move in. The last state of that person is worse than the first.»
  { verse: '42.11.26 40.12.45', lasts: 11, cues: [
    ['sky', 0, 1.6, 'storm'], ['world', 0, 2, { night: 0.42 }], ['man', 0.8, 0, { pose: 'stands' }], ...WISPS.flatMap((name, i) => [[name, 1 + i * 0.28, 0, { up: 1, show: 1, x: i % 2 ? 90 : -90, dx: i % 2 ? 250 : -250, y: -200 - (i % 3) * 60, face: i % 2 ? -1 : 1, size: 0.75 + (i % 3) * 0.14 }], [name, 1 + i * 0.28, 2, { x: 0, dx: [90, -20, 60, 0, 120, -50, 30, 76][i], y: [-230, -250, -270, -210, -190, -200, -240, -200][i] }, 'smooth'], [name, 4.2 + i * 0.3, 1.2, { dx: [18, -34, 74][i % 3], y: -90, size: 0.5 }, 'smooth'], [name, 5.4 + i * 0.3, 0.25, { show: 0 }]]), ['hus/dim', 4.6, 2, { show: 1 }], ['hus/flowers', 5.6, 1, { show: 0 }], ['hus/dirt', 6, 1, { show: 1 }], ['man', 4, 0, { pose: 'waits' }], ['man', 7.4, 0, { pose: 'sad' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  WISPS.forEach((name, i) => { const it = of(name); it.y += 7 * swing(time, 2.1, i); it.turn = 6 * swing(time, 1.7, i); of(`${name}/tail`).turn = 16 * swing(time, 3.4, i); });
  const it = of('man'); Object.assign(of('broom'), { dx: it.dx + 42, turn: 13 * swing(time, 6.2) });
  if (beat === SWEPT && since > 0.8 && since < 3.8) it.turn = 2.5 * swing(time, 6.2);
  if (beat === OUT && since > 4.2) it.y -= 10 * Math.abs(swing(time, 5.4));
}
