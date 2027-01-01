// Peter’s mother-in-law, Mark 1,29–31 and its two others (docs/claude/vandring.md). A hand, and the fever is gone. Then
// there is food on the table.
import { acts, each, row, swing } from '../walk-kit.js';

const [FEVER, HAND, SERVES] = [0, 1, 2];
const STEAM = row('steam', 2);

export const beside = { story: 'peters-svigermor', verse: '41.1.31 40.8.15 42.4.39', sky: 'noon', land: 'city' };

export const cast = {
  room: { is: 'annunciation/room', behind: true, sharp: 0.55, travels: 110 }, bed: { is: 'through-the-roof/mat', over: 4, shadow: 60 }, woman: acts('oldwoman', 'lies sits stands gives+breadbasket wonders', { over: 7 }), feber: { over: 6, lit: true }, jesus: acts('jesus', 'walks stands tends reaches sits lifts', { over: 6, lit: true }), peter: acts('peter', 'walks points begs stands cheers sits lifts', { over: 5 }), andrew: acts('andreas', 'stands wonders sits', { over: 4 }),
  table: { is: 'table@80,110*1.25', over: 9 }, pot: { is: 'cauldron@80,110*0.8', over: 5 }, ...each(STEAM, (i) => (i ? { like: 'steam-1', over: 12 } : { over: 12, lit: true })), cloth: { is: '#loaves', over: 11 },
};

export const first = {
  room: { z: 0.54 }, bed: { dx: 62, z: 0.3 }, woman: { dx: 62, y: -12, z: 0.29, face: -1, pose: 'lies' }, feber: { dx: 66, y: -26, z: 0.28 }, jesus: { dx: -250, x: -90, z: 0.27, pose: 'walks' }, peter: { dx: -250, x: -90, z: 0.34, pose: 'walks' }, andrew: { dx: 128, z: 0.4, face: -1 }, table: { dx: 0, z: 0.2 }, pot: { dx: 120, z: 0.34 }, ...each(STEAM, (i) => ({ dx: 118 + i * 8, y: -50, z: 0.33, show: 0 })), cloth: { dx: 4, y: -46, z: 0.19, size: 0.9, show: 0 }, world: { far: 0, bare: 1 }, sky: { is: 'noon' },
};

export const beats = [
  // «Simon’s mother-in-law lay in bed with a fever, and they told him about her at once.»
  { verse: '41.1.30 40.8.14 42.4.38', lasts: 7.2, cues: [['room', 0, 0.5, { up: 1 }], ['bed', 0.3, 0.3, { up: 1 }], ['woman', 0.5, 0.4, { up: 1 }], ['andrew', 0.7, 0.4, { up: 1 }, 'pop'], ['feber', 0.9, 0.5, { up: 1 }], ['peter', 1.6, 0, { up: 1 }], ['peter', 1.6, 1.7, { dx: -28, x: 0 }, 'even'], ['jesus', 2.2, 0, { up: 1 }], ['jesus', 2.2, 1.9, { dx: -84, x: 0 }, 'even'], ['peter', 3.3, 0, { pose: 'points' }], ['jesus', 4.1, 0, { pose: 'stands' }], ['peter', 5, 0, { pose: 'begs', face: -1 }]] },
  // «He went to her, took her hand and raised her up. The fever left her.»
  { verse: '41.1.31 40.8.15 42.4.39', lasts: 8.2, cues: [['peter', 0.2, 0, { pose: 'stands', face: 1 }], ['peter', 0.2, 0.8, { dx: -66, z: 0.42 }], ['jesus', 0.4, 0, { pose: 'walks' }], ['jesus', 0.4, 1.1, { dx: -4, z: 0.3 }, 'even'], ['world', 0, 0, { at: 'woman', up: 50 }], ['world', 0.8, 1.6, { zoom: 1.45 }], ['jesus', 1.5, 0, { pose: 'tends' }], ['feber', 2.6, 1.4, { show: 0, size: 1.5, y: -90 }, 'out'], ['woman', 4, 0, { pose: 'sits' }], ['jesus', 4.6, 0, { pose: 'reaches' }], ['woman', 5.4, 0, { pose: 'stands', y: 0 }], ['woman', 5.4, 0.4, { dx: 48, z: 0.27 }], ['world', 5.4, 1.4, { zoom: 1 }], ['andrew', 5.8, 0, { pose: 'wonders' }], ['peter', 6, 0, { pose: 'cheers' }]] },
  // «… and she served them.»
  { verse: '41.1.31 40.8.15 42.4.39', lasts: 8, cues: [['bed', 0, 0.4, { up: 0 }], ['table', 0.3, 0.4, { up: 1 }], ['pot', 0.4, 0.4, { up: 1 }], ['jesus', 0.2, 0, { dx: -20, y: -8, z: 0.28, pose: 'sits', face: 1 }], ['peter', 0.3, 0, { dx: -84, y: -8, z: 0.29, pose: 'sits' }], ['andrew', 0.4, 0, { dx: 52, y: -8, z: 0.3, pose: 'sits' }], ['woman', 0, 0, { dx: 112, z: 0.24, pose: 'gives', face: -1 }], [STEAM.join(' '), 0.8, 0, { up: 1 }], [STEAM.join(' '), 0.8, 0.6, { show: 0.8 }], ['woman', 2, 1.4, { dx: 70, z: 0.16 }, 'even'], ['woman', 3.6, 0, { pose: 'stands' }], ['cloth', 3.5, 0, { up: 1 }], ['cloth', 3.5, 0.2, { show: 1 }], ['peter', 4.2, 0, { pose: 'lifts' }], ['jesus', 4.6, 0, { pose: 'lifts' }], ['woman', 5.2, 0, { pose: 'wonders' }]] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('feber').size *= 1 + 0.06 * swing(time, 3.4); of('feber/waves').y = 4 * swing(time, 2.2);
  STEAM.forEach((name, i) => { const t = (time * 0.5 + i * 0.5) % 1; const it = of(name); it.y -= 34 * t; it.show *= 1 - t; it.x += 3 * swing(time, 2, i * 3); });
  if (beat === SERVES && since > 2 && since < 3.4) of('woman').y -= 3 * Math.abs(swing(time, 9));
}
