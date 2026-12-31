// The man from Macedonia, Acts 16, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is an outstretched hand, on the other side of a sea. And she who is there when they come, is not the one they saw.

const [CALLED, OVER] = [1, 2];
/** Those who travel, where they walk and where they sit down by the sea. */
const FOUR = { paul: ['paulus', 34, 0.28, -36, 0.26], silas: ['silas', -8, 0.36, 40, 0.34], timothy: ['timoteus', -46, 0.3, 88, 0.26], luke: ['lukas', -88, 0.38, -92, 0.36] };
const NAMES = Object.keys(FOUR);
const COMPANY = NAMES.slice(1).join(' ');

export const cast = {
  soil: { is: 'paul-journey-1/soil', behind: true, over: 1 }, shore: { is: 'disciples-called/shore', behind: true, over: 2 }, beyond: { behind: true, over: 0, lit: 'lights', sharp: 0.6 }, 'gust-1': { is: 'pentecost/gust-1', over: 12, lit: true }, 'gust-2': { is: 'pentecost/gust-2', over: 12, lit: true },
  ...Object.fromEntries(NAMES.map((name) => { const [look] = FOUR[name]; return [name, { is: { walks: `${look}.walk`, shields: `${look}.guard`, stands: `${look}.stand`, looks: `${look}.back`, sits: `${look}.sit`, sleeps: `${look}.sleep`, ...(name === 'paul' && { reaches: 'paulus.sittalk', points: 'paulus.point', tells: 'paulus.talk' }) }, over: 6, shadow: 26 }]; })),
  man: { is: { calls: 'greek2.raise', begs: 'greek2.plead', gives: 'greek2.give', walks: 'greek2.walk' }, over: 5, lit: true, sharp: 1 }, path: { is: 'walking-water/path', behind: true, over: 3, lit: true, sharp: 0.6 }, boat: { is: 'storm-calmed/boat', behind: true, over: 6 }, mast: { is: 'storm-calmed/mast', behind: true, over: 4 },
  river: { is: 'jesus-baptism/river', behind: true, over: 0 }, reeds: { is: 'jesus-baptism/reeds', behind: true, over: 2 }, lydia: { is: { sits: 'lydia.sit', listens: 'lydia.sittalk', opens: 'lydia.heart' }, over: 7, sharp: 1.2, shadow: 26 }, 'other-1': { is: 'woman5.sit', limbs: false, over: 4, shadow: 24 }, 'other-2': { is: 'woman2.sit', limbs: false, over: 4, shadow: 24 }, purple: { over: 9 }, 'burns-1': { is: 'emmaus-road/burns-1', over: 12, lit: true, sharp: 1.2 },
};

export const first = {
  soil: { z: 0.74 }, shore: { z: 0.62, y: 480 }, beyond: { dx: 40, y: 10, z: 2, show: 0 }, 'gust-1': { dx: 420, y: -110, z: 0.2, face: -1, show: 0 }, 'gust-2': { dx: -420, y: -110, z: 0.2, show: 0 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: FOUR[name][1] - 260, z: FOUR[name][2], pose: 'walks' }])),
  man: { dx: 60, y: 6, z: 1.9, size: 0.9, face: -1, show: 0 }, path: { dx: 40, y: 0, z: 1.1, size: 0.5, show: 0 }, boat: { dx: 60, y: 10, z: 0.5, size: 0.66, show: 0 }, 'boat/oar': { show: 0 }, mast: { dx: 60, y: 10, z: 0.51, size: 0.66, show: 0 }, river: { z: 0.9 }, reeds: { dx: 0, z: 0.66 }, lydia: { dx: 58, z: 0.3, face: -1 }, 'other-1': { dx: 108, z: 0.42, face: -1 }, 'other-2': { dx: 20, z: 0.46 }, purple: { dx: 96, y: 2, z: 0.2, size: 0.8 }, 'burns-1': { dx: 58, y: -56, z: 0.29, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};

const all = (at, seconds, by, how) => NAMES.map((name) => [name, at, seconds, { dx: FOUR[name][1] + by }, how]);

