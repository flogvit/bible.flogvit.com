// The two by the road at Jericho, Matthew 20,29–34 (docs/claude/vandring.md). They have shared a mat and a staff, and
// have never seen each other.
import { acts, each, lent, row, swing, VOICE } from '../walk-kit.js';

const [SHOUT, SEE] = [0, 1];
const TWO = row('man', 2), FOLK = row('folk', 3);

export const beside = { story: 'jesus-helbreder-to-blinde', verse: '40.20.34', sky: 'day', land: 'desert' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'track'], { behind: true, over: 0, sharp: 0.5 }), gate: { is: 'samaritan-woman/gate', behind: true, over: 1, sharp: 0.7, travels: 110 }, 'palm-1': { is: 'bartimaeus/palm-1', over: 3 }, 'palm-2': { like: 'palm-1', limbs: true, over: 3 }, mat: { is: 'through-the-roof/mat', over: 5 }, 'man-1': acts('man5:sand/linen', 'sits tells lifts waits looks=reach stands wonders cheers follows=walk', { over: 9 }), 'man-2': acts('old3', 'sits tells lifts waits looks=reach stands wonders cheers follows=walk', { over: 8 }), jesus: acts('jesus', 'walks stands speaks reaches', { over: 7, lit: true }), ...each(FOLK, (i) => acts(['andreas', 'woman4', 'man9'][i], 'walks stands shields points', { over: 5 })), ...VOICE, 'voice-2': { like: 'voice', over: 3 }, lids: { is: 'jerusalem-falls/lids', over: 60, sharp: 0.5, travels: 200 },
};

export const first = {
  ridge: { z: 1.5 }, track: { z: 0.66 }, gate: { dx: -60, z: 0.84 }, 'palm-1': { dx: 96, z: 0.46 }, 'palm-2': { dx: 190, z: 0.72, size: 0.9, face: -1 }, mat: { dx: 84, z: 0.25, size: 1.2 }, 'man-1': { dx: 56, z: 0.26, face: -1 }, 'man-2': { dx: 108, z: 0.27, face: -1 }, jesus: { dx: -250, x: -60, z: 0.3, pose: 'walks' }, ...each(FOLK, (i) => ({ dx: -280 - i * 30, x: -60, z: [0.4, 0.44, 0.36][i], pose: 'walks' })), voice: { dx: 46, y: -96, z: 0.25, size: 0.3, show: 0 }, 'voice-2': { dx: 100, y: -96, z: 0.25, size: 0.3, show: 0 }, lids: { z: 0.05 }, 'lids/top': { y: -700 }, 'lids/bottom': { y: 700 }, world: { far: 0 }, sky: { is: 'day' },
};
const LAND = 'ridge track gate palm-1 palm-2';
const shout = (at, large) => ['voice', 'voice-2'].flatMap((name, i) => [[name, at + i * 0.35, 0, { up: 1, size: 0.3, show: 0.95 }], [name, at + i * 0.35, 1.3, { size: large, show: 0 }, 'out']]);

