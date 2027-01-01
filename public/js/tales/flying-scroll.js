// The flying scroll, Zechariah 5 (docs/claude/vandring.md). What was taken in secret, and what was sworn with nobody to
// contradict it, was seen. The scroll does not judge from above: it goes in and stays there.
import { acts, each, lent, swing, thump } from '../walk-kit.js';

const [FLIES, TAKEN, FALLS] = [0, 1, 2];
const WALLS = ['roof', 'beam-1', 'beam-5', 'beam-3', 'beam-2', 'beam-4', 'wall-t', 'wall-l', 'wall-r'];

export const beside = { story: 'den-flygende-bokrullen-og-forbannelsen', verse: '38.5.4', sky: 'evening', land: 'city' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), homes: { is: 'measuring-line/homes-1', behind: true, over: 2, lit: 'win' }, homes2: { like: 'homes', limbs: true, behind: true, over: 2, lit: 'win' }, zechariah: acts('sakarja-profet', 'wonders points stands', { over: 9 }), angel: acts('angel', 'speaks points', { over: 8, lit: true }), bigscroll: { over: 10, lit: true, sharp: 1.2 }, sleeper: { is: 'old3.sleep', over: 7 }, pouch: { is: 'purse@80', over: 8 }, thief: acts('man8', 'tends=tend runs walks stands grieves=sad', { over: 8 }), judge: { is: 'scribe.chair+scroll', over: 6 }, liar: acts('merchant', 'stands swears=raise', { over: 7 }), robbed: acts('widow', 'begs=plead weeps', { over: 7 }), thiefhouse: { over: 4, sharp: 1.2 }, heap: { over: 5 }, ...each(['dust-1', 'dust-2'], (i) => (i ? { like: 'dust-1', limbs: true, over: 9 } : { is: 'haggai-zechariah/dust-1', over: 9 })),
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, homes: { dx: -100, z: 0.92, size: 1.1 }, homes2: { dx: 140, z: 1, size: 1.1, face: -1 }, zechariah: { dx: -66, z: 0.28 }, angel: { dx: 50, z: 0.32, face: -1 }, bigscroll: { dx: -560, x: -60, y: -330, z: 0.6, size: 0.9, turn: -6 }, sleeper: { dx: -60, z: 0.34 }, pouch: { dx: -4, y: -4, z: 0.33, size: 0.9 }, thief: { dx: 330, x: 60, z: 0.4, face: -1, pose: 'walks' }, judge: { dx: 92, z: 0.42, face: -1, show: 0 }, liar: { dx: -10, z: 0.34, show: 0 }, robbed: { dx: -96, z: 0.36, show: 0 }, thiefhouse: { dx: 20, z: 0.5, size: 1.34 }, heap: { dx: 20, z: 0.5, size: 1.3, show: 0 }, 'dust-1': { dx: -30, z: 0.44, size: 0.6, show: 0 }, 'dust-2': { dx: 70, z: 0.44, size: 0.6, show: 0 }, world: { far: 0 }, sky: { is: 'evening' },
};
const LAND = 'ridge groves track homes homes2';

