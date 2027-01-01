// The glory leaves the temple, Ezekiel 10–11 (docs/claude/vandring.md). It does not go in one breath. It stops on the
// threshold, and at the gate, and on the mountain, like somebody who looks back.
import { acts, chariotMoves, each, row, swing } from '../walk-kit.js';

const LEAVES = 1;
const COALS = row('coal', 5), EXILES = ['one', 'two', 'three'];

export const beside = { story: 'herrens-herlighet-forlater-tempelet', verse: '26.10.18', sky: 'evening', land: 'city' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, town: { is: 'resurrection/town', behind: true, over: 1, sharp: 0.5 }, temple: { is: 'temple-dedication/house', over: 2, lit: 'glow', sharp: 1.1 }, fog: { is: 'glass-sea/glory', over: 3, lit: true }, chariot: { is: 'ezekiel-wheels/chariot', over: 4, lit: true, sharp: 1.3 }, scribe: acts('man:linen/linen', 'walks reaches=reach holds=hold throws=strike', { over: 7, lit: true }), ...each(COALS, (i) => (i ? { like: 'coal-1', over: 8, lit: true } : { is: 'seven-trumpets/embers', over: 8, lit: true })), seer: acts('esekiel', 'stands looks=up weeps=sad raises=raise speaks', { over: 9 }), mount: { is: 'lamb-zion/zion', behind: true, over: 2, sharp: 0.8 },
  sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, kebar: { is: 'seven-trumpets/stream', behind: true, over: 2, sharp: 0.5 }, ...each(EXILES, (i) => acts(['man4', 'woman2', 'old3'][i], 'sits weeps=sitsad', { over: 7 })),
};