export const beats = [
  // «Have mercy on us, Lord, Son of David!» The crowd told them to be quiet, but they shouted all the louder.
  { verse: '40.20.29-31', lasts: 11.4, cues: [
    [LAND, 0, 0.5, { up: 1 }], [`mat ${TWO.join(' ')}`, 0.5, 0.4, { up: 1 }], ['man-1', 1.4, 0, { pose: 'tells', face: 1 }], [`jesus ${FOLK.join(' ')}`, 1.2, 0, { up: 1 }], ['jesus', 1.2, 2.6, { dx: -66, x: 0 }, 'even'], ...FOLK.map((name, i) => [name, 1.3 + i * 0.1, 2.6, { dx: [-108, -138, -14][i], x: 0 }, 'even']), ['man-1', 3.2, 0, { face: -1, pose: 'sits' }], [TWO.join(' '), 4, 0, { pose: 'lifts' }, 'smooth', 0.2], ...shout(4.1, 1.5), ['folk-3', 4.6, 0, { pose: 'points' }], [FOLK.slice(0, 2).join(' '), 4.4, 0, { pose: 'stands' }], ['folk-1', 5.4, 0, { pose: 'shields' }], [TWO.join(' '), 5.8, 0, { pose: 'sits' }], [TWO.join(' '), 7, 0, { pose: 'lifts' }, 'smooth', 0.2], ...shout(7.1, 2.6), ...shout(8.8, 3), ['jesus', 8.2, 0, { pose: 'stands' }], ['folk-3', 9.4, 0, { pose: 'stands', face: -1 }],
  ] },
  // «Lord, we want our eyes to be opened.» He was filled with compassion and touched their eyes.
  { verse: '40.20.32-34', lasts: 16.4, cues: [
    ['jesus', 0.3, 0, { pose: 'speaks' }], ['folk-3', 0.3, 0.8, { dx: -36, z: 0.44 }], [TWO.join(' '), 1.4, 0, { pose: 'waits' }, 'smooth', 0.2], ['man-1', 1.9, 0, { pose: 'looks' }], ['man-1', 1.9, 1, { dx: 20 }, 'even'], ['man-2', 2, 1, { dx: 72 }, 'even'], ['jesus', 3.2, 0, { pose: 'reaches' }], ['jesus', 3.2, 0.5, { dx: -36 }], ['lids', 4.6, 0, { up: 1 }], ['lids/top', 4.65, 0.5, { y: 0 }], ['lids/bottom', 4.65, 0.5, { y: 0 }], [`jesus ${FOLK.join(' ')} mat`, 5.2, 0, { up: 0 }], ['man-1', 5.2, 0, { dx: -36, z: 0.25, y: 70, size: 1.4, face: 1, pose: 'stands' }], ['man-2', 5.2, 0, { dx: 42, z: 0.26, y: 70, size: 1.4, face: -1, pose: 'stands' }], ['lids/top', 5.8, 0.5, { y: -60 }], ['lids/bottom', 5.8, 0.5, { y: 60 }], ['lids/top', 6.4, 0.2, { y: -6 }], ['lids/bottom', 6.4, 0.2, { y: 6 }], ['lids/top', 6.8, 1.2, { y: -700 }], ['lids/bottom', 6.8, 1.2, { y: 700 }], ['lids', 8.1, 0, { up: 0 }], ['man-1', 8.2, 0, { pose: 'looks' }], ['man-1', 8.2, 0.5, { dx: -28 }], ['man-2', 9, 0, { pose: 'wonders' }], ['man-1', 10, 0, { pose: 'cheers' }], ['man-2', 10.4, 0, { pose: 'cheers' }], ['sky', 7, 4, 'gold'],
    ['man-1', 11.4, 0.7, { dx: -30, y: 0, size: 1 }], ['man-2', 11.4, 0.7, { dx: 24, y: 0, size: 1 }], ['jesus', 11.5, 0, { dx: 92, z: 0.3, face: 1, pose: 'walks' }], ['jesus', 11.6, 0.4, { up: 1 }], ['mat', 11.6, 0.4, { up: 1 }], [TWO.join(' '), 12.4, 0, { pose: 'follows', face: 1 }], ['jesus', 12.4, 2.6, { dx: 280, x: 60 }, 'even'], ['man-1', 12.7, 3, { dx: 250, x: 60 }, 'even'], ['man-2', 12.6, 3, { dx: 290, x: 60 }, 'even'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  row('palm', 2).forEach((name, i) => { of(`${name}/crown`).turn = 2.4 * swing(time, 1.3, i); });
  if (beat === SEE && since > 10.4 && since < 11.4) TWO.forEach((name, i) => { of(name).y -= 9 * Math.abs(swing(time, 5.4, i)); });
}
