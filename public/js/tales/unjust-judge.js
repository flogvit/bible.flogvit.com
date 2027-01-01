// The judge and the widow, Luke 18,2–8 (docs/claude/vandring.md). He shuts the door, and she is there. He shuts it again.
import { comes, HEAVEN, says, swing, thump } from '../walk-kit.js';

const GOD = 3;

export const beside = { story: 'den-urettferdige-dommeren', verse: '42.18.3', sky: 'morning', land: 'city' };

export const cast = {
  street: { is: 'resurrection/street', behind: true, over: 0, sharp: 0.55, lit: 'w0 w1 w2l w2r w3l w3r open' }, homes: { is: 'resurrection/town', behind: true, sharp: 0.42 }, portal: { is: 'ten-virgins/portal', behind: true, lit: 'win-l win-r', over: 2 }, right: { says: '#scales', tail: 'right', over: 30 },
  widow: { is: { walks: 'widow.walk', asks: 'widow.give', begs: 'widow.plead', knocks: 'widow.reach', stands: 'widow.stand', points: 'widow.point', sits: 'widow.sitsad', prays: 'widow.raise', has: 'widow.hold+scroll' }, over: 9, shadow: 30 }, judge: { is: { stands: 'rich.stand', no: 'rich.cross', points: 'rich.point', hears: 'rich.weep', tired: 'rich.sad', gives: 'rich.give+scroll' }, over: 5, shadow: 32 }, rift: HEAVEN.cast.rift, aura: { is: 'jesus-birth/glow', over: 4, lit: true, sharp: 0.5 },
};

export const first = {
  homes: { dx: -60, z: 1.3 }, street: { dx: 20, z: 0.8 }, portal: { dx: 56, z: 0.56 }, 'portal/light': { show: 0 }, 'portal/win-l': { show: 0 }, 'portal/win-r': { show: 0 }, right: { dx: -54, y: -156, z: 0.24, size: 0.1 }, widow: { z: 0.26 }, judge: { dx: 58, z: 0.5, show: 0, face: -1 }, rift: { y: -500, z: 1 }, 'rift/rays': { show: 0 }, 'rift/open': { show: 0 }, aura: { dx: -40, y: -80, z: 0.3, size: 0.2, show: 0 }, world: { far: 0 }, sky: { is: 'morning' },
};

const opens = (at) => [['portal/leaf-l portal/leaf-r', at, 0.3, { wide: 0.16 }], ['portal/arch', at, 0.3, { show: 0 }], ['judge', at, 0, { up: 1 }], ['judge', at, 0.25, { show: 1 }]];
const shuts = (at) => [['portal/leaf-l portal/leaf-r', at, 0.2, { wide: 1 }, 'fall'], ['portal/arch', at, 0.2, { show: 1 }], ['judge', at, 0.15, { show: 0 }], ...thump(at + 0.2, 6)];
const knocks = (at, n = 3) => [['widow', at, 0, { pose: 'knocks' }], ...Array.from({ length: n }, (_, i) => at + i * 0.26).flatMap((t) => [['world', t, 0, { shake: 2.4 }], ['world', t + 0.01, 0.22, { shake: 0 }, 'ring']])];
/** One more day, and there she is. */
const day = (at, sky) => [['sky', at, 0.4, 'night'], ['world', at, 0.4, { night: 0.45 }], ['sky', at + 0.6, 0.5, sky], ['world', at + 0.6, 0.5, { night: 0 }]];

