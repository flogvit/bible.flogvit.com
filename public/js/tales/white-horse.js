// The rider on the white horse, Revelation 19,11–21 (docs/claude/vandring.md). His sword goes out of his mouth: it is what
// he says. Nobody who rides with him has to lift a hand.
import { acts, each, limbs, row, swing, thump } from '../walk-kit.js';

const [OPEN, WAR] = [0, 2];
const ARMY = row('army', 8), FOWLS = row('fowl', 7), FOES = row('foe', 6), CROWNS = row('crown', 3);

export const beside = { story: 'den-hvite-hesten-og-den-endelige-seieren', verse: '66.19.11', sky: 'storm', land: 'desert' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, track: { is: 'prodigal-son/track', behind: true, over: 2, sharp: 0.5 }, skygate: { over: 2, lit: true, sharp: 0.6 }, mantle: { over: 8, lit: true }, rider: { is: 'jesus.ride:linen/red^horsewhiterun@80', over: 9, lit: true, sharp: 1.3, shadow: 60 }, ...each(CROWNS, (i) => (i ? { like: 'crown-1', over: 10, lit: true } : { is: 'throne-room/crown-1', over: 10, lit: true })), ...each(ARMY, (i) => (i < 2 ? { is: `${['man4', 'woman3'][i]}.ride:linen/linen^horsewhiterun@80`, over: 7, lit: true, shadow: 50 } : { like: `army-${(i % 2) + 1}`, over: 7, lit: true, shadow: 50 })),
  blade: { over: 11, lit: true }, caller: acts('angel', 'raises=raise', { over: 6, lit: true }), sunball: { is: 'woman-dragon/sunburst', over: 4, lit: true }, ...each(FOWLS, (i) => (i ? { like: 'fowl-1', over: 8 } : { is: '#eagle@80,80*1.5', over: 8 })), ...each(FOES, (i) => acts(['king', 'warrior', 'king3', 'assyrian', 'king2', 'warrior2'][i], i % 2 ? 'strikes=thrust+spear falls=bow' : 'strikes=one+sword falls=bow', { over: 8 })), beast: { is: 'beast-sea/beast', over: 5, sharp: 0.9 }, falseprophet: { over: 6 }, firelake: { behind: true, over: 10, lit: true, sharp: 0.6 },
};

export const first = {
  ridge: { z: 1.5 }, sand: { z: 1.02, wide: 1.25 }, track: { z: 0.66 }, skygate: { dx: 0, y: -400, z: 1, size: 1, show: 0 }, 'skygate/l': { dx: 70 }, 'skygate/r': { dx: -70 }, 'skygate/light': { size: 0.2, show: 0 }, rider: { dx: 0, y: -400, z: 0.98, size: 0.2, show: 0 }, mantle: { dx: -2, y: -422, z: 0.985, size: 0.16, show: 0 }, ...each(CROWNS, (i) => ({ dx: 0, y: -430 - i * 2, z: 0.97, size: 0.14, show: 0 })), ...each(ARMY, (i) => ({ dx: 0, y: -400, z: 1, size: 0.16, show: 0 })), blade: { dx: 30, y: -186, z: 0.3, size: 0.9, show: 0, wide: 0.05 }, caller: { dx: 0, y: -400, z: 0.78, size: 1.1, show: 0 }, sunball: { dx: 0, y: -380, z: 0.8, size: 1.14, show: 0 }, ...each(FOWLS, (i) => ({ dx: i % 2 ? 320 : -320, x: i % 2 ? 60 : -60, y: -340 - (i * 53) % 200, z: 0.7, size: 0.7, face: i % 2 ? -1 : 1 })),
  ...each(FOES, (i) => ({ dx: [60, 104, 148, 78, 126, 168][i], z: [0.3, 0.27, 0.32, 0.4, 0.42, 0.44][i], face: -1 })), beast: { dx: 130, z: 0.64, size: 0.9, face: -1 }, falseprophet: { dx: 70, z: 0.56, size: 1 }, firelake: { y: 260, z: 0.24 }, world: { far: 0 }, sky: { is: 'storm' },
};
const LAND = 'ridge sand track', HIM = 'rider mantle crown-1 crown-2 crown-3', FOE = FOES.join(' ');
const PLACES = ARMY.map((_, i) => ({ dx: -84 - (i % 4) * 40, z: 0.36 + Math.floor(i / 4) * 0.12, size: 0.94 }));