export const beats = [
  // «I looked up again, and there was a flying scroll. It was twenty cubits long and ten cubits wide.»
  { verse: '38.5.1-2', lasts: 10, cues: [
    [LAND, 0, 0.5, { up: 1 }], ['zechariah', 0.3, 0.4, { up: 1 }], ['bigscroll', 1, 0, { up: 1 }], ['bigscroll', 1, 3.4, { dx: 0, x: 0, turn: 0 }, 'out'], ['angel', 4.6, 0.5, { up: 1 }], ['angel', 6, 0, { pose: 'points' }], ['zechariah', 6.6, 0, { pose: 'points' }],
  ] },
  // «This is the curse that goes out over the whole land. Everyone who steals shall be swept away, and everyone who swears falsely.»
  { verse: '38.5.3', lasts: 17, cues: [
    ['zechariah angel', 0, 0.5, { show: 0 }], ['bigscroll', 0.2, 1.6, { y: -430, size: 0.7 }, 'smooth'], ['sky', 0.3, 1.4, 'night'], ['world', 0.3, 1.4, { night: 0.36 }], ['sleeper pouch', 0.8, 0.4, { up: 1 }], ['thief', 1.6, 0, { up: 1 }], ['thief', 1.6, 2.2, { dx: 40, x: 0 }, 'even'], ['thief', 3.8, 0, { pose: 'tends' }], ['pouch', 4.6, 0.3, { y: -56, dx: 24 }], ['thief', 5.2, 0, { pose: 'runs', face: 1 }], ['thief', 5.2, 1.3, { dx: 340, x: 60 }, 'even'], ['pouch', 5.2, 1.3, { dx: 330, x: 60 }, 'even'], ['bigscroll', 4, 3, { dx: 60 }, 'smooth'], ['sleeper', 7.2, 0.5, { show: 0 }], ['sky', 7, 1.4, 'day'], ['world', 7, 1.4, { night: 0 }], ['judge liar robbed', 7.6, 0, { up: 1 }], ['judge liar robbed', 7.6, 0.5, { show: 1 }], ['robbed', 9, 0, { pose: 'begs' }], ['liar', 10.2, 0, { pose: 'swears' }], ['bigscroll', 10.4, 2, { dx: 0, y: -380, size: 0.84 }, 'smooth'], ['robbed', 12.4, 0, { pose: 'weeps' }], ['liar', 14, 0, { pose: 'stands' }], ['judge liar robbed', 15.6, 0.8, { show: 0 }],
  ] },
  // «I have sent it out, and it shall go into the thief's house, and stay in that house, and make an end of it, both the timber and the stones.»
  { verse: '38.5.4', lasts: 15, cues: [
    ['sky', 0, 1.4, 'dusk'], ['homes', 0, 0.6, { show: 0 }], ['thiefhouse', 0.3, 0.5, { up: 1 }, 'pop'], ['thief', 0.6, 0, { dx: -340, x: -60, z: 0.36, face: 1, pose: 'walks' }], ['thief', 0.8, 1.8, { dx: -116, x: 0 }, 'even'], ['pouch', 0.6, 0, { dx: 2, y: -76, z: 0.49, size: 0.8, show: 0 }], ['thief', 2.6, 0, { pose: 'stands' }], ['bigscroll', 2.4, 1.8, { dx: 22, y: -240, size: 0.5, z: 0.48 }, 'smooth'], ['bigscroll', 4.2, 1.3, { y: -36, size: 0.3 }, 'smooth'], ['bigscroll/glow', 5.6, 1, { size: 1.5 }], ['thiefhouse/inside', 5.4, 0, { show: 1 }], ...thump(6.8, 5), ...WALLS.map((name, i) => [`thiefhouse/${name}`, 7 + i * 0.34, 0.9, { y: i < 6 ? 100 : 60, turn: [4, -40, 50, -30, 36, -24, 8, -26, 26][i] ?? 0, show: 0 }, 'fall']), ['dust-1 dust-2', 7.6, 0, { up: 1 }], ['dust-1 dust-2', 7.6, 0.8, { show: 0.8, size: 2.2 }, 'out', 0.6], ['dust-1 dust-2', 9.4, 1.6, { show: 0, size: 3 }, 'smooth', 0.4], ...thump(8.4, 8), ...thump(9.6, 6), ['thiefhouse/inside thiefhouse/back', 9, 0.8, { show: 0 }], ['heap', 8.8, 0, { up: 1 }], ['heap', 8.8, 0.9, { show: 1 }], ['thief', 7.4, 0, { pose: 'grieves' }], ['bigscroll', 10.6, 2.2, { y: -150, size: 0.56 }, 'smooth'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) { of('bigscroll/sheet').turn = 1.6 * swing(time, 1.9); if (beat === FLIES || beat === TAKEN || (beat === FALLS && since < 4)) of('bigscroll').y += 7 * swing(time, 1.5); of('bigscroll/glow').size *= 1 + 0.03 * swing(time, 2); of('angel').y += 2 * swing(time, 1.8); }