export const beats = [
  // «There was a widow in that town who kept coming to him: Give me justice against my opponent.»
  { verse: '42.18.3', lasts: 9.6, cues: [
    ['homes street portal', 0, 0.5, { up: 1 }], ...comes('widow', 0.6, 1.8, -26, 'stands'), ...knocks(2.6), ...opens(3.6), ['widow', 4, 0, { pose: 'asks' }], ...says('right', 4.2, 2.6, 1), ['judge', 5.6, 0, { pose: 'no' }], ['judge', 6.8, 0, { pose: 'points' }], ...shuts(7.8), ['widow', 8.2, 0, { pose: 'stands' }],
  ] },
  // «For a long time he would not.»
  { verse: '42.18.4', lasts: 16, cues: [
    ...day(0.2, 'day'), ...knocks(1.4, 2), ...opens(2.1), ['widow', 2.3, 0, { pose: 'asks' }], ['judge', 2.5, 0, { pose: 'points' }], ...shuts(3.2),
    ...day(3.7, 'storm'), ['air', 4.3, 0.4, { rain: 0.9 }], ...knocks(4.9, 3), ...opens(5.7), ['widow', 5.9, 0, { pose: 'begs' }], ['judge', 6, 0, { pose: 'no' }], ...shuts(6.8), ['air', 7.4, 0.4, { rain: 0 }],
    ...day(7.2, 'noon'), ...knocks(8.5, 4), ['world', 8.5, 0, { at: 'portal', up: 100 }], ['widow', 8.5, 0.4, { dx: -4, z: 0.3 }], ...opens(9.6), ['widow', 9.8, 0, { pose: 'points' }], ['judge', 9.8, 0, { pose: 'hears' }], ...shuts(10.9), ...day(11.3, 'gold'), ['widow', 11.4, 0, { pose: 'sits', face: 1 }], ...day(12.9, 'morning'), ['widow', 14, 0, { pose: 'knocks' }], ...knocks(14, 6), ['world', 14, 1.4, { zoom: 1.2 }],
  ] },
  // «Because this widow keeps troubling me, I will see that she gets justice, so that she does not wear me out.»
  { verse: '42.18.5', lasts: 9, cues: [
    ...knocks(0.2, 4), ...opens(1.5), ['judge', 1.5, 0, { pose: 'hears' }], ['judge', 2.6, 0, { pose: 'tired' }], ['world', 1.6, 1, { zoom: 1 }], ['widow', 2, 0, { pose: 'asks' }], ['widow', 2, 0.5, { dx: -20, z: 0.28 }], ['judge', 4, 0, { pose: 'gives' }], ['judge', 4, 0.6, { dx: 40, z: 0.4 }], ['widow', 5, 0, { pose: 'has' }], ['judge', 5, 0, { pose: 'stands' }], ['widow', 5.6, 0.16, { y: -16 }, 'out'], ['widow', 5.76, 0.2, { y: 0 }, 'fall'], ['judge', 6.4, 0, { pose: 'tired' }], ['widow', 6.6, 0, { face: -1 }],
  ] },
  // «And will not God give justice to his chosen ones, who cry out to him day and night?»
  { verse: '42.18.7', lasts: 8.4, cues: [
    ['judge', 0, 0.4, { show: 0 }], ['portal', 0, 0.6, { show: 0 }], ['widow', 0.2, 0, { pose: 'prays', face: 1 }], ['widow', 0.2, 1, { dx: -4 }], ['sky', 0, 1.6, 'starry'], ['world', 0, 1.6, { night: 0.4 }], ['rift', 1.6, 0, { up: 1 }], ['rift/open', 1.6, 1.2, { show: 1 }], ['rift/rays', 1.8, 1.8, { show: 0.9 }], ['aura', 2, 0, { up: 1, dx: -4 }], ['aura', 2.2, 1.8, { show: 0.95, size: 0.6 }], ['sky', 3.8, 3.6, 'dawn'], ['world', 3.6, 3, { night: 0 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('aura').size *= 1 + 0.04 * swing(time, 2.2); of('rift/rays').turn = 1.6 * swing(time, 0.8);
  if (beat === GOD) of('widow').y -= 2 * Math.abs(swing(time, 1.6));
  if (of('widow').pose === 'knocks') of('widow').turn = 3 * swing(time, 24);
}
