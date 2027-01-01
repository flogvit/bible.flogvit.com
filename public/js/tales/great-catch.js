// The great catch, Luke 5,1–11 (docs/claude/vandring.md). The lake is cut through, so that we see what they cannot:
// nothing at all, a whole night long, and then every fish there is.
import { acts, each, lent, limbs, row, swing } from '../walk-kit.js';

const [TAUGHT, DEEP, FULL, KNEELS, LEAVES] = [0, 1, 2, 3, 4];
const FOLK = row('folk', 5), FISH = row('fish', 10), INSIDE = limbs('bag/f', 8), FOUR = ['peter', 'andrew', 'james', 'john'];

export const beside = { story: 'den-store-fiskefangsten', verse: '42.5.6', sky: 'morning', land: 'galilee' };

export const cast = {
  hills: { is: 'storm-calmed/hills', behind: true, sharp: 0.4 }, shore: { is: 'disciples-called/shore', behind: true, over: 2 }, deep: { behind: true, over: 1, sharp: 0.6, travels: 120 }, lip: { over: 9, sharp: 0.6 }, boat: { is: 'storm-calmed/boat', behind: true, over: 5 }, mast: { is: 'storm-calmed/mast', behind: true, over: 3 }, 'boat-2': { like: 'boat', limbs: true, behind: true, over: 5 }, 'mast-2': { like: 'mast', limbs: true, behind: true, over: 3 }, heap: { over: 5 }, 'heap-2': { like: 'heap', over: 5 }, bag: { over: 8, sharp: 1.1 },
  ...each(FISH, (i) => (i < 3 ? { is: `day-5/fish-${i + 1}`, over: 7 } : { like: `fish-${(i % 3) + 1}`, limbs: true, over: 7 })), jesus: acts('jesus', 'tells stands points reaches walks sits', { over: 4, lit: true }), peter: acts('peter', 'stands pulls calls=talk kneels=plead wonders points throws=reach walks sits weeps', { over: 4 }), andrew: acts('andreas', 'stands pulls throws=reach wonders calls=raise walks', { over: 4 }), james: acts('jakob-sebedeus', 'stands pulls wonders walks', { over: 4 }), john: acts('johannes-apostel', 'stands pulls wonders walks', { over: 4 }), ...each(FOLK, (i) => acts(['man4', 'woman2', 'old', 'woman5', 'child2'][i], i === 4 ? 'stands=child cheers=childup' : 'stands wonders', { over: 7 })), catch: { is: 'disciples-called/catch', over: 14, sharp: 1.3 },
};

/** The boat and who is in it, high up, with the lake under it. */
const ON = { y: -128, size: 0.8 }, IN = { y: -176, size: 0.84 };
export const first = {
  hills: { z: 2.2 }, 'hills/lights': { show: 0 }, shore: { z: 0.6 }, deep: { y: -156, z: 0.52 }, lip: { y: -156, z: 0.47 }, boat: { dx: 30, y: -4, z: 0.57, size: 0.72 }, 'boat/oar': { show: 0 }, mast: { dx: 30, y: -4, z: 0.59, size: 0.72 }, 'mast/sail': { show: 0 }, 'boat-2': { dx: 330, x: 50, z: 0.49, ...ON, face: -1 }, 'boat-2/oar': { show: 0 }, 'mast-2': { dx: 330, x: 50, z: 0.51, ...ON, face: -1 }, 'mast-2/sail': { show: 0 }, heap: { dx: 0, y: -184, z: 0.494, size: 0.1, show: 0 }, 'heap-2': { dx: 90, y: -184, z: 0.494, size: 0.1, show: 0 }, bag: { dx: 52, y: -172, z: 0.48, show: 0, tall: 0.3 }, ...each(INSIDE, () => ({ show: 0 })), ...each(FISH, (i) => ({ dx: i % 2 ? 330 : -330, x: i % 2 ? 70 : -70, y: -110 + (i % 5) * 26, z: 0.485, size: 0.72, face: i % 2 ? -1 : 1 })),
  jesus: { dx: 26, y: -54, z: 0.58, size: 0.9, pose: 'tells', face: -1 }, peter: { dx: 72, y: -54, z: 0.582, size: 0.9, face: -1 }, andrew: { dx: 250, z: 0.4, x: 50, pose: 'stands', face: -1 }, james: { dx: 330, x: 50, z: 0.5, ...IN, face: -1 }, john: { dx: 380, x: 50, z: 0.5, ...IN, face: -1 }, ...each(FOLK, (i) => ({ dx: [-130, -88, -44, 4, -66][i], z: [0.34, 0.28, 0.32, 0.27, 0.2][i] })), catch: { dx: 0, y: -400, z: 0.2, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'morning' },
};
const BOAT = ['boat', 'mast', 'jesus', 'peter', 'andrew'], OTHER = ['boat-2', 'mast-2', 'james', 'john'];