export const first = {
  ridge: { z: 1.5 }, town: { dx: -60, z: 1.34 }, temple: { dx: 0, z: 0.94, size: 1.1 }, 'temple/glow': { show: 0 }, fog: { dx: 0, y: -40, z: 0.92, size: 0.5, show: 0 }, chariot: { dx: 20, y: -30, z: 0.7, size: 0.72 }, 'chariot/bolt': { show: 0 }, scribe: { dx: -250, x: -60, z: 0.4, pose: 'walks' }, ...each(COALS, () => ({ dx: 6, y: -70, z: 0.42, size: 0.4, show: 0 })), seer: { dx: -140, z: 0.26 }, mount: { z: 1.06, size: 1, show: 0 }, 'mount/glow': { show: 0 }, sand: { z: 1.02, wide: 1.25 }, kebar: { z: 0.46 }, 'kebar/bitter': { show: 0 }, ...each(EXILES, (i) => ({ dx: [26, 78, 132][i], z: [0.32, 0.28, 0.34][i], face: -1, pose: 'sits' })), world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // «Go in among the wheels, fill your hands with glowing coals from between the cherubim, and scatter them over the city. And the house was filled with the cloud, and the court with the brightness of the glory of the Lord.»
  { verse: '26.10.1-7', lasts: 13, cues: [
    ['ridge town temple', 0, 0.5, { up: 1 }], ['chariot', 0.3, 0.6, { up: 1 }], ['seer', 0.5, 0.4, { up: 1 }], ['scribe', 1.2, 0, { up: 1 }], ['scribe', 1.3, 2, { dx: -34, x: 0 }, 'even'], ['scribe', 3.3, 0, { pose: 'reaches' }], ['chariot/coals', 3.4, 0.8, { size: 1.3 }], ['coal-1', 4, 0, { up: 1 }], ['coal-1', 4, 0.5, { show: 1, size: 0.7 }], ['coal-1', 4.5, 0.6, { dx: -20, y: -92 }], ['scribe', 5, 0, { pose: 'throws' }], ['coal-1', 5, 0.2, { show: 0 }], [COALS.join(' '), 5.2, 0, { up: 1, dx: -14, y: -150 }], ...COALS.flatMap((name, i) => [[name, 5.3 + i * 0.14, 0.2, { show: 1, size: 0.6 }], [name, 5.3 + i * 0.14, 1.6, { dx: [-170, -96, 110, 176, 40][i], y: -190, z: 1.3 }, 'out'], [name, 6.8 + i * 0.14, 1.4, { y: -40, size: 1 }, 'fall'], [name, 9.6, 1, { show: 0 }]]), ['sky', 6, 3, 'red'], ['scribe', 7.4, 0, { pose: 'walks', face: -1 }], ['scribe', 7.4, 1.8, { dx: -250, x: -60 }, 'even'], ['fog', 8.4, 0, { up: 1 }], ['fog', 8.4, 3, { show: 0.9, size: 1 }, 'out'], ['temple/glow', 8.4, 2, { show: 1 }],
  ] },
  // «The glory of the Lord left the threshold of the house and stood over the cherubim. They lifted their wings and rose from the earth, and the wheels with them, and stopped at the east gate.»
  { verse: '26.10.18-22', lasts: 13, cues: [
    ['scribe', 0, 0, { up: 0 }], [COALS.join(' '), 0, 0, { up: 0 }], ['seer', 0.4, 0, { pose: 'looks' }], ['fog', 0.6, 2, { show: 0 }], ['temple/glow', 1, 2, { show: 0 }], ['sky', 0, 2, 'dusk'], ['chariot', 1.4, 2, { y: -150 }, 'smooth'], ['chariot', 4.2, 0.6, { y: -140 }], ['chariot', 5.4, 2.6, { dx: 96, y: -190 }, 'smooth'], ['world', 2, 5, { night: 0.2 }], ['seer', 6, 0, { pose: 'weeps' }], ['chariot', 9, 1, { dx: 88 }], ['chariot', 10.4, 1, { dx: 100 }],
  ] },
  // «The glory of the Lord went up from the city and stood on the mountain east of it.»
  { verse: '26.11.22-23', lasts: 11, cues: [
    ['temple', 0.2, 1.4, { z: 1.34, dx: -84, size: 0.8 }], ['town', 0.2, 1.4, { dx: -140 }], ['mount', 0.6, 0, { up: 1, dx: 120 }], ['mount', 0.6, 1.2, { show: 1 }], ['chariot', 0.8, 2.6, { y: -330, dx: 30 }, 'smooth'], ['seer', 1, 0, { pose: 'looks' }], ['chariot', 4, 3, { dx: 70, y: -164, z: 1.02, size: 0.66 }, 'smooth'], ['sky', 3, 4, 'night'], ['mount/glow', 7, 1.6, { show: 1 }], ['world', 6, 3, { night: 0.34 }], ['seer', 8.4, 0, { pose: 'raises' }],
  ] },
  // «The spirit brought me to the exiles in Chaldea. And I told them everything the Lord had shown me.»
  { verse: '26.11.24-25', lasts: 10, cues: [
    ['chariot', 0.2, 1.8, { y: -760, show: 0 }, 'fall'], ['mount temple town', 1, 0.8, { up: 0 }], ['seer', 0.8, 0.6, { show: 0 }], ['sky', 1.4, 1.6, 'morning'], ['world', 1.4, 1.6, { night: 0 }], ['sand kebar', 1.8, 0.5, { up: 1 }], ['seer', 2, 0, { dx: -70, z: 0.3, pose: 'speaks' }], ['seer', 2.2, 0.7, { show: 1 }], [EXILES.join(' '), 2.2, 0.4, { up: 1 }, 'pop', 0.14], ['two', 5, 0, { pose: 'weeps' }], ['seer', 6, 0, { pose: 'raises' }], ['three', 6.6, 0, { pose: 'weeps' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) { chariotMoves(of, time, 'chariot', beat === LEAVES ? 1.4 : 1); of('chariot').y += 5 * swing(time, 1.2); of('fog').turn = 1.6 * swing(time, 0.8); of('kebar').dx += 14 * swing(time, 0.8); COALS.forEach((name, i) => { of(name).tall = 1 + 0.14 * swing(time, 7, i); }); }
