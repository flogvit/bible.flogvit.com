// Four chariots between two mountains of bronze, Zechariah 6 (docs/claude/vandring.md). The last of the visions of that
// night. They are the four winds, and where they have been it is quiet.
import { acts, each, lent, row, swing, thump, trots } from '../walk-kit.js';

const [GATE, PARADE, WINDS] = [0, 1, 2];
const STEEDS = ['steed-red', 'steed-black', 'steed-white', 'steed-dapple'], CARS = row('car', 4), SWIRLS = row('swirl', 4);

export const beside = { story: 'de-fire-vognene-med-hestene', verse: '38.6.5', sky: 'dawn', land: 'desert' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, 'bronze-l': { over: 2, sharp: 1.1 }, 'bronze-r': { over: 2, sharp: 1.1 }, shine: { is: 'jesus-birth/glow', over: 1, lit: true }, ...each(STEEDS, (i) => ({ ...(i % 2 ? {} : { is: `myrtle-horses/${STEEDS[i]}` }), over: 8, sharp: 1.2 })), ...each(CARS, (i) => (i ? { like: 'car-1', limbs: true, over: 7, sharp: 1.2 } : { over: 7, sharp: 1.2 })), zechariah: acts('sakarja-profet', 'wonders points stands', { over: 11 }), angel: acts('angel', 'points speaks', { over: 11, lit: true }), ...each(SWIRLS, (i) => (i ? { like: 'swirl-1', over: 6 } : { over: 6 })), dove: { is: 'jesus-baptism/dove', over: 9, lit: true }, halo: { is: 'measuring-line/glory-mid', over: 3, lit: true },
};

/** A horse and its chariot are moved as one: the chariot runs 118 behind, on the side away from its nose. */
const PAIR = (i, dx, face, z, size) => [[STEEDS[i], { dx, face, z, size }], [CARS[i], { dx: dx - face * 118 * size, face, z: z + 0.004, size }]];
const team = (i, at, over, to, how) => [[STEEDS[i], at, over, to, how], [CARS[i], at, over, { ...to, ...(to.dx === undefined ? {} : { dx: to.dx - (to.face ?? 1) * 118 * (to.size ?? 1) }) }, how]];

export const first = {
  ridge: { z: 1.5 }, sand: { z: 1.02, wide: 1.25 }, 'bronze-l': { dx: -150, y: 320, z: 0.9, size: 1.15 }, 'bronze-r': { dx: 150, y: 320, z: 0.9, size: 1.15 }, shine: { dx: 0, y: -120, z: 1.1, size: 1.2, show: 0 }, ...Object.fromEntries([0, 1, 2, 3].flatMap((i) => PAIR(i, 10, i % 2 ? -1 : 1, 0.98, 0.34))), zechariah: { dx: -128, z: 0.26 }, angel: { dx: 124, z: 0.3, face: -1 }, ...each(SWIRLS, (i) => ({ dx: i % 2 ? 420 : -420, x: i % 2 ? 60 : -60, y: [-420, -330, -250, -380][i], z: 0.7, size: 1.2, face: i % 2 ? -1 : 1, show: 0.8 })), dove: { dx: 0, y: -620, z: 0.4, size: 1 }, halo: { dx: 0, y: -60, z: 0.94, size: 1.3, show: 0 }, world: { far: 0 }, sky: { is: 'dawn' },
};

