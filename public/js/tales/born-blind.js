// The man who was born blind, John 9 (docs/claude/vandring.md). First there is nothing to see, for him and for us. Then
// clay and water, and two eyes that open. The others have had theirs all the time, and quarrel about what they see.
import { acts, each, lent, row, says, swing } from '../walk-kit.js';

const [DARK, CLAY, SILOAM, SEES, ASKED, OUT, FOUND] = [0, 1, 2, 3, 4, 5, 6];
const SOUNDS = row('sound', 5), FOLK = row('folk', 3), LAW = row('law', 3);

export const beside = { story: 'helbredelsen-av-den-blindfodte', verse: '43.9.7', sky: 'day', land: 'city' };

export const cast = {
  ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), lids: { is: 'jerusalem-falls/lids', over: 60, sharp: 0.5, travels: 200 }, ...each(SOUNDS, (i) => (i ? { like: 'sound-1', over: 62, lit: true } : { over: 62, lit: true })), man: acts('young:brown/sand', 'sits stands walks=walk+staff waits tends falls looks=reach cheers wonders speaks tells', { over: 8 }), clay: { over: 12, sharp: 2 }, jesus: acts('jesus', 'walks stands tends reaches points speaks', { over: 7, lit: true }), ...each(row('with', 2), (i) => acts(['peter', 'johannes-apostel'][i], 'walks stands points', { over: 6 })), who: { says: '!old.stand !young.sit:brown/sand', tail: 'right', over: 30 },
  siloa: { behind: true, over: 2, sharp: 0.8 }, drops: { is: 'jesus-baptism/drops', over: 12, lit: true }, mirrored: { over: 9, lit: true, sharp: 1.1 }, ...each(FOLK, (i) => acts(['woman2', 'old3', 'man9'][i], 'stands points wonders cheers', { over: 6 })), ...each(LAW, (i) => acts(['pharisee', 'pharisee2', 'scribe'][i], 'stands points calls waits', { over: 7 })), one: { says: '!#eye > #eye', tail: 'left', over: 30 }, door: { is: 'ten-virgins/portal', behind: true, over: 2, lit: 'inside win-l win-r', sharp: 0.9 }, shine: { is: 'jesus-birth/glow', over: 4, lit: true, sharp: 0.5 },
};

