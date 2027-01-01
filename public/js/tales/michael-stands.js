// Michael stands up, Daniel 12 (docs/claude/vandring.md). The last thing Daniel hears is not an answer to what he asks.
// It is that he can go and rest, and that he will get up again.
import { acts, each, lent, row, swing, thump } from '../walk-kit.js';

const SLEEPERS = ['one', 'two', 'three', 'four'], STARS = row('star', 7), GRAVES = row('grave', 4);

export const beside = { story: 'mikael-star-fram-og-de-dode-vakner', verse: '27.12.2', sky: 'storm', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), mikael: acts('mikael', 'stands=guard+spear raises=raise+sword', { over: 5, lit: true }), mother: acts('woman2', 'shields=guard stands raises=raise', { over: 8 }), man: acts('man4', 'shields=guard stands raises=raise', { over: 8 }), child: acts('child2', 'sits stands=child', { over: 9, shadow: 18 }), lifebook: { is: 'beast-sea/lifebook', over: 7, lit: true }, ...each(GRAVES, (i) => (i ? { like: 'grave-1', over: 5 } : { is: 'graves@80,110*.9', over: 5 })),
  ...each(SLEEPERS, (i) => acts(['old3:linen/linen', 'woman3:linen/linen', 'young2:linen/linen', 'oldwoman:linen/linen'][i], 'lies sits stands raises=raise', { over: 7, lit: true })), turned: acts('rich:black/grey', 'lies sits turns=back', { over: 7 }), ...each(STARS, (i) => (i ? { like: 'star-1', over: 4, lit: true } : { is: 'ram-goat/thrown-1', over: 4, lit: true })),
  river: { is: 'seven-trumpets/stream', behind: true, over: 2, sharp: 0.6 }, 'bank-l': acts('angel', 'speaks points', { over: 7, lit: true }), 'bank-r': acts('angel2', 'speaks points', { over: 7, lit: true }), shiningman: { is: 'daniel-tigris/shiningman', over: 6, lit: true, sharp: 1.2 }, daniel: acts('daniel', 'holds=hold+scroll stands wonders heart=heart walks lies speaks', { over: 9 }), roll: { is: 'lamb-scroll/scroll', over: 10, lit: true }, bed: { is: 'bed@80,110*1.5', over: 6 }, shaft: { is: 'saul-conversion/shaft', over: 4, lit: true, sharp: 0.5 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, mikael: { dx: 20, y: -760, z: 0.62, size: 1.5 }, mother: { dx: -56, z: 0.32 }, man: { dx: 64, z: 0.34, face: -1 }, child: { dx: 4, z: 0.28, pose: 'sits' }, lifebook: { dx: 0, y: -420, z: 0.5, size: 0.9, show: 0 }, ...each(GRAVES, (i) => ({ dx: [-150, -52, 56, 156][i], z: [0.6, 0.66, 0.64, 0.6][i], size: 0.9 })), ...each(SLEEPERS, (i) => ({ dx: [-136, -58, 30, 110][i], z: [0.34, 0.42, 0.33, 0.42][i], show: 0, pose: 'lies' })), turned: { dx: 156, z: 0.3, show: 0, pose: 'lies' }, ...each(STARS, (i) => ({ dx: -160 + i * 54, y: -300 - (i * 71) % 190, z: 0.8, size: 1.2, show: 0 })),
  river: { z: 0.56 }, 'river/bitter': { show: 0 }, 'bank-l': { dx: -140, z: 0.4 }, 'bank-r': { dx: 146, z: 0.66, size: 1.1, face: -1 }, shiningman: { dx: 24, y: -60, z: 0.54, size: 1.16, show: 0 }, 'shiningman/raised': { show: 0 }, daniel: { dx: -62, z: 0.28 }, roll: { dx: -52, y: -110, z: 0.27, size: 0.5, show: 0 }, 'roll/open': { show: 0 }, bed: { dx: 8, z: 0.4 }, shaft: { dx: 8, y: 0, z: 0.44, show: 0 }, world: { far: 0 }, sky: { is: 'storm' },
};
const LAND = 'ridge groves track', DEAD = SLEEPERS.join(' ');