export const beats = [
  // «He got into one of the boats, the one that was Simon's, and sat down and taught the crowds from the boat.»
  { verse: '42.5.1-3', lasts: 8.4, cues: [
    ['hills shore', 0, 0.5, { up: 1 }], ['boat mast', 0.2, 0.4, { up: 1 }], ['jesus peter', 0.5, 0.4, { up: 1 }], [FOLK.join(' '), 0.7, 0.4, { up: 1 }, 'pop', 0.1], ['peter', 1.4, 0, { pose: 'sits' }], ['folk-2', 2.6, 0, { pose: 'wonders' }], ['folk-5', 3.4, 0, { pose: 'cheers' }], ['folk-4', 4.4, 0, { pose: 'wonders' }], ['folk-5', 5, 0, { pose: 'stands' }], ['jesus', 5.4, 0, { pose: 'sits' }], ['jesus', 6.4, 0, { pose: 'points', face: 1 }],
  ] },
  // «Put out into deep water.» «Master, we have worked hard all night and caught nothing. But because you say so, I will let down the nets.»
  { verse: '42.5.4-5', lasts: 16.4, cues: [
    [`shore ${FOLK.join(' ')}`, 0, 0.4, { up: 0 }], ['boat mast jesus peter', 0, 0.3, { up: 0 }], ['deep lip', 0.3, 0.5, { up: 1 }], ['boat', 0.35, 0, { dx: 0, z: 0.49, ...ON }], ['mast', 0.35, 0, { dx: 0, z: 0.51, ...ON }], ['jesus', 0.35, 0, { dx: -48, z: 0.5, ...IN, pose: 'points', face: 1 }], ['peter', 0.35, 0, { dx: 12, z: 0.498, ...IN, pose: 'stands', face: -1 }], ['andrew', 0.35, 0, { dx: 58, x: 0, z: 0.5, ...IN, pose: 'stands', face: -1 }], [BOAT.join(' '), 0.4, 0.4, { up: 1 }], ['peter', 1.8, 0, { pose: 'calls' }],
    ['jesus', 2.6, 0.4, { show: 0 }], ['sky', 2.6, 0.9, 'starry'], ['world', 2.6, 0.9, { night: 0.34 }], ['bag', 3.2, 0, { up: 1, show: 1 }], ...[3.3, 6].flatMap((at) => [['peter', at, 0, { pose: 'throws', face: 1 }], ['andrew', at, 0, { pose: 'throws', face: 1 }], ['bag', at, 1, { tall: 1 }, 'smooth'], ['peter andrew', at + 1.3, 0, { pose: 'pulls' }], ['bag', at + 1.3, 1, { tall: 0.3 }, 'smooth']]), ['peter', 8.6, 0, { pose: 'weeps' }], ['bag', 8.6, 0.3, { show: 0 }], ['sky', 9, 1.2, 'dawn'], ['world', 9, 1.2, { night: 0 }], ['jesus', 9.4, 0.5, { show: 1 }], ['peter', 10.6, 0, { pose: 'stands', face: -1 }], ['jesus', 11, 0, { pose: 'points' }], ['sky', 11, 2, 'morning'], ['peter', 12.4, 0, { pose: 'throws', face: 1 }], ['andrew', 12.6, 0, { pose: 'throws', face: 1 }], ['bag', 12.6, 0, { show: 1 }], ['bag', 12.7, 1.3, { tall: 1 }, 'smooth'], ['jesus', 13.4, 0, { pose: 'stands' }],
  ] },
  // «They caught such a large number of fish that their nets began to break.» They signalled to their partners, and filled both boats.
  { verse: '42.5.6-7', lasts: 17, cues: [
    ...FISH.flatMap((name, i) => [[name, 0.4 + i * 0.34, 0, { up: 1 }], [name, 0.4 + i * 0.34, 1.5, { dx: 52 + ((i * 7) % 5) * 12 - 24, x: 0, y: -92 + (i % 4) * 22 }, 'smooth'], [name, 1.95 + i * 0.34, 0.15, { show: 0 }]]), ...INSIDE.map((name, i) => [name, 2 + i * 0.4, 0.2, { show: 1 }]), ['bag', 3, 3, { size: 1.24 }], ['peter andrew', 3, 0, { pose: 'pulls' }], [BOAT.join(' '), 3.4, 2, { turn: 0 }], ['boat', 3.4, 1.6, { turn: 7 }], ['mast', 3.4, 1.6, { turn: 7 }], ['andrew', 5.6, 0, { pose: 'calls' }], [OTHER.join(' '), 5, 0, { up: 1 }], ['boat-2', 5.6, 2.2, { dx: 140, x: 0 }], ['mast-2', 5.6, 2.2, { dx: 140, x: 0 }], ['james', 5.6, 2.2, { dx: 116, x: 0 }], ['john', 5.6, 2.2, { dx: 168, x: 0 }], ['andrew', 7.6, 0, { pose: 'pulls' }], ['james john', 8, 0, { pose: 'pulls' }], [BOAT.join(' '), 5.6, 2, { x: -30 }], ['bag', 5.6, 2, { x: -30 }],
    ['bag', 9, 1.6, { y: -250, size: 1 }, 'smooth'], ['boat mast', 9, 1.2, { turn: 0 }], ['heap', 10, 0, { up: 1, show: 1, dx: 6, x: -30 }], ['heap', 10, 0.8, { size: 0.9 }, 'pop'], ['heap-2', 10.5, 0, { up: 1, show: 1, dx: 140, x: 0 }], ['heap-2', 10.5, 0.8, { size: 0.9 }, 'pop'], ['bag', 10.4, 0.3, { show: 0 }], ...BOAT.concat('heap', OTHER, 'heap-2').map((name) => [name, 11, 1.8, { y: (['boat', 'mast', 'boat-2', 'mast-2'].includes(name) ? ON.y : name.startsWith('heap') ? -184 : IN.y) + 26 }, 'smooth']), ['peter', 12.4, 0, { pose: 'wonders' }], ['andrew james john', 13, 0, { pose: 'wonders' }, 'smooth', 0.2], [`${BOAT.join(' ')} heap`, 15, 1.6, { x: 0 }], [`${OTHER.join(' ')} heap-2`, 15, 1.6, { x: 60 }],
  ] },
  // «Go away from me, Lord; I am a sinful man!» «Do not be afraid. From now on you will catch people.»
  { verse: '42.5.8-10', lasts: 12, cues: [
    [OTHER.concat('heap-2').join(' '), 0.2, 1.2, { dx: 330, x: 60 }], [`${OTHER.join(' ')} heap-2`, 1.5, 0, { up: 0 }], ['world', 0, 0, { at: 'boat', up: 90 }], ['world', 0.6, 2, { zoom: 1.5 }], ['peter', 1.2, 0, { face: -1, pose: 'kneels' }], ['peter', 1.2, 0.4, { dx: 4, y: -144 }], ['jesus', 3, 0, { pose: 'reaches', face: 1 }], ['peter', 4.4, 0, { pose: 'weeps' }], ['world', 5.6, 1.6, { zoom: 1 }], ['jesus', 6, 0, { pose: 'points' }], ['catch', 6.4, 0, { up: 1, show: 1 }], ['catch', 6.4, 0.8, { size: 1 }, 'pop'], ...[1, 2, 3, 4, 5, 6, 7].flatMap((n) => [[`catch/l${n}`, 6.4, 0, { size: 0 }], [`catch/l${n}`, 7 + n * 0.3, 0.4, { size: 1 }, 'pop']]), ['peter', 7.4, 0, { pose: 'stands', y: IN.y + 26 }], ['peter', 8.6, 0, { pose: 'wonders' }], ['catch', 11, 0.7, { show: 0, size: 0.8, y: -360 }],
  ] },
  // «They pulled their boats up on shore, left everything and followed him.»
  { verse: '42.5.11', lasts: 12, cues: [
    ['deep lip boat mast heap jesus peter andrew', 0, 0.4, { up: 0 }], ['shore', 0.3, 0.5, { up: 1 }], ['boat', 0.5, 0, { dx: -74, y: 16, z: 0.5, size: 0.72, turn: -4 }], ['mast', 0.5, 0, { dx: -74, y: 16, z: 0.52, size: 0.72, turn: -4 }], ['heap', 0.5, 0, { dx: -72, x: 0, y: -46, z: 0.505, size: 0.84 }], ['boat-2', 0.5, 0, { dx: 92, x: 0, y: 8, z: 0.54, size: 0.72 }], ['mast-2', 0.5, 0, { dx: 92, x: 0, y: 8, z: 0.56, size: 0.72 }], ['heap-2', 0.5, 0, { dx: 92, x: 0, y: -52, z: 0.545, size: 0.84 }], ['boat mast heap boat-2 mast-2 heap-2', 0.6, 0.4, { up: 1 }], ['jesus', 0.6, 0, { dx: 62, y: 0, z: 0.28, size: 1, face: 1, pose: 'stands', show: 1 }], ...FOUR.map((name, i) => [name, 0.6, 0, { dx: [-4, -50, -94, -134][i], x: 0, y: 0, z: [0.26, 0.32, 0.25, 0.33][i], size: 1, face: -1, pose: 'stands' }]), [`jesus ${FOUR.join(' ')}`, 0.7, 0.4, { up: 1 }, 'smooth', 0.08], ['jesus', 2.4, 0, { pose: 'walks' }], ['jesus', 2.4, 3, { dx: 260, x: 60 }, 'even'], ...FOUR.flatMap((name, i) => [[name, 2.8 + i * 0.6, 0, { face: 1, pose: 'walks' }], [name, 2.8 + i * 0.6, 3.4, { dx: 290, x: 60 }, 'even']]), ['sky', 2, 5, 'gold'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  of('lip').dx += 9 * swing(time, 1); of('shore/foam').y += 7 * swing(time, 1.1); FISH.forEach((name, i) => { of(`${name}/tail`).turn = 16 * swing(time, 7, i); });
  INSIDE.forEach((name, i) => { of(name).turn = 9 * swing(time, 5, i); });
  if (beat === DEEP || beat === FULL || beat === KNEELS) for (const name of [...BOAT, 'heap']) of(name).y += 2.6 * swing(time, 1.5);
}