export const beats = [
  // «I saw heaven opened, and there was a white horse! He who sat on it is called Faithful and True. On his head were many crowns, and his robe was dipped in blood. And the armies of heaven followed him on white horses.»
  { verse: '66.19.11-16', lasts: 14.4, cues: [
    [LAND, 0, 0.6, { up: 1 }], ['skygate', 0.6, 0, { up: 1 }], ['skygate', 0.6, 0.9, { show: 1 }], ['skygate/l', 1.8, 1.8, { dx: -70 }, 'smooth'], ['skygate/r', 1.8, 1.8, { dx: 70 }, 'smooth'], ['skygate/light', 1.8, 1.8, { show: 1, size: 1 }], ['sky', 2.4, 2, 'gold'], [HIM, 3.2, 0, { up: 1 }], [HIM, 3.2, 0.5, { show: 1 }], ['rider', 3.4, 3.4, { dx: 24, y: 0, z: 0.3, size: 1.22 }, 'smooth'], ...CROWNS.map((name, i) => [name, 3.4, 3.4, { dx: 16, y: -218 - i * 13, z: 0.29, size: 0.86 - i * 0.12 }, 'smooth']), ['mantle', 3.4, 3.4, { dx: 8, y: -176, z: 0.305, size: 1 }, 'smooth'], [ARMY.join(' '), 5.2, 0, { up: 1 }], ...ARMY.flatMap((name, i) => [[name, 5.3 + i * 0.3, 0.3, { show: 1 }], [name, 5.3 + i * 0.3, 2.8, { ...PLACES[i], y: 0 }, 'smooth']]), ['sky', 9, 3, 'morning'], ['skygate', 9.4, 1.6, { show: 0.4 }],
  ] },
  // «I saw an angel standing in the sun. He called to all the birds that fly in the middle of the sky: Come, gather for the great supper of God.»
  { verse: '66.19.17-18', lasts: 8, cues: [
    [`${HIM} ${ARMY.join(' ')}`, 0, 0.7, { dx: -330, x: -60 }], ['skygate', 0, 0.7, { show: 0 }], ['sunball caller', 0.5, 0, { up: 1 }], ['sunball', 0.5, 0.8, { show: 1 }], ['caller', 1, 0.7, { show: 1 }], [FOWLS.join(' '), 2, 0, { up: 1 }], ...FOWLS.map((name, i) => [name, 2.1 + i * 0.34, 2, { dx: -150 + i * 50, x: 0, y: -210 - (i * 71) % 150 }, 'out']), ['sky', 2, 3, 'gold'],
  ] },
  // «The beast and the kings of the earth had gathered to make war on him who sat on the horse. And the beast was seized, and with it the false prophet. The two were thrown alive into the lake of fire.»
  { verse: '66.19.19-21', lasts: 17, cues: [
    ['sunball caller', 0, 0.7, { show: 0 }], [FOWLS.join(' '), 0, 1, { y: -520 }], ['sky', 0.2, 1.4, 'red'], ['beast falseprophet', 0.5, 0.5, { up: 1 }], [FOE, 0.8, 0.4, { up: 1 }, 'pop', 0.1], ...ARMY.map((name, i) => [name, 1.6, 1.8, { dx: PLACES[i].dx - 34, x: -20 }, 'out']), ['rider', 1.6, 1.8, { dx: -62, x: 0 }, 'out'], ['mantle', 1.6, 1.8, { dx: -78, x: 0 }, 'out'], ...CROWNS.map((name) => [name, 1.6, 1.8, { dx: -70, x: 0 }, 'out']), ['blade', 4.4, 0, { up: 1, dx: -34 }], ['blade', 4.4, 0.2, { show: 1 }], ['blade', 4.4, 1.2, { wide: 1.16 }, 'out'], ['sky', 4.6, 1, 'gold'], [FOE, 5.4, 0, { pose: 'falls' }, 'smooth', 0.1], ...thump(5.4, 7), ['firelake', 6.6, 0, { up: 1 }], ['firelake', 6.6, 1.4, { y: 30 }, 'out'], ['blade', 7, 0.8, { show: 0 }], ['beast', 8, 1.3, { y: -230, dx: 66, z: 0.42, turn: -30 }, 'out'], ['falseprophet', 8.3, 1.2, { y: -200, dx: 24, z: 0.4, turn: 40 }, 'out'], ['beast', 9.3, 0.9, { y: 240, turn: -80 }, 'fall'], ['falseprophet', 9.5, 0.9, { y: 220, turn: 100 }, 'fall'], ['beast falseprophet', 10.3, 0.2, { show: 0 }], ...thump(10.2, 8), ['firelake', 11.4, 1.4, { y: 260 }], [FOE, 11.4, 1.2, { show: 0 }], ['sky', 11.6, 2.4, 'morning'], [FOWLS.join(' '), 12, 2.4, { y: -240 }, 'smooth', 0.1],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  const going = beat === OPEN ? since < 9 : beat === WAR ? since < 3.4 : false, s = going ? Math.abs(swing(time, 6.4)) : 0; of('rider').y -= 11 * s; of('rider').turn = going ? 2.4 * swing(time, 6.4) : 0; [...CROWNS, 'mantle'].forEach((name) => { of(name).y -= 11 * s; }); of('mantle').turn = going ? 5 * swing(time, 4.4) : 2 * swing(time, 1.6); ARMY.forEach((name, i) => { of(name).y -= going ? 10 * Math.abs(swing(time, 6.2, i)) : 0; });
  of('sunball/rays').turn = 6 * swing(time, 0.6); of('firelake/back').tall = 1 + 0.14 * swing(time, 6); of('firelake/front').tall = 1 + 0.14 * swing(time, 7, 1); limbs('beast/h', 7).forEach((name, i) => { of(name).turn = 7 * swing(time, 2, i * 1.1); }); FOWLS.forEach((name, i) => { of(name).y += 8 * swing(time, 2.4, i); if (beat > OPEN) of(name).dx += 16 * swing(time, 0.9, i); });
}
