// The wedding of the Lamb, Revelation 19,1–10 (docs/claude/vandring.md). Hallelujah is heard four times. The bride is given
// linen to wear, and it is made of what the saints have done.
import { acts, bowDown, each, HALL, row, swing, throneCast, throneFirst, throneMoves } from '../walk-kit.js';

const [BRIDE, TABLE] = [1, 2];
const SONGS = row('song', 3), HOSTS = row('host', 2), DEEDS = row('deed', 8), GIVERS = ['giver', 'nurse', 'porter', 'cook'], GUESTS = row('guest', 6);

export const beside = { story: 'halleluja-og-lammets-bryllup', verse: '66.19.7', sky: 'starry', land: 'sea' };
export const clears = true;

export const cast = {
  ...throneCast(), ...each(HOSTS, (i) => (i ? { like: 'host-1', limbs: true, over: 2, lit: true } : { is: 'shepherds-visit/host-1', over: 2, lit: true })), ...each(SONGS, (i) => (i ? { like: 'song-1', over: 3, lit: true } : { is: 'joseph-sold/voice', over: 3, lit: true })),
  bride: acts('bride:sand/sand', 'stands reaches', { over: 7, lit: true }), gown: { over: 8, lit: true }, radiant: acts('bride:linen/linen', 'stands=hold heart=heart', { over: 7, lit: true }), ...each(DEEDS, (i) => (i < 4 ? { is: `three-angels/deed-${i + 1}`, over: 9, lit: true } : { like: `deed-${(i % 4) + 1}`, limbs: true, over: 9, lit: true })), giver: acts('man4', 'gives=give+bread stands', { over: 6 }), nurse: acts('woman3', 'kneels=kneelgive+cup stands', { over: 6 }), porter: acts('young2', 'holds=carry+wood stands', { over: 6 }), cook: acts('oldwoman', 'holds=hold+lamp stands', { over: 6 }),
  room: { is: 'great-banquet/room', behind: true, over: 0, sharp: 0.6 }, lamps: { is: 'great-banquet/lamps', behind: true, over: 1, lit: 'flames' }, table: { is: 'great-banquet/table', over: 8, sharp: 1.1 }, groom: acts('jesus', 'stands=bless raises=raise', { over: 6, lit: true }), wife: acts('bride:linen/linen', 'stands=hold', { over: 6, lit: true }), ...each(GUESTS, (i) => acts(['beggar', 'child3', 'widow', 'slave2', 'girl2', 'old3'][i], [1, 4].includes(i) ? 'walks=child cheers=childup' : 'walks cheers stands', { over: 7 })),
  john: acts('old:linen/linen', 'stands kneels=bow raises=raise', { over: 9, lit: true }), teller: acts('angel', 'speaks refuses=guard points=backpoint', { over: 8, lit: true }),
};

export const first = {
  ...throneFirst(), ...each(HOSTS, (i) => ({ dx: [-60, 70][i], y: -400 - i * 30, z: 1.2, size: 0.9, show: 0 })), ...each(SONGS, () => ({ y: -110, z: 0.9, size: 0.4, show: 0 })), bride: { dx: 0, y: 0, z: 0.34, size: 1.06 }, gown: { dx: 0, y: -430, z: 0.33, size: 0.7, show: 0 }, radiant: { dx: 0, z: 0.34, size: 1.06, show: 0 }, giver: { dx: -142, z: 0.46 }, nurse: { dx: 138, z: 0.46, face: -1 }, porter: { dx: -78, z: 0.56 }, cook: { dx: 84, z: 0.56, face: -1 }, ...each(DEEDS, (i) => ({ dx: [-128, 126, -64, 72, -150, 150, -92, 96][i], y: [-70, -40, -96, -84, -46, -84, -40, -50][i], z: 0.4, size: 0.9, show: 0 })),
  room: { z: 0.66 }, lamps: { dx: 0, y: -232, z: 0.5, size: 0.9 }, table: { z: 0.22 }, groom: { dx: -26, z: 0.3, size: 1.04 }, wife: { dx: 24, z: 0.31 }, ...each(GUESTS, (i) => ({ dx: i % 2 ? 300 : -300, x: i % 2 ? 60 : -60, z: [0.42, 0.36, 0.48, 0.44, 0.38, 0.52][i], face: i % 2 ? -1 : 1 })), john: { dx: -56, z: 0.3 }, teller: { dx: 56, z: 0.34, face: -1 }, world: { far: 0, bare: 1 }, sky: { is: 'starry' },
};
/** A great crowd says it: a ring of sound out from the throne. */
const shouts = (n, t, y = -110) => [[SONGS[n], t, 0, { up: 1, show: 0.9, size: 0.5, y }], [SONGS[n], t, 2.2, { show: 0, size: 4.6 }, 'out'], ['throne/light', t, 0.4, { size: 1.18 }, 'out'], ['throne/light', t + 0.4, 1, { size: 1 }]];
const WORKS = DEEDS.join(' ');