export const beats = [
  // «I looked up again, and there were four chariots coming out between two mountains, and the mountains were of bronze.»
  { verse: '38.6.1', lasts: 11, cues: [
    ['ridge sand', 0, 0.5, { up: 1 }], ['bronze-l bronze-r', 0.3, 0, { up: 1 }], ['bronze-l bronze-r', 0.4, 1.8, { y: 0 }, 'out'], ...thump(2, 4), ['shine', 2.2, 0, { up: 1 }], ['shine', 2.2, 1.4, { show: 0.9 }], ['zechariah', 3, 0.5, { up: 1 }], ...[0, 1, 2, 3].flatMap((i) => [...team(i, 3.4 + i * 1.5, 0.4, { up: 1 }), ...team(i, 3.4 + i * 1.5, 2.6, { dx: i % 2 ? -520 : 520, size: 0.9, z: 0.52, face: i % 2 ? -1 : 1 }, 'smooth')]),
  ] },
  // «The first chariot had red horses, the second black horses, the third white horses, and the fourth strong dappled horses.»
  { verse: '38.6.2-3', lasts: 13.4, cues: [
    ['zechariah', 0, 0.4, { show: 0 }], ...[0, 1, 2, 3].flatMap((i) => { const face = i % 2 ? -1 : 1, t = 0.2 + i * 3; return [...team(i, t, 0, { dx: -face * 400, size: 1.1, z: 0.3, face }), [`${STEEDS[i]} ${CARS[i]}`, t, 0, { x: -face * 60 }], ...team(i, t + 0.05, 3.9, { dx: face * 500, size: 1.1, face }, 'even'), [`${STEEDS[i]} ${CARS[i]}`, t + 0.05, 3.9, { x: face * 60 }, 'even']]; }),
  ] },
  // «These are the four winds of heaven, going out from standing before the Lord of all the earth. The black go to the land of the north, the white follow them, and the dappled go to the land of the south. Go through the earth!»
  { verse: '38.6.4-7', lasts: 15, cues: [
    ['zechariah angel', 0.2, 0, { up: 1 }], ['zechariah', 0.2, 0.5, { show: 1 }], ['zechariah', 1.4, 0, { pose: 'points' }], ['angel', 2, 0, { pose: 'speaks' }], [SWIRLS.join(' '), 2.4, 0, { up: 1 }], ...SWIRLS.flatMap((name, i) => [0, 5].map((more) => [name, 2.5 + i * 0.8 + more, more ? 0 : 3.4, more ? { dx: i % 2 ? 420 : -420, x: i % 2 ? 60 : -60 } : { dx: i % 2 ? -420 : 420, x: i % 2 ? -60 : 60 }, 'even'])), ...SWIRLS.map((name, i) => [name, 7.6 + i * 0.8, 3.4, { dx: i % 2 ? -420 : 420, x: i % 2 ? -60 : 60 }, 'even']), [`${STEEDS.join(' ')} ${CARS.join(' ')}`, 3.4, 0, { x: 0 }], ...team(1, 3.5, 0, { dx: 70, size: 0.8, z: 0.6, face: -1, show: 0 }), ...team(1, 3.5, 0.5, { show: 1 }), ...team(1, 3.8, 3, { dx: 20, size: 0.3, z: 1.1, face: -1 }, 'smooth'), ...team(2, 5.3, 0, { dx: -10, size: 0.8, z: 0.6, face: 1, show: 0 }), ...team(2, 5.3, 0.5, { show: 1 }), ...team(2, 5.6, 3, { dx: 30, size: 0.3, z: 1.1, face: 1 }, 'smooth'), ...[1, 2].flatMap((i) => team(i, i === 1 ? 6.6 : 8.4, 0.6, { show: 0 })), ...team(3, 7.4, 0, { dx: 30, size: 0.3, z: 1.06, face: -1 }), ...team(3, 7.5, 3.2, { dx: -580, size: 1.3, z: 0.24, face: -1 }, 'smooth'), ...team(0, 10.4, 0, { dx: -420, size: 0.44, z: 0.94, face: 1 }), ...team(0, 10.5, 4, { dx: 420, size: 0.44, face: 1 }, 'even'),
  ] },
  // «Look, those who went to the land of the north have given my Spirit rest in the land of the north.»
  { verse: '38.6.8', lasts: 12, cues: [
    [`zechariah angel bronze-l bronze-r shine ${STEEDS[0]} ${CARS[0]} ${STEEDS[3]} ${CARS[3]}`, 0, 0.8, { show: 0 }], ['sky', 0, 3, 'gold'], ['steed-black', 0.9, 0, { dx: -104, x: 0, z: 0.56, size: 0.94, face: 1 }], ['steed-white', 0.9, 0, { dx: 108, x: 0, z: 0.56, size: 0.94, face: -1 }], ['steed-black steed-white', 1, 1, { show: 1 }], ['halo', 2, 0, { up: 1 }], ['halo', 2, 2, { show: 0.9 }], ['dove', 2.6, 0, { up: 1 }], ['dove', 2.6, 4, { y: -64 }, 'smooth'], ['steed-black/head steed-white/head', 7, 1.2, { turn: 26 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  const on = beat === GATE || beat === PARADE || beat === WINDS; for (const name of STEEDS) { trots(of, time, name, on ? 26 : 0, 10); if (on) of(name).y -= 5 * Math.abs(swing(time, 5)); } CARS.forEach((name, i) => { of(`${name}/wheel`).turn = (time * 260) % 360; if (on) of(name).y -= 2 * Math.abs(swing(time, 8, i)); });
  of('shine').size *= 1 + 0.03 * swing(time, 1.8); of('halo').size *= 1 + 0.03 * swing(time, 1.6); of('dove').dx += 8 * swing(time, 1.3) * (beat > WINDS ? 1 : 0); of('angel').y += 2 * swing(time, 1.8);
}
