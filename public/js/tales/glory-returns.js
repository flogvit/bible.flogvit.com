// The glory comes back, Ezekiel 43,1–9 (docs/claude/vandring.md). The same wheels by the same road, the other way: it left
// through the east gate, and it comes in by it.
import { acts, chariotMoves, each, swing } from '../walk-kit.js';

const FOLK = ['one', 'two', 'three', 'four'];

export const beside = { story: 'herrens-herlighet-kommer-til-tempelet', verse: '26.43.2', sky: 'night', land: 'hills' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, groves: { is: 'prodigal-son/groves', behind: true, over: 1, sharp: 0.5 }, temple: { is: 'new-temple/hightemple', over: 3, sharp: 1.2 }, within: { is: 'jesus-birth/glow', over: 4, lit: true }, fog: { is: 'glass-sea/glory', over: 5, lit: true }, chariot: { is: 'ezekiel-wheels/chariot', over: 6, lit: true, sharp: 1.3 }, bronze: acts('man:saffron/linen', 'points stands=hold speaks', { over: 7, lit: true }), seer: acts('esekiel', 'stands shields=guard falls=bow kneels=plead raises=raise', { over: 9 }), breath: { is: 'sealed-144/gust-1', over: 10, lit: true }, ...each(FOLK, (i) => acts(['man4', 'woman2', 'young2', 'oldwoman'][i], i % 2 ? 'walks cheers raises=raise' : 'walks raises=raise', { over: 8 })), child: acts('child2', 'walks=child cheers=childup', { over: 9, shadow: 18 }),
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, temple: { dx: -34, z: 0.84, size: 1.1 }, within: { dx: -34, y: -60, z: 0.83, size: 1, show: 0 }, fog: { dx: -34, y: -70, z: 0.82, size: 0.3, show: 0 }, chariot: { dx: 360, x: 90, y: -200, z: 1.4, size: 0.3, show: 0 }, 'chariot/bolt': { show: 0 }, bronze: { dx: -128, z: 0.42, size: 1.1 }, seer: { dx: -60, z: 0.28 }, breath: { dx: -330, x: -60, y: -40, z: 0.27 }, ...each(FOLK, (i) => ({ dx: i % 2 ? 300 : -300, x: i % 2 ? 60 : -60, z: [0.36, 0.38, 0.3, 0.32][i], face: i % 2 ? -1 : 1, pose: 'walks' })), child: { dx: 300, x: 60, z: 0.26, face: -1 }, world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // «The glory of the God of Israel came from the east. His voice was like the sound of many waters, and the earth shone with his glory. And I fell on my face.»
  { verse: '26.43.1-3', lasts: 13, cues: [
    ['ridge groves', 0, 0.5, { up: 1 }], ['temple', 0.2, 0.5, { up: 1 }], ['bronze seer', 0.5, 0.4, { up: 1 }], ['chariot', 2, 0, { up: 1 }], ['chariot', 2, 1, { show: 1 }], ['chariot', 2, 6.4, { dx: 128, x: 0, y: -130, z: 0.9, size: 0.72 }, 'smooth'], ['sky', 2.4, 3, 'dawn'], ['seer', 4, 0, { pose: 'shields' }], ['sky', 6, 3, 'gold'], ['seer', 8.4, 0, { pose: 'falls' }],
  ] },
  // «The glory of the Lord came into the house through the gate that faces east. The spirit lifted me up, and the glory of the Lord filled the house.»
  { verse: '26.43.4-5', lasts: 12, cues: [
    ['chariot', 0.4, 3.2, { dx: -34, y: -40, z: 0.85, size: 0.42 }, 'smooth'], ['chariot', 3.4, 1, { show: 0, size: 0.3 }], ['within', 3.2, 0, { up: 1 }], ['within', 3.2, 1.6, { show: 1, size: 2.2 }, 'out'], ['fog', 4, 0, { up: 1 }], ['fog', 4, 3, { show: 0.86, size: 1 }, 'out'], ['breath', 5, 0, { up: 1 }], ['breath', 5, 2.2, { dx: 330, x: 60 }, 'even'], ['seer', 6, 0, { pose: 'kneels' }], ['bronze', 7, 0, { pose: 'stands' }], ['seer', 8.4, 0, { pose: 'raises' }],
  ] },
  // «This is the place of my throne. Here I will live among the people of Israel for ever.»
  { verse: '26.43.6-9', lasts: 10, cues: [
    ['fog', 0.4, 2.6, { show: 0.3 }], ['sky', 0.4, 3, 'morning'], [`${FOLK.join(' ')} child`, 0.8, 0, { up: 1 }], ...FOLK.map((name, i) => [name, 1 + i * 0.3, 2.8, { dx: [-118, 120, 14, 66][i], x: 0 }, 'even']), ['child', 1.6, 2.6, { dx: 92, x: 0 }, 'even'], ['bronze', 0.8, 1, { dx: -150 }], ...FOLK.map((name, i) => [name, 4 + i * 0.3, 0, { pose: i % 2 ? 'cheers' : 'raises' }]), ['child', 4.4, 0, { pose: 'cheers' }], ['within', 4, 2, { size: 2.6 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { chariotMoves(of, time, 'chariot', 1.3); of('chariot').y += 5 * swing(time, 1.2); of('within').size *= 1 + 0.03 * swing(time, 1.6); of('fog').turn = 1.6 * swing(time, 0.8); }
