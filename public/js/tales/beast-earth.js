// The beast from the earth, Revelation 13,11–18 (docs/claude/vandring.md). It looks like a lamb. Its shadow does not.
// The number has no number here: what can be seen of it is a stall where some get bread, and some do not.
import { acts, each, lent, row, swing, thump } from '../walk-kit.js';


const FOLK = row('folk', 5), TOKENS = row('token', 2), LIGHTS = row('light', 3);

export const beside = { story: 'dyret-fra-jorden-og-merket', verse: '66.13.11', sky: 'evening', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), gape: { is: 'woman-dragon/gape', over: 3 }, mild: { over: 7, sharp: 1.2 }, shadow: { over: 4, sharp: 0.8 }, firefall: { over: 9, lit: true }, image: { over: 6, lit: 'breath', sharp: 1.1 }, ...each(FOLK, (i) => acts(['man4', 'woman2', 'rich', 'servant', 'old2'][i], 'stands wonders shields=guard kneels', { over: 8 })),
  stall: { over: 5, sharp: 1.1 }, seller: acts('merchant2', 'stands gives+bread points shields=guard', { over: 4 }), ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), buyer: acts('rich', 'walks holds=carry+breadbasket gives', { over: 9 }), buyer2: acts('soldier2', 'walks gives holds=hold+bread', { over: 9 }), father: acts('man9', 'walks gives stands grieves', { over: 9 }), mother: acts('woman3', 'walks stands', { over: 8 }), child: acts('child', 'walks=child stands=child', { over: 10, shadow: 18 }), ...each(TOKENS, (i) => (i ? { like: 'token-1', over: 14, lit: true } : { over: 14, lit: true })), ...each(LIGHTS, (i) => (i ? { like: 'light-1', limbs: true, over: 15, lit: true } : { is: 'sealed-144/sealmark', over: 15, lit: true })),
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, gape: { dx: 20, z: 0.42, size: 0.2, show: 0 }, mild: { dx: 20, y: 190, z: 0.4, size: 0.1, show: 0 }, shadow: { dx: -36, y: -4, z: 0.62, size: 0.5, show: 0 }, firefall: { dx: -46, z: 0.44, show: 0 }, 'firefall/all': { tall: 0.02 }, 'firefall/blaze': { show: 0, size: 0.3 }, image: { dx: -6, z: 0.46, size: 1.3 }, 'image/breath': { show: 0 }, ...each(FOLK, (i) => ({ dx: [-132, -98, 112, 146, -62][i], z: [0.3, 0.24, 0.28, 0.34, 0.2][i], face: i === 2 || i === 3 ? -1 : 1 })),
  stall: { dx: 44, z: 0.42 }, seller: { dx: 52, z: 0.45, face: -1 }, street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, buyer: { dx: -250, x: -60, z: 0.27, pose: 'walks' }, buyer2: { dx: -250, x: -60, z: 0.27, pose: 'walks' }, father: { dx: -250, x: -60, z: 0.27, pose: 'walks' }, mother: { dx: -290, x: -60, z: 0.3, pose: 'walks' }, child: { dx: -270, x: -60, z: 0.23 }, ...each(TOKENS, () => ({ dx: -6, y: -88, z: 0.255, size: 0.9, show: 0 })), ...each(LIGHTS, (i) => ({ dx: [-96, -134, -112][i], y: [-132, -128, -92][i], z: 0.22, size: 0.18, show: 0 })), world: { far: 0 }, sky: { is: 'evening' },
};
const LAND = 'ridge groves track';
/** Somebody comes to the stall, holds out his hand, and the mark is on it. */
const buys = (name, n, at) => [[name, at, 0, { up: 1 }], [name, at, 1.4, { dx: -22, x: 0 }, 'even'], [name, at + 1.4, 0, { pose: 'gives' }], [TOKENS[n], at + 1.6, 0, { up: 1 }], [TOKENS[n], at + 1.6, 0.3, { show: 1 }, 'pop'], ['seller', at + 2, 0, { pose: 'gives' }], [TOKENS[n], at + 2.4, 0.2, { show: 0 }], [name, at + 2.5, 0, { pose: 'holds' }], ['seller', at + 2.7, 0, { pose: 'stands' }], [name, at + 2.9, 1.3, { dx: 260, x: 60 }, 'even']];