export const first = {
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, lids: { z: 0.05 }, ...each(SOUNDS, () => ({ z: 0.02, size: 0.3, show: 0 })), man: { dx: 46, z: 0.28, face: -1, pose: 'sits' }, clay: { z: 0.27, show: 0 }, jesus: { dx: -250, x: -60, z: 0.3, pose: 'walks' }, ...each(row('with', 2), (i) => ({ dx: -290, x: -60, z: [0.38, 0.44][i], pose: 'walks' })), who: { dx: -72, y: -150, z: 0.28, size: 0.1 },
  siloa: { z: 0.5 }, drops: { dx: 40, y: -60, z: 0.2, size: 0.5, show: 0 }, mirrored: { dx: 0, y: 30, z: 0.3, size: 1.1, show: 0 }, ...each(FOLK, (i) => ({ dx: [-116, -70, 118][i], z: [0.36, 0.44, 0.38][i], face: i === 2 ? -1 : 1 })), ...each(LAW, (i) => ({ dx: [-112, 84, 128][i], z: [0.3, 0.32, 0.4][i], face: i ? -1 : 1 })), one: { dx: -28, y: -150, z: 0.26, size: 0.1 }, door: { dx: -30, z: 0.5 }, 'door/leaf-l': { wide: 0.16 }, 'door/leaf-r': { wide: 0.16 }, 'door/arch': { show: 0 }, shine: { z: 0.3, size: 0.2, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};
const rings = (n, at, dx, y) => [[`sound-${n}`, at, 0, { up: 1, show: 0.9, size: 0.3, dx, y }], [`sound-${n}`, at, 1.3, { size: 1.5, show: 0 }, 'out']];
/** The clay is on his eyes wherever he goes. */
const EYES = { y: -126 };

export const beats = [
  // «As he went along, he saw a man who had been blind from birth.» «Rabbi, who has sinned, he or his parents?»
  { verse: '43.9.1-3', lasts: 12, cues: [
    ['lids', 0, 0, { up: 1 }], ['street town man', 0, 0.1, { up: 1 }], ...rings(1, 0.6, -90, -120), ...rings(2, 1.2, -50, -150), ...rings(3, 1.8, -10, -110), ...rings(4, 2.3, 50, -170), ...rings(5, 2.9, 30, -130), ...rings(1, 3.5, 10, -150), ['jesus', 2.2, 0, { up: 1 }], ['with-1 with-2', 2.2, 0, { up: 1 }], ['jesus', 2.2, 2.2, { dx: -26, x: 0 }, 'even'], ['with-1', 2.2, 2.4, { dx: -84, x: 0 }, 'even'], ['with-2', 2.2, 2.4, { dx: -126, x: 0 }, 'even'], ['lids/top', 4, 1, { y: -700 }], ['lids/bottom', 4, 1, { y: 700 }], ['lids', 5, 0, { up: 0 }], ['jesus', 4.4, 0, { pose: 'stands' }], ['with-1 with-2', 4.6, 0, { pose: 'stands' }], ['with-1', 5.2, 0, { pose: 'points' }], ...says('who', 5.6, 4, 2, 0.9), ['jesus', 9.6, 0, { pose: 'speaks' }],
  ] },
  // «He spat on the ground, made clay and put it on his eyes.»
  { verse: '43.9.6', lasts: 9, cues: [
    ['with-1', 0, 0, { pose: 'stands' }], ['jesus', 0.4, 0, { pose: 'tends' }], ['world', 0, 0, { at: 'man', up: 60 }], ['world', 0.6, 2, { zoom: 1.55 }], ['clay', 1.4, 0, { up: 1, dx: 8, y: -4, show: 0, size: 0.6 }], ['clay', 1.6, 0.6, { show: 1, size: 1.2 }], ['clay', 3, 0.7, { dx: 20, y: -60 }], ['jesus', 3, 0, { pose: 'reaches' }], ['jesus', 3, 0.5, { dx: -14 }], ['clay', 4, 0.5, { dx: 46, y: -74, size: 0.9 }], ['man', 5, 0, { pose: 'stands' }], ['clay', 5, 0.2, { dx: 46, ...EYES }], ['jesus', 5.6, 0, { pose: 'points' }], ['jesus', 5.6, 0.5, { dx: -34 }], ['world', 6, 1.6, { zoom: 1 }], ['man', 7, 0, { face: 1 }],
  ] },
  // «Go and wash in the pool of Siloam!» He went and washed.
  { verse: '43.9.7', lasts: 10.4, cues: [
    ['man', 0.2, 0, { pose: 'walks' }], ['man clay', 0.2, 1.8, { dx: 250, x: 60 }, 'even'], ['street town jesus with-1 with-2', 2, 0.4, { up: 0 }], ['siloa', 2.3, 0.5, { up: 1 }], ['town', 2.3, 0.4, { up: 1 }], ['man clay', 2.3, 0, { dx: -250, x: -60, z: 0.34 }], ['clay', 2.3, 0, { z: 0.33 }], ['man clay', 2.5, 2, { dx: -96, x: 0 }, 'even'], ['man', 2.5, 0, { y: -66 }], ['clay', 2.5, 0, { y: -192 }], ...[0, 1, 2].flatMap((i) => [['man', 4.5 + i * 0.6, 0.45, { dx: -68 + i * 30, y: -44 + i * 22 }], ['clay', 4.5 + i * 0.6, 0.45, { dx: -68 + i * 30, y: -170 + i * 22 }]]), ['man', 6.6, 0, { pose: 'tends' }], ['clay', 6.6, 0.2, { dx: 8, y: -70 }], ['drops', 7.2, 0, { up: 1, dx: 18, y: -50 }], ...[7.2, 8.2].flatMap((at) => [['drops', at, 0.2, { show: 1 }], ['drops', at, 0.7, { y: -84, size: 0.8 }, 'out'], ['drops', at + 0.5, 0.3, { show: 0 }], ['drops', at + 0.9, 0, { y: -50, size: 0.5 }]]), ['clay', 7.4, 1.8, { show: 0 }],
  ] },
  // «… and came back seeing.»
  { verse: '43.9.7', lasts: 11, cues: [
    ['siloa town man drops clay', 0, 0.3, { up: 0 }], ['lids', 0, 0, { up: 1 }], ['lids/top', 0, 0.3, { y: 0 }], ['lids/bottom', 0, 0.3, { y: 0 }], ['sky', 0, 0.2, 'blinding'], ['mirrored', 0.4, 0, { up: 1, show: 1 }], ['lids/top', 1, 0.7, { y: -70 }], ['lids/bottom', 1, 0.7, { y: 70 }], ['lids/top', 1.9, 0.25, { y: -8 }], ['lids/bottom', 1.9, 0.25, { y: 8 }], ['lids/top', 2.4, 1.3, { y: -700 }], ['lids/bottom', 2.4, 1.3, { y: 700 }], ['lids', 3.8, 0, { up: 0 }], ['sky', 2.6, 1.6, 'morning'],
    ['mirrored', 5.4, 0.5, { show: 0, y: 90 }], ['street town', 5.4, 0.5, { up: 1 }], ['man', 5.5, 0, { dx: 0, y: 0, x: 0, z: 0.28, face: 1, pose: 'looks' }], ['man', 5.6, 0.4, { up: 1 }], [FOLK.join(' '), 5.9, 0.4, { up: 1 }, 'pop', 0.15], ['man', 7.2, 0, { face: -1 }], ['man', 8, 0, { pose: 'cheers', face: 1 }], ['folk-1', 7.4, 0, { pose: 'points' }], ['folk-3 folk-2', 7.8, 0, { pose: 'wonders' }], [FOLK.join(' '), 9.2, 0, { pose: 'cheers' }, 'smooth', 0.15],
  ] },
  // «One thing I know: I was blind, but now I see.»
  { verse: '43.9.15-25', lasts: 11.4, cues: [
    [FOLK.join(' '), 0, 0.4, { up: 0 }], ['door', 0.2, 0.5, { up: 1 }], [LAW.join(' '), 0.5, 0.4, { up: 1 }, 'pop', 0.15], ['man', 0.3, 0, { pose: 'stands' }], ['law-1', 1.6, 0, { pose: 'points' }], ['man', 1.7, 0, { face: -1 }], ['law-2', 2.8, 0, { pose: 'calls' }], ['man', 2.9, 0, { face: 1 }], ['law-3', 3.8, 0, { pose: 'points' }], ['law-1', 4.2, 0, { pose: 'waits' }], ['man', 4.6, 0, { pose: 'speaks' }], ...says('one', 4.8, 5.4, 3, 0.9), ['law-2', 6.4, 0, { pose: 'waits' }], ['law-1', 9.6, 0, { pose: 'calls' }], ['law-2', 10, 0, { pose: 'points' }],
  ] },
  // «And they threw him out.»
  { verse: '43.9.34', lasts: 6.4, cues: [
    ['man', 0.3, 0, { pose: 'walks', face: 1 }], ['man', 0.3, 0.7, { dx: 74, turn: 12 }, 'out'], ['man', 1, 0.3, { turn: 0 }], [LAW.join(' '), 0.3, 0, { pose: 'points', face: 1 }], ...LAW.map((name, i) => [name, 0.8 + i * 0.15, 1, { dx: [-50, -20, -34][i], z: 0.47 }]), [LAW.join(' '), 2, 0.25, { show: 0 }], ['door/arch', 2.2, 0, { show: 1 }], ['door/leaf-l door/leaf-r', 2.2, 0.5, { wide: 1 }, 'fall'], ['man', 1.6, 0, { pose: 'stands' }], ['man', 3.4, 0, { pose: 'looks' }], ['sky', 3, 2.6, 'dusk'],
  ] },
  // «Do you believe in the Son of Man?» «You have seen him.» «Lord, I believe!»
  { verse: '43.9.35-38', lasts: 11, cues: [
    ['man', 0.2, 0, { pose: 'sits', face: -1 }], ['man', 0.2, 0.5, { dx: 50 }], ['jesus', 0.6, 0, { up: 1, dx: -250, x: -60, z: 0.28, pose: 'walks', face: 1 }], ['jesus', 0.6, 2.2, { dx: -26, x: 0 }, 'even'], ['jesus', 2.8, 0, { pose: 'speaks' }], ['man', 3.4, 0, { pose: 'stands' }], ['shine', 5, 0, { up: 1, dx: -20, y: -70 }], ['shine', 5, 2, { show: 0.9, size: 0.6 }], ['world', 0, 0, { at: 'jesus', up: 70 }], ['world', 4.6, 2.6, { zoom: 1.3 }], ['man', 6.4, 0, { pose: 'wonders' }], ['man', 7.8, 0, { pose: 'falls' }], ['jesus', 8.4, 0, { pose: 'reaches' }], ['sky', 4, 3, 'gold'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('mirrored/wave').x = 4 * swing(time, 1.6); of('shine').size *= 1 + 0.04 * swing(time, 2.4); of('siloa/shine').x += 5 * swing(time, 0.9);
  if (beat === SEES && since > 8) of('man').y -= 9 * Math.abs(swing(time, 5.4));
}