export const beats = [
  // «What sounded like the loud voice of a great crowd in heaven: Hallelujah! And the twenty-four elders and the four living beings fell down: Amen, hallelujah!»
  { verse: '66.19.1-5', lasts: 11.4, cues: [
    [`${HALL} lion ox human eagle`, 0, 0.7, { up: 1 }], [HOSTS.join(' '), 0.8, 0, { up: 1 }], [HOSTS.join(' '), 0.8, 1, { show: 1 }, 'smooth', 0.2], ...shouts(0, 1.6), ...shouts(1, 4), ...bowDown(5.6), ...shouts(2, 7.2), ['sky', 2, 5, 'gold'], ...bowDown(9.4, false),
  ] },
  // «Let us rejoice! For the wedding of the Lamb has come, and his bride has made herself ready. She was given shining, clean linen to wear. The linen is the righteous deeds of the saints.»
  { verse: '66.19.6-8', lasts: 15, cues: [
    [`throne ${HALL} lion ox human eagle`, 0, 0.7, { up: 0 }], [HOSTS.join(' '), 0, 0.7, { show: 0 }], ['glass', 0.1, 0, { up: 1, show: 1 }], ['sky', 0, 1, 'dawn'], ['bride', 0.6, 0.5, { up: 1 }], [GIVERS.join(' '), 1, 0.4, { up: 1 }, 'pop', 0.2], [WORKS, 2.4, 0, { up: 1 }], ...DEEDS.flatMap((name, i) => [[name, 2.6 + i * 0.42, 0.4, { show: 1 }, 'pop'], [name, 3.4 + i * 0.42, 2, { dx: [-14, 14, -8, 10, -18, 18, -4, 4][i], y: -380 - (i % 3) * 30, z: 0.34, size: 0.6 }, 'smooth'], [name, 7.4 + i * 0.05, 0.6, { show: 0 }]]), ['gown', 6.4, 0, { up: 1 }], ['gown', 6.6, 1.4, { show: 1 }], ['bride', 8, 0, { pose: 'reaches' }], ['gown', 8.6, 2, { y: 2, size: 1 }, 'smooth'], ['radiant', 10.4, 0, { up: 1 }], ['radiant', 10.4, 0.6, { show: 1 }], ['bride', 10.5, 0.6, { show: 0 }], ['gown/all', 10.8, 0.6, { show: 0 }], ['gown/glow', 10.6, 1.4, { size: 1.3 }, 'out'], ['radiant', 12, 0, { pose: 'heart' }], ['sky', 10, 3, 'sunrise'],
  ] },
  // «Write: Blessed are those who are invited to the wedding supper of the Lamb.»
  { verse: '66.19.9', lasts: 12.4, cues: [
    [`glass radiant gown bride ${GIVERS.join(' ')} ${WORKS}`, 0, 0.5, { up: 0 }], ['room', 0.1, 0.5, { up: 1 }], ['lamps', 0.3, 0.5, { up: 1 }], ['table', 0.3, 0.4, { up: 1 }], ['sky', 0, 1, 'evening'], ['groom wife', 0.8, 0.5, { up: 1 }], [GUESTS.join(' '), 1.8, 0, { up: 1 }], ...GUESTS.map((name, i) => [name, 2 + i * 0.5, 2, { dx: [-134, 96, -92, 150, 126, -176][i], x: 0 }, 'even']), ...GUESTS.map((name, i) => [name, 4 + i * 0.5, 0, { pose: i === 1 || i === 4 ? 'walks' : 'stands' }]), ['groom', 6.6, 0, { pose: 'raises' }], [GUESTS.join(' '), 7.2, 0, { pose: 'cheers' }, 'smooth', 0.16], ['lamps/flames', 7.2, 1, { size: 1.24 }],
  ] },
  // «And I fell down at his feet to worship him. But he said: Do not do that! I am a fellow servant. Worship God!»
  { verse: '66.19.10', lasts: 8.6, cues: [
    [`room lamps table groom wife ${GUESTS.join(' ')}`, 0, 0.5, { up: 0 }], ['sky', 0, 0.8, 'starry'], ['glass', 0.1, 0.5, { up: 1 }], ['throne', 0.2, 0.6, { up: 1 }], ['john teller', 0.5, 0.4, { up: 1 }], ['john', 1.8, 0, { pose: 'kneels' }], ['teller', 3, 0, { pose: 'refuses' }], ['teller', 4.4, 0, { pose: 'points' }], ['john', 5.6, 0, { pose: 'raises' }], ['throne/light', 5.6, 1.4, { size: 1.3 }], ['throne/rays', 5.6, 1.4, { size: 1.14 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  throneMoves(of, time); HOSTS.forEach((name, i) => { const s = swing(time, 4, i); of(name).y += 4 * s; }); of('gown/glow').size *= 1 + 0.04 * swing(time, 2);
  if (beat === BRIDE) DEEDS.forEach((name, i) => { of(name).y += 4 * swing(time, 2.6, i); of(`${name}/glow`).size = 1 + 0.12 * swing(time, 2.6, i); }); if (beat === TABLE) GUESTS.forEach((name, i) => { of(name).y -= 2 * Math.abs(swing(time, 3, i)); });
}