export const beats = [
  // «I saw another beast coming up out of the earth. It had two horns like a lamb, but it spoke like a dragon.»
  { verse: '66.13.11-12', lasts: 10.6, cues: [
    [LAND, 0, 0.5, { up: 1 }], [FOLK.slice(0, 4).join(' '), 0.5, 0.4, { up: 1 }, 'pop', 0.1], ['gape', 1, 0, { up: 1 }], ['gape', 1, 0.8, { show: 1, size: 1.2 }], ...thump(1.2, 5), ['mild', 1.6, 0, { up: 1 }], ['mild', 1.6, 1.6, { y: 0, size: 1, show: 1 }, 'out'], ['gape', 3.4, 0.8, { size: 0.2, show: 0 }], [FOLK.slice(0, 4).join(' '), 3.6, 0, { pose: 'wonders' }, 'smooth', 0.2], ['shadow', 5, 0, { up: 1 }], ['shadow', 5, 2.4, { show: 0.72, size: 1.5 }, 'out'], ['world', 5, 2, { night: 0.2 }], ...thump(6.4, 4),
  ] },
  // «It did great signs, and made fire come down from heaven in front of people.»
  { verse: '66.13.13', lasts: 8.4, cues: [
    ['mild', 0.3, 0.6, { turn: -3 }], ['firefall', 1, 0, { up: 1, show: 1 }], ['firefall/all', 1, 0.5, { tall: 1 }, 'fall'], ['firefall/blaze', 1.5, 0.5, { show: 1, size: 1.1 }, 'pop'], ...thump(1.5, 7), ['firefall/all', 2.6, 0.5, { show: 0 }], [FOLK.slice(0, 4).join(' '), 1.7, 0, { pose: 'shields' }, 'smooth', 0.1], [FOLK.slice(0, 4).join(' '), 4.6, 0, { pose: 'wonders' }, 'smooth', 0.2], ['firefall/blaze', 5.4, 1, { size: 0.5, show: 0 }], ['mild', 3, 0.6, { turn: 0 }],
  ] },
  // «It told them to make an image of the first beast, and it was allowed to give breath to the image, so that it could speak.»
  { verse: '66.13.14-15', lasts: 9.4, cues: [
    ['firefall', 0, 0, { up: 0 }], ['mild', 0.2, 1.4, { dx: 250, x: 60 }, 'smooth'], ['shadow', 0.2, 1.4, { dx: 250, x: 60, show: 0.3 }, 'smooth'], ['image', 1, 0.8, { up: 1 }, 'smooth'], ...thump(1.8, 6), ['folk-5', 1.4, 0.4, { up: 1 }, 'pop'], ['image/breath', 3.4, 1, { show: 1 }], ['image/breath', 4.4, 0.8, { size: 1.3 }], ['image/breath', 5.2, 0.8, { size: 1 }], [FOLK.slice(0, 4).join(' '), 4.4, 0, { pose: 'kneels' }, 'smooth', 0.25], ['folk-5', 6, 0, { pose: 'stands', face: -1 }], ['folk-5', 7, 2, { dx: -250, x: -60 }],
  ] },
  // «No one could buy or sell without having the mark.»
  { verse: '66.13.16-18', lasts: 17, cues: [
    [`${LAND} image mild shadow ${FOLK.join(' ')}`, 0, 0.4, { up: 0 }], ['sky', 0, 1, 'dusk'], ['town street', 0.2, 0.5, { up: 1 }], ['stall seller', 0.4, 0.4, { up: 1 }], ...buys('buyer', 0, 1), ...buys('buyer2', 1, 4.6), ['father mother child', 8.4, 0, { up: 1 }], ['father', 8.4, 1.6, { dx: -22, x: 0 }, 'even'], ['mother', 8.5, 1.6, { dx: -84, x: 0 }, 'even'], ['child', 8.5, 1.6, { dx: -54, x: 0 }, 'even'], ['father', 10, 0, { pose: 'gives' }], ['mother', 10.1, 0, { pose: 'stands' }], ['seller', 10.8, 0, { pose: 'shields' }], ['father', 11.8, 0, { pose: 'grieves' }], ['father', 12.8, 0, { pose: 'walks', face: -1 }], ['mother child', 12.8, 0, { face: -1 }], ['father', 12.8, 1, { dx: -66 }, 'even'], ['mother', 12.8, 1, { dx: -134 }, 'even'], ['child', 12.8, 1, { dx: -104 }, 'even'], ['father', 13.9, 0, { pose: 'stands' }], [LIGHTS.join(' '), 14, 0, { up: 1 }], ...LIGHTS.map((name, i) => [name, 14.1 + i * 0.35, 0.6, { show: 1 }]), ['light-1', 14, 0, { dx: -66, y: -138 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) {
  of('shadow').turn = 1.6 * swing(time, 1.3); of('mild/head').turn = 4 * swing(time, 1.1); of('firefall/blaze').tall = 1 + 0.14 * swing(time, 8); LIGHTS.forEach((name, i) => { of(`${name}/glow`).size *= 1 + 0.14 * swing(time, 2.4, i); });
}
