// The letter to Philadelphia, Revelation 3,7–13 (docs/claude/vandring.md). They have little strength, and the door is open
// all the same. The wind tries.
import { acts, each, lent, row, swing, thump } from '../walk-kit.js';

const PUSH = 1;
const FEW = ['old', 'mother', 'child', 'lame'], GUSTS = row('gust', 3), PILLARS = row('pillar', 5);

export const beside = { story: 'brevet-til-filadelfias-menighet', verse: '66.3.8', sky: 'night', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), greatdoor: { over: 3, lit: 'light', sharp: 1.2 }, davidkey: { over: 9, lit: true }, lord: acts('jesus', 'stands reaches points', { over: 7, lit: true }), old: acts('old2', 'stands=staff walks shields=guard', { over: 7 }), mother: acts('woman2', 'stands walks shields=guard', { over: 7 }), child: acts('child2', 'stands=child walks=child', { over: 8, shadow: 18 }), lame: acts('young2', 'stands walks shields=guard', { over: 7 }), ...each(GUSTS, (i) => (i ? { like: 'gust-1', over: 10 } : { is: 'sealed-144/gust-1', over: 10 })),
  'pillar-1': { over: 4, lit: true }, 'pillar-2': { over: 5, lit: true }, ...each(PILLARS.slice(2), () => ({ like: 'pillar-1', limbs: true, over: 4, lit: true })), steady: acts('woman2:linen/linen', 'stands=hold raises=raise', { over: 7, lit: true }), sanctum: { is: 'seven-trumpets/skytemple', over: 2, lit: true }, names: { is: 'letter-smyrna/wealth', over: 8, lit: true },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, greatdoor: { dx: 24, z: 0.6, size: 1.06 }, 'greatdoor/light': { show: 0.3 }, davidkey: { dx: -60, y: -150, z: 0.42, size: 0.9, show: 0 }, lord: { dx: -62, z: 0.44 }, old: { dx: -146, z: 0.3 }, mother: { dx: -106, z: 0.34 }, child: { dx: -72, z: 0.26 }, lame: { dx: -178, z: 0.36 }, ...each(GUSTS, (i) => ({ dx: 330, x: 60, y: -150 - i * 70, z: 0.34 + i * 0.06, size: 1, face: -1 })),
  ...each(PILLARS, (i) => ({ dx: i === 1 ? 0 : [-170, 0, -92, 92, 170][i], y: 0, z: [0.62, 0.46, 0.7, 0.7, 0.62][i] })), sanctum: { dx: 0, z: 1.06, size: 1.3, show: 0 }, steady: { dx: 0, z: 0.44, show: 0 }, names: { dx: 0, y: -150, z: 0.4, size: 0.4, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};
const LAND = 'ridge groves track', PEOPLE = FEW.join(' ');

export const beats = [
  // «He who has the key of David, who opens so that nobody can shut: I have set before you an open door.»
  { verse: '66.3.7-8', lasts: 10, cues: [
    [LAND, 0, 0.5, { up: 1 }], ['greatdoor', 0.3, 0.6, { up: 1 }], ['lord', 0.6, 0.4, { up: 1 }], [PEOPLE, 0.8, 0.4, { up: 1 }, 'pop', 0.12], ['davidkey', 2, 0, { up: 1 }], ['davidkey', 2, 0.6, { show: 1 }, 'pop'], ['lord', 2.6, 0, { pose: 'reaches' }], ['davidkey', 2.8, 1.2, { dx: 20, y: -74, z: 0.55 }, 'smooth'], ['davidkey', 4, 0.6, { wide: -1 }], ...thump(4.6, 3), ['davidkey', 4.8, 0.4, { show: 0 }], ['greatdoor/leafl', 5, 1.9, { wide: 0.14 }], ['greatdoor/leafr', 5, 1.9, { wide: 0.14 }], ['greatdoor/light', 5, 2, { show: 1 }], ['sky', 5.4, 3, 'dawn'], ['lord', 7.4, 0, { pose: 'points' }],
  ] },
  // «You have little strength, but you have kept my word and have not denied my name.»
  { verse: '66.3.8-11', lasts: 12, cues: [
    ['lord', 0.2, 0, { pose: 'stands' }], [GUSTS.join(' '), 0.8, 0, { up: 1 }], ...GUSTS.flatMap((name, i) => [0, 2.2].map((d) => [name, 0.9 + i * 0.5 + d, 0, { dx: 330, x: 60 }])), ...GUSTS.flatMap((name, i) => [0, 2.2].map((d) => [name, 0.95 + i * 0.5 + d, 2, { dx: -330, x: -60 }, 'even'])), ['sky', 0.6, 1.4, 'storm'], ['greatdoor/leafl', 1.4, 0.7, { wide: 0.5 }], ['greatdoor/leafr', 1.5, 0.7, { wide: 0.46 }], ['old mother lame', 1.2, 0, { pose: 'shields' }, 'smooth', 0.1], ['greatdoor/leafl', 2.8, 0.7, { wide: 0.34 }, 'ring'], ['greatdoor/leafr', 2.9, 0.7, { wide: 0.56 }, 'ring'], ['greatdoor/leafl greatdoor/leafr', 4.6, 0.9, { wide: 0.1 }, 'pop'], ...thump(4.6, 5), ['sky', 4.6, 2, 'sunrise'], ...FEW.flatMap((name, i) => [[name, 5 + i * 0.4, 0, { pose: 'walks' }], [name, 5 + i * 0.5, 4, { dx: 24 + [-14, 16, 0, -4][i], z: 0.61 + i * 0.01, y: -4, size: 0.86 }, 'even'], [name, 8.9 + i * 0.5, 0.5, { show: 0 }]]),
  ] },
  // «The one who wins I will make a pillar in the temple of my God, and he shall never again go out of it. I will write on him the name of my God.»
  { verse: '66.3.12-13', lasts: 10, cues: [
    [`${LAND} greatdoor lord ${GUSTS.join(' ')} ${PEOPLE}`, 0, 0.8, { show: 0 }], ['world', 0, 0, { bare: 1 }], ['sky', 0, 1, 'gold'], ['sanctum', 0.2, 0, { up: 1 }], ['sanctum', 0.2, 1, { show: 0.9 }], [PILLARS.filter((_, i) => i !== 1).join(' '), 0.6, 0.7, { up: 1 }, 'smooth', 0.2], ['steady', 2, 0, { up: 1 }], ['steady', 2, 0.8, { show: 1 }], ['pillar-2', 3.6, 0, { up: 1, tall: 0.05 }], ['pillar-2', 3.6, 1.8, { tall: 1.1 }, 'out'], ...thump(5.3, 4), ['names', 5.8, 0, { up: 1, y: -250 }], ['names', 5.8, 1.2, { show: 1, size: 0.8 }], ['pillar-2/glow', 5.8, 1.4, { size: 1.14 }], ['steady', 6.8, 0, { pose: 'raises' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  of('greatdoor/light').size = 1 + 0.02 * swing(time, 1.6); of('names').turn = 8 * swing(time, 1); of('sanctum/glow').size *= 1 + 0.02 * swing(time, 1.5); if (beat === PUSH) GUSTS.forEach((name, i) => { of(name).y += 10 * swing(time, 3, i); });
}
