// The Lamb on Mount Zion, Revelation 14,1–5 (docs/claude/vandring.md). After the two beasts, somebody else stands on a
// height, and those who are with him have a name on their foreheads too. They go where he goes.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const FOLLOW = 2;
const TRIBES = row('tribe', 8), HARPS = row('harp', 7), SONGS = row('song', 3), NOTES = row('note', 4);

export const beside = { story: 'de-144000-pa-sion-fjellet', verse: '66.14.1', sky: 'night', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'track'], { behind: true, over: 0, sharp: 0.5 }), zion: { behind: true, over: 1, lit: 'glow', sharp: 0.9 }, lamb: { is: 'lamb-scroll/lamb', over: 6, lit: true, sharp: 1.2 }, ...each(TRIBES, (i) => (i < 3 ? { is: `sealed-144/tribe-${i + 1}`, over: 8, lit: 'marks' } : { like: `tribe-${(i % 3) + 1}`, limbs: true, over: 8, lit: 'marks' })),
  waterfall: { over: 2, lit: true, sharp: 0.6 }, ...each(HARPS, (i) => (i ? { like: 'harp-1', over: 5, lit: true } : { is: '#harp@80,80*1.5', over: 5, lit: true })), ...each(SONGS, (i) => (i ? { like: 'song-1', over: 3, lit: true } : { is: 'joseph-sold/voice', over: 3, lit: true })), ...each(NOTES, (i) => (i ? { like: 'note-1', over: 9, lit: true } : { is: '#notes@80,80', over: 9, lit: true })), man: acts('man5', 'walks', { over: 9 }), woman: acts('woman3', 'walks', { over: 9 }), child: acts('child2', 'walks=child', { over: 10, shadow: 18 }), old: acts('old2', 'walks', { over: 9 }),
};

export const first = {
  ridge: { z: 1.6 }, track: { z: 0.66 }, zion: { z: 0.86, size: 1.2 }, 'zion/glow': { show: 0 }, lamb: { dx: -6, y: -116, z: 0.84, size: 1.1, show: 0 }, 'lamb/glow': { size: 0.8 }, ...each(TRIBES, (i) => ({ dx: -144 + (i % 4) * 96, y: i < 4 ? 0 : -18, z: i < 4 ? 0.3 : 0.44 })), ...each(TRIBES.map((name) => `${name}/marks`), () => ({ show: 0 })), waterfall: { dx: 0, y: -170, z: 1.2, size: 1, show: 0 }, ...each(HARPS, (i) => ({ dx: (i - 3) * 60 - 8, y: -400 + Math.abs(i - 3) * 22, z: 0.7, size: 0.9, show: 0 })), ...each(SONGS, () => ({ dx: 0, y: -380, z: 0.9, size: 0.4, show: 0 })), ...each(NOTES, (i) => ({ dx: -110 + i * 72, y: -110, z: 0.28, size: 0.8, show: 0 })),
  man: { dx: -56, z: 0.28, pose: 'walks' }, woman: { dx: -106, z: 0.31, pose: 'walks' }, child: { dx: -18, z: 0.24 }, old: { dx: -152, z: 0.34, pose: 'walks' }, world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // «I looked, and there was the Lamb, standing on Mount Zion. And with him a hundred and forty-four thousand, who had his name and his Father's name on their foreheads.»
  { verse: '66.14.1', lasts: 10.4, cues: [
    ['ridge zion', 0, 0.6, { up: 1 }], ['lamb', 1.2, 0, { up: 1 }], ['lamb', 1.2, 1, { show: 1 }], ['sky', 1.2, 4, 'dawn'], ['zion/glow', 1.4, 2, { show: 1 }], ['lamb/glow', 1.4, 2, { size: 1.2 }], [TRIBES.slice(4).join(' '), 3.4, 0.5, { up: 1 }, 'smooth', 0.16], [TRIBES.slice(0, 4).join(' '), 4.2, 0.5, { up: 1 }, 'smooth', 0.16], ...TRIBES.map((name, i) => [`${name}/marks`, 5.8 + i * 0.28, 0.7, { show: 1 }]),
  ] },
  // «A voice from heaven like the sound of many waters and of loud thunder, like harpists playing. They sing a new song, and no one could learn it but they.»
  { verse: '66.14.2-3', lasts: 11.6, cues: [
    ['waterfall', 0.4, 0, { up: 1 }], ['waterfall', 0.4, 1.2, { show: 0.9 }], [HARPS.join(' '), 2, 0, { up: 1 }], ...HARPS.map((name, i) => [name, 2.2 + Math.abs(i - 3) * 0.3, 0.5, { show: 1 }, 'pop']), [SONGS.join(' '), 3, 0, { up: 1 }], ...[3.6, 5.8, 8].flatMap((t, n) => [[SONGS[n], t, 0, { show: 0.9, size: 0.4 }], [SONGS[n], t, 2, { show: 0, size: 4.6 }, 'out']]), ['waterfall', 5.4, 1.4, { show: 0.4 }], [NOTES.join(' '), 5.4, 0, { up: 1 }], ...NOTES.flatMap((name, i) => [0, 2.6].flatMap((d) => [[name, 5.6 + i * 0.4 + d, 0, { y: -110, show: 0 }], [name, 5.6 + i * 0.4 + d, 0.4, { show: 1 }], [name, 5.6 + i * 0.4 + d, 2, { y: -230 }, 'out'], [name, 7 + i * 0.4 + d, 0.5, { show: 0 }]])),
  ] },
  // «They follow the Lamb wherever he goes. They were bought from among people, a first harvest for God.»
  { verse: '66.14.4-5', lasts: 10.4, cues: [
    [`waterfall ${HARPS.join(' ')}`, 0, 0.8, { show: 0 }], [`${NOTES.join(' ')} ${SONGS.join(' ')}`, 0.4, 0, { up: 0 }], [TRIBES.join(' '), 0.4, 0.7, { show: 0 }], ['zion', 0.6, 1, { show: 0 }], ['track', 0.6, 0.6, { up: 1 }], ['sky', 0.4, 2.4, 'morning'], ['lamb', 0.8, 2, { dx: 62, y: 0, z: 0.36, size: 0.86 }, 'smooth'], ['man woman child old', 1.8, 0.5, { up: 1 }, 'smooth', 0.12], ['track', 2.4, 7.6, { dx: -560 }, 'even'], ['ridge', 2.4, 7.6, { dx: -90 }, 'even'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('lamb/glow').size *= 1 + 0.04 * swing(time, 1.9); of('zion/glow').size *= 1 + 0.02 * swing(time, 1.4); of('waterfall/all').dx = 3 * swing(time, 9); of('waterfall/mist').size = 1 + 0.06 * swing(time, 3); HARPS.forEach((name, i) => { of(name).turn = 3 * swing(time, 2.2, i); });
  if (beat === FOLLOW && since > 2.8) { of('lamb').y -= 4 * Math.abs(swing(time, 5)); of('lamb/legs').turn = 5 * swing(time, 5); }
}