export const beats = [
  // «At that time Michael shall stand up, the great prince who keeps watch over your people. It shall be a time of distress. But your people shall be saved, everyone who is found written in the book.»
  { verse: '27.12.1', lasts: 11.6, cues: [
    [LAND, 0, 0.5, { up: 1 }], ['mother man child', 0.4, 0.4, { up: 1 }, 'pop', 0.12], ['mother man', 1, 0, { pose: 'shields' }], ['world', 0.4, 1, { night: 0.3 }], ...thump(1.6, 5), ['mikael', 2.2, 0, { up: 1 }], ['mikael', 2.2, 1.4, { y: -10 }, 'out'], ...thump(3.6, 8), ['mikael', 4.4, 0, { pose: 'raises' }], ['world', 4, 2, { night: 0 }], ['sky', 4, 3, 'dawn'], ['lifebook', 5.6, 0, { up: 1 }], ['lifebook', 5.6, 1, { show: 1 }], ['mother man', 7.6, 0, { pose: 'stands' }, 'smooth', 0.2], ['child', 8, 0, { pose: 'stands' }],
  ] },
  // «Many of those who sleep in the dust of the earth shall wake, some to eternal life, and some to shame. The wise shall shine like the bright sky, like the stars for ever and ever.»
  { verse: '27.12.2-3', lasts: 14, cues: [
    ['mikael mother man child lifebook', 0, 0.6, { up: 0 }], ['sky', 0, 1, 'night'], [GRAVES.join(' '), 0.2, 0.5, { up: 1 }], [`${DEAD} turned`, 1.6, 0, { up: 1 }], [`${DEAD} turned`, 1.6, 1.2, { show: 1 }, 'smooth', 0.16], ...SLEEPERS.flatMap((name, i) => [[name, 3.4 + i * 0.5, 0, { pose: 'sits' }], [name, 4.6 + i * 0.5, 0, { pose: 'stands' }]]), ['turned', 5, 0, { pose: 'sits' }], ['turned', 6.4, 0, { pose: 'turns' }], ['sky', 4, 2, 'starry'], [STARS.join(' '), 6.6, 0, { up: 1 }], ...STARS.map((name, i) => [name, 6.8 + i * 0.4, 0.6, { show: 1 }, 'pop']), [DEAD, 8, 0, { pose: 'raises' }, 'smooth', 0.2], [GRAVES.join(' '), 7, 1.4, { show: 0 }],
  ] },
  // «Hide these words, Daniel, and seal the book. Two others stood there, one on each side of the river. And the man in linen, above the water, raised both his hands to heaven and swore by him who lives for ever.»
  { verse: '27.12.4-7', lasts: 13, cues: [
    [`${DEAD} turned`, 0, 0.6, { up: 0 }], ['river', 0.2, 0.5, { up: 1 }], ['daniel', 0.4, 0.4, { up: 1 }], ['daniel', 0.5, 0, { pose: 'holds' }], ['roll', 1.4, 0, { up: 1 }], ['roll', 1.4, 0.6, { show: 1 }, 'pop'], ['roll', 2.6, 0.3, { size: 0.44 }, 'fall'], ...thump(2.8, 3), ['roll', 3, 0.4, { size: 0.5 }, 'pop'], ['bank-l', 3.8, 0.5, { up: 1 }], ['bank-r', 4.4, 0.5, { up: 1 }], ['shiningman', 5.4, 0, { up: 1 }], ['shiningman', 5.4, 1.2, { show: 1 }], ['bank-l', 7, 0, { pose: 'points' }], ['shiningman/raised', 8.4, 0.6, { show: 1 }], ['shiningman/glow', 8.4, 1.2, { size: 1.24 }, 'out'], ['roll', 9, 0.8, { show: 0 }], ['daniel', 9.4, 0, { pose: 'wonders' }],
  ] },
  // «I heard it, but did not understand. Lord, how will it end? Go, Daniel. Go on to the end. You shall rest, and rise to what is yours when the days are over.»
  { verse: '27.12.8-13', lasts: 14, cues: [
    ['daniel', 0.4, 0, { pose: 'speaks' }], ['bank-l bank-r', 0.6, 1, { show: 0 }], ['shiningman', 2.4, 1.4, { show: 0 }], ['daniel', 3, 0, { pose: 'heart' }], ['daniel', 4, 0, { pose: 'walks' }], ['river', 4, 1, { show: 0 }], ['bed', 4.4, 0.5, { up: 1 }], ['daniel', 4, 1.8, { dx: 4, z: 0.38 }, 'even'], ['daniel', 6, 0, { pose: 'lies', y: -34, dx: 8 }], [STARS.join(' '), 6, 2, { show: 0.3 }], ['world', 6.2, 1.4, { night: 0.36 }], ['sky', 8, 3, 'dawn'], ['world', 8, 2.4, { night: 0 }], ['shaft', 8.8, 0, { up: 1 }], ['shaft', 8.8, 1.2, { show: 0.8 }], ['daniel', 10.4, 0, { pose: 'stands', y: 0, z: 0.32 }], ['sky', 10.6, 2.4, 'sunrise'], ['bed', 10.6, 0.8, { show: 0 }], [STARS.join(' '), 10, 1, { show: 0 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('lifebook/glow').size *= 1 + 0.05 * swing(time, 1.8); STARS.forEach((name, i) => { of(name).size *= 1 + 0.16 * swing(time, 2, i); }); of('shiningman/face').size *= 1 + 0.05 * swing(time, 3); of('shiningman/glow').size *= 1 + 0.02 * swing(time, 1.6); of('river').dx += 14 * swing(time, 0.8); }