export const beats = [
  // The Holy Spirit kept them from speaking the word in Asia. They tried to go into Bithynia, but the Spirit of Jesus did not let them. So they went down to Troas.
  { verse: '44.16.6-8', lasts: 13, cues: [
    ['sky', 0, 0.8, 'gold'], ['soil', 0, 0.3, { up: 1 }], [NAMES.join(' '), 0, 0, { up: 1, steps: 1 }], ...all(0, 2.4, 40, 'even'), ['gust-1', 2, 0, { up: 1, show: 0.9 }], ['gust-1', 2, 1.6, { dx: -460 }, 'even'], [NAMES.join(' '), 2.6, 0, { pose: 'shields', steps: 0 }, 'smooth', 0.1], ...all(2.8, 0.7, -10, 'out'), [NAMES.join(' '), 4.2, 0, { pose: 'walks', face: -1, steps: 1 }], ...all(4.4, 1.6, -60, 'even'), ['gust-2', 5.6, 0, { up: 1, show: 0.9 }], ['gust-2', 5.6, 1.6, { dx: 460 }, 'even'], [NAMES.join(' '), 6.2, 0, { pose: 'shields', steps: 0 }, 'smooth', 0.1], ...all(6.4, 0.7, 0, 'out'), ['shore', 7.8, 0, { up: 1 }], ['shore', 7.8, 2.4, { y: 0 }], ['soil', 9.6, 0.6, { show: 0 }], ['soil', 10.4, 0, { up: 0 }], ['gust-1 gust-2', 7.6, 0, { up: 0 }], [NAMES.join(' '), 7.8, 0, { pose: 'looks', face: 1 }, 'smooth', 0.1],
    ['sky', 9, 2.4, 'dusk'], ...NAMES.map((name, i) => [name, 10.8 + i * 0.2, 0, { pose: 'sits' }]), ...NAMES.map((name) => [name, 10.8, 0.8, { dx: FOUR[name][3], z: FOUR[name][4] }]),
  ] },
  // In the night Paul had a vision: a man from Macedonia stood there and begged him: «Come over to Macedonia and help us!»
  { verse: '44.16.9', lasts: 15.4, cues: [
    ['sky', 0, 1.6, 'night'], ['world', 0, 1.6, { night: 0.16 }], [NAMES.join(' '), 1, 0, { pose: 'sleeps' }, 'smooth', 0.2], ['beyond', 2.4, 0, { up: 1 }], ['beyond', 2.4, 1.4, { show: 1 }], ['man', 3.6, 0, { up: 1, pose: 'calls' }], ['man', 3.6, 0.8, { show: 1 }], ['path', 4.4, 0, { up: 1 }], ['path', 4.4, 1.2, { show: 0.8, size: 1 }], ['man', 5.4, 0, { pose: 'begs' }], ['paul', 6, 0, { pose: 'sits', face: 1 }], ['man', 6.8, 3.4, { z: 0.6, dx: 34, y: 14, size: 1 }], ['path', 6.8, 3, { z: 0.66, size: 1.1 }], ['man', 10.2, 0, { pose: 'gives' }], ['paul', 10.8, 0, { pose: 'reaches' }], ['man', 13, 1.6, { show: 0, z: 1.3 }], ['path', 13, 1.4, { show: 0 }], ['paul', 14.6, 0, { pose: 'sits' }],
  ] },
  // We set sail at once, straight across. On the sabbath we went out by the river, and spoke to the women there. One of them was called Lydia, and the Lord opened her heart.
  { verse: '44.16.10-14', lasts: 16.4, cues: [
    ['man path', 0, 0, { up: 0 }], ['sky', 0, 1.6, 'morning'], ['world', 0, 1.4, { night: 0 }], ['paul', 0.6, 0, { pose: 'points' }], [COMPANY, 1, 0, { pose: 'stands' }, 'smooth', 0.15], ['boat mast', 0.8, 0, { up: 1 }], ['boat mast', 0.8, 0.6, { show: 1 }], [NAMES.join(' '), 2.2, 0, { pose: 'walks', face: 1, steps: 1 }], ...NAMES.map((name, i) => [name, 2.2, 1, { dx: 4 + i * 36, y: -34, z: 0.505, size: 0.7 }]), [NAMES.join(' '), 3.2, 0, { pose: 'sits', steps: 0 }], [`boat mast ${NAMES.join(' ')}`, 4, 4, { x: 40, z: 1.6 }], ['air', 3.6, 1, { birds: 0.6 }],
    [`boat mast shore beyond`, 8, 0.4, { up: 0 }], [NAMES.join(' '), 8, 0.3, { up: 0 }], ['air', 8, 0.6, { birds: 0 }], ['soil', 8, 0, { show: 1, z: 0.64 }], ['river soil reeds', 8.1, 0.4, { up: 1 }], ['lydia other-1 other-2 purple', 8.3, 0.4, { up: 1 }, 'smooth', 0.08], ...NAMES.map((name) => [name, 8.4, 0, { x: 0, y: 0, z: FOUR[name][2], size: 1, dx: FOUR[name][1] - 230, pose: 'walks' }]), [NAMES.join(' '), 8.5, 0, { up: 1, steps: 1 }], ...NAMES.map((name) => [name, 8.5, 1.8, { dx: FOUR[name][1] - 62 }, 'even']), [NAMES.join(' '), 10.3, 0, { steps: 0, pose: 'stands' }], ['paul', 10.8, 0, { face: -1 }], ['paul', 11.6, 0, { face: 1, pose: 'tells' }], ['lydia', 12.8, 0, { pose: 'listens' }], ['burns-1', 13.6, 0, { up: 1 }], ['lydia', 13.6, 0, { pose: 'sits' }], ['burns-1', 13.6, 0.9, { show: 1, size: 0.86 }, 'out'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('shore/foam').y += 7 * swing(time, 1.1); of('shore/sea').x += 12 * swing(time, 0.5);
  if (beat === CALLED) { of('path').wide *= 1 + 0.08 * swing(time, 2.4); of('man').y += 2 * swing(time, 1.6); for (const [i, name] of NAMES.entries()) if (of(name).pose === 'sleeps') of(name).size *= 1 + 0.012 * swing(time, 1.3, i); }
  if (beat === OVER) { if (since < 8) { of('boat').turn += 1.6 * swing(time, 1.4); of('mast').turn += 1.6 * swing(time, 1.4); } of('burns-1').size *= 1 + 0.1 * swing(time, 4.6); }
}
