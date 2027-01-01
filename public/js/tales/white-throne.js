// The great white throne, Revelation 20,11–15 (docs/claude/vandring.md). Heaven and earth are gone, and there is nowhere to
// hide. The small stand there as well as the great. What is thrown away first is death itself.
import { acts, each, lent, row, swing, thump } from '../walk-kit.js';

const BOOKS = row('ledger', 5), GREAT = ['king', 'beggar', 'widow', 'child', 'soldier', 'old', 'rich'], DROWNED = ['diver-1', 'diver-2', 'diver-3'], SOULS = [...GREAT, ...DROWNED];
const AT = { king: [-150, 0.42], beggar: [-104, 0.34], widow: [-52, 0.4], child: [-20, 0.28], soldier: [34, 0.42], old: [78, 0.33], rich: [126, 0.38], 'diver-1': [-70, 0.2], 'diver-2': [64, 0.22], 'diver-3': [150, 0.24] };

export const beside = { story: 'den-store-hvite-tronen', verse: '66.20.11', sky: 'day', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), whitethrone: { over: 2, lit: true, sharp: 1.2 }, king: acts('king', 'stands', { over: 7 }), beggar: acts('beggar', 'stands', { over: 7 }), widow: acts('widow', 'stands', { over: 7 }), child: acts('child3', 'stands=child', { over: 8, shadow: 18 }), soldier: acts('roman', 'stands', { over: 7 }), old: acts('old2', 'stands', { over: 7 }), rich: acts('rich', 'stands turns=back grieves walks', { over: 7 }), 'diver-1': acts('fisher', 'stands', { over: 7 }), 'diver-2': acts('woman5', 'stands', { over: 7 }), 'diver-3': acts('young2', 'stands', { over: 7 }), surf: { is: 'beast-sea/surf', behind: true, over: 9, sharp: 0.6 },
  ...each(BOOKS, (i) => (i ? { like: 'ledger-1', limbs: true, over: 5, lit: true } : { over: 5, lit: true })), lifebook: { is: 'beast-sea/lifebook', over: 10, lit: true }, names: { is: 'letter-smyrna/wealth', over: 11, lit: true }, death: { is: 'four-riders/death', over: 8 }, gravemouth: { over: 7 }, firelake: { is: 'white-horse/firelake', behind: true, over: 12, lit: true, sharp: 0.6 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, whitethrone: { dx: 0, y: 6, z: 1, size: 1.1, show: 0 }, ...Object.fromEntries(SOULS.map((name) => [name, { dx: AT[name][0], z: AT[name][1], face: AT[name][0] > 0 ? -1 : 1 }])), ...each(DROWNED, (_, name) => ({ dx: AT[name][0], z: AT[name][1], y: 210 })), surf: { y: 150, z: 0.14 }, ...each(BOOKS, (i) => ({ dx: (i - 2) * 86, y: -250 - (i % 2) * 34, z: 0.8, size: 1, show: 0 })), ...each(BOOKS.map((name) => `${name}/open`), () => ({ show: 0 })), lifebook: { dx: 0, y: -330, z: 0.6, size: 0.5, show: 0 }, names: { dx: -30, y: -366, z: 0.59, size: 0.4, show: 0 }, death: { dx: -76, y: -14, z: 0.34, size: 1.1, show: 0 }, gravemouth: { dx: 74, y: -14, z: 0.36, size: 0.9, show: 0 }, firelake: { y: 260, z: 0.24, wide: 1.3 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // «I saw a great white throne, and him who sat on it. Earth and heaven fled from his face, and there was no place found for them.»
  { verse: '66.20.11', lasts: 10, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], ['whitethrone', 1.6, 0, { up: 1 }], ['whitethrone', 1.6, 1.8, { show: 1 }], ['sky', 2.6, 2.6, 'silent'], ['ridge', 3, 3, { y: 260, show: 0 }, 'fall'], ['groves', 3.3, 2.8, { y: 260, show: 0 }, 'fall'], ['track', 3.7, 2.6, { y: 300, show: 0 }, 'fall'], ...thump(3.2, 4), ['world', 5.6, 0, { bare: 1 }], ['whitethrone/light', 5, 2, { size: 1.3 }],
  ] },
  // «I saw the dead, great and small, standing before the throne. And books were opened, and another book, the book of life. And the sea gave back the dead that were in it.»
  { verse: '66.20.12-13', lasts: 16, cues: [
    ['ridge groves track', 0, 0, { up: 0 }], ...GREAT.map((name, i) => [name, 0.6 + i * 0.42, 0.6, { up: 1 }, 'smooth']), ['surf', 4, 0, { up: 1 }], ['surf', 4, 1.2, { y: -14 }, 'out'], [DROWNED.join(' '), 4.8, 0, { up: 1 }], ...DROWNED.map((name, i) => [name, 5 + i * 0.5, 1.6, { y: 0 }, 'out']), ['surf', 7.6, 1.4, { y: 150 }], [BOOKS.join(' '), 8, 0, { up: 1 }], ...BOOKS.flatMap((name, i) => [[name, 8.1 + i * 0.3, 0.5, { show: 1 }], [`${name}/open`, 9 + i * 0.3, 0.4, { show: 1 }], [`${name}/shut`, 9 + i * 0.3, 0.3, { show: 0 }]]), ['lifebook', 11.6, 0, { up: 1 }], ['lifebook', 11.6, 1.4, { show: 1, size: 0.94 }, 'out'], ['names', 13, 0, { up: 1 }], ['names', 13, 1, { show: 1, size: 0.7 }],
  ] },
  // «Each one was judged by what he had done. Death and the realm of the dead were thrown into the lake of fire. And if anyone was not found written in the book of life, he was thrown into the lake of fire.»
  { verse: '66.20.13-15', lasts: 18, cues: [
    [BOOKS.join(' '), 0.2, 0.8, { show: 0 }], ['surf', 0, 0, { up: 0 }], ...SOULS.filter((name) => name !== 'rich').map((name, i) => [name, 0.8 + i * 0.16, 1.4, { show: 0.0 }]), ['rich', 0.8, 1, { show: 0 }], ['death gravemouth', 1.6, 0, { up: 1 }], ['death gravemouth', 1.6, 0.9, { show: 1 }], ['firelake', 2.6, 0, { up: 1 }], ['firelake', 2.6, 1.4, { y: 20 }, 'out'], ['death', 4.2, 1, { y: -210, turn: -30 }, 'out'], ['gravemouth', 4.5, 1, { y: -180, turn: 30 }, 'out'], ['death', 5.2, 0.9, { y: 230, turn: -100 }, 'fall'], ['gravemouth', 5.5, 0.9, { y: 230, turn: 90 }, 'fall'], ['death gravemouth', 6.4, 0.2, { show: 0 }], ...thump(6.1, 9), ['firelake', 7.2, 1.4, { y: 130 }], ['lifebook/glow', 7.4, 1.6, { size: 1.3 }], ['rich', 8.4, 0, { dx: 6, z: 0.34, pose: 'turns', show: 0 }], ['rich', 8.4, 0.8, { show: 1 }], ['names', 10, 1.2, { show: 0.25 }], ['rich', 11.6, 0, { pose: 'grieves', face: 1 }], ['world', 11.6, 3, { night: 0.3 }], ['rich', 13.4, 0, { pose: 'walks' }], ['rich', 13.4, 3, { dx: 190, x: 30 }, 'even'], ['firelake', 13.2, 2, { y: 60 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('whitethrone/light').size *= 1 + 0.03 * swing(time, 1.7); of('whitethrone/glow').size = 1 + 0.02 * swing(time, 1.3); of('lifebook/glow').size *= 1 + 0.05 * swing(time, 1.8); of('names').turn = 8 * swing(time, 1); of('firelake/back').tall = 1 + 0.14 * swing(time, 6); of('firelake/front').tall = 1 + 0.14 * swing(time, 7, 1); of('surf').dx += 20 * swing(time, 0.8); }
