// What the country looks like on the walk through time (docs/claude/vandring.md).
//
// The names a stop uses for its sky and its land, and the arithmetic that says
// where on the screen something a given number of stops ahead stands. No document
// and no canvas here: the server reads the colours too, and the tests read it all.

/**
 * The skies: three colours from the top to the horizon, how much light falls on
 * the land, how many stars, and where the sun or the moon is (`full` is a whole moon). `x` goes from the
 * middle of the road, `y` from the top (0) to the horizon (1).
 */
export const SKIES = {
  void: { sky: ['#04050a', '#05070e', '#080c17'], light: 0.02 },
  firstlight: { sky: ['#121a30', '#4a6384', '#fbeec6'], light: 0.32, rays: 1 },
  waters: { sky: ['#1f5f7c', '#66a8b5', '#d9eee4'], light: 0.8, clouds: 0.7 },
  thirdday: { sky: ['#3f8ba3', '#a4d3c8', '#f3ecc8'], light: 0.95, clouds: 0.6 },
  morning: { sky: ['#4a91a8', '#a3d0c9', '#fbe9bf'], light: 0.96, sun: [-0.3, 0.62, 1], clouds: 0.4 },
  day: { sky: ['#3a87a6', '#8cc6ca', '#e4f1d8'], light: 1, sun: [-0.26, 0.34, 0.9], clouds: 0.6 },
  noon: { sky: ['#4490ab', '#9fcfca', '#f4e8bf'], light: 1, sun: [0.24, 0.24, 1], clouds: 0.25 },
  gold: { sky: ['#5d8296', '#dcae72', '#fbdc95'], light: 0.94, sun: [0.3, 0.66, 1.3], clouds: 0.3 },
  lights: { sky: ['#1d2f5e', '#7f6f9c', '#f7cf98'], light: 0.86, sun: [-0.3, 0.6, 1.2], moon: [0.3, 0.3, 1.2], stars: 0.8 },
  blinding: { sky: ['#7fb0bd', '#ffeeb4', '#fffaea'], light: 1.02, rays: 1 },
  dusk: { sky: ['#363a66', '#a2586c', '#f3a55c'], light: 0.72, sun: [0.26, 0.95, 1.5], stars: 0.15, clouds: 0.3 },
  evening: { sky: ['#18264a', '#4b5580', '#dd9863'], light: 0.52, stars: 0.5 },
  night: { sky: ['#0a1330', '#1b2b54', '#44527e'], light: 0.38, stars: 1, moon: [0.28, 0.26, 1] },
  starry: { sky: ['#070d26', '#142149', '#3b4a78'], light: 0.34, stars: 2 },
  deep: { sky: ['#05070f', '#0a1020', '#171f36'], light: 0.2, stars: 0.12 },
  red: { sky: ['#1b1222', '#6b2433', '#e4682f'], light: 0.42 },
  storm: { sky: ['#232e38', '#42525c', '#87959a'], light: 0.5, clouds: 1.6 },
  fog: { sky: ['#5c6872', '#8b969c', '#c9ccc5'], light: 0.74, clouds: 0.8 },
  dawn: { sky: ['#2d4873', '#c47d7b', '#ffd69a'], light: 0.68, sun: [0.05, 1.02, 1.4], stars: 0.2 },
  sunrise: { sky: ['#5c9bb3', '#ffd786', '#fff3cc'], light: 1, sun: [0, 0.74, 1.9], rays: 1 },
  silent: { sky: ['#12121d', '#25253a', '#4b4966'], light: 0.4, stars: 0.5 },
  eclipse: { sky: ['#0b0a12', '#1e161f', '#54343a'], light: 0.3, dark: 1 },
  city: { sky: ['#eebb52', '#fbe09c', '#fffbe8'], light: 1.04, rays: 0.8 },
  // The week of the Passover has a full moon: it comes up as the sun goes down, and is low in the west when the rooster crows.
  moonrise: { sky: ['#1d2b55', '#625a87', '#e6a87e'], light: 0.58, stars: 0.4, moon: [-0.3, 0.8, 1.5], full: 1 },
  moonlit: { sky: ['#0c1839', '#233768', '#5c70a2'], light: 0.5, stars: 0.9, moon: [0.22, 0.34, 1.3], full: 1, clouds: 0.18 },
  moonset: { sky: ['#101a3b', '#343d68', '#94829a'], light: 0.44, stars: 0.6, moon: [0.34, 0.74, 1.45], full: 1 },
};

/**
 * The lands: near and far ground, the road, how the ground rises, what grows
 * there, and the five colours of a drawing that stands in it (the same names as
 * a book's cloth has in covers.css).
 */
export const LANDS = {
  deep: { near: '#0c2430', far: '#143746', road: '#9fd0d6', kind: 'sea', art: ['#12333f', '#081820', '#4b8390', '#e9f7f6', '#f1c25f'] },
  sea: { near: '#17606e', far: '#4c9aa5', road: '#d3efe6', kind: 'sea', art: ['#17606e', '#0d3c48', '#5fa5ad', '#f0faf6', '#f1c25f'] },
  eden: { near: '#2f6d49', far: '#8abb90', road: '#dcc68d', kind: 'hills', high: 0.9, grows: ['broad', 'bush', 'broad', 'palm', 'flower'], many: 1.5, art: ['#2f6d49', '#17452f', '#7fb58f', '#f1fbee', '#f0c25a'] },
  hills: { near: '#6d7233', far: '#bcba7c', road: '#e6d09a', kind: 'hills', high: 1, grows: ['olive', 'bush', 'cypress', 'stone', 'olive'], many: 1, art: ['#6d7233', '#3a3e17', '#aca75c', '#fdf8e6', '#f2c04e'] },
  desert: { near: '#b56f33', far: '#e7b87c', road: '#f4daa8', kind: 'dunes', high: 0.62, grows: ['stone', 'dry', 'stone', 'palm'], many: 0.4, art: ['#a8642c', '#64350f', '#d99b5b', '#fff5e4', '#ffd166'] },
  rock: { near: '#8a4c33', far: '#cd9271', road: '#ebc7a0', kind: 'peaks', high: 1.35, grows: ['stone', 'dry', 'stone'], many: 0.7, art: ['#8a4c33', '#4c2214', '#c98667', '#fff2e6', '#ffcf62'] },
  nile: { near: '#567d42', far: '#aebf7e', road: '#e8d29c', kind: 'low', high: 0.4, grows: ['palm', 'reed', 'palm', 'bush'], many: 1.1, art: ['#4c7139', '#28431d', '#8fae6f', '#fbf9e6', '#f4c453'] },
  jordan: { near: '#4f7d44', far: '#abc182', road: '#8fd2d8', kind: 'low', high: 0.55, grows: ['reed', 'palm', 'bush', 'reed', 'willow'], many: 1.2, art: ['#487040', '#25421e', '#8bb07a', '#f9fbec', '#f4c453'] },
  field: { near: '#ab8528', far: '#dec271', road: '#f0dda4', kind: 'low', high: 0.5, grows: ['wheat', 'wheat', 'wheat', 'olive', 'wheat'], many: 1.7, art: ['#94701c', '#553e0c', '#cfa94c', '#fffaea', '#ffe08a'] },
  city: { near: '#a27f50', far: '#dfc499', road: '#f1deb5', kind: 'hills', high: 0.8, grows: ['house', 'olive', 'house', 'cypress', 'bush'], many: 1.2, art: ['#94703f', '#523819', '#cba571', '#fffaf0', '#ffd166'] },
  ash: { near: '#3b2a2c', far: '#6e443b', road: '#8d6654', kind: 'hills', high: 0.7, grows: ['ruin', 'stone', 'dry', 'ruin'], many: 0.8, art: ['#4b3232', '#1d1112', '#a2685a', '#fbe9e0', '#ff9d4d'] },
  river: { near: '#25546a', far: '#76a4b4', road: '#dccca0', kind: 'low', high: 0.45, grows: ['willow', 'reed', 'palm', 'willow'], many: 1, art: ['#25546a', '#0e2e3e', '#6c9db2', '#e9f5fb', '#f0c25a'] },
  silent: { near: '#2b2a38', far: '#595872', road: '#8583a0', kind: 'hills', high: 0.7, grows: ['dry', 'stone'], many: 0.35, art: ['#33324a', '#17161f', '#8a88a3', '#f1f0f8', '#e9bd66'] },
  galilee: { near: '#66943f', far: '#bcd28d', road: '#f1e1b3', kind: 'hills', high: 0.9, grows: ['flower', 'bush', 'olive', 'flower', 'cypress', 'flower'], many: 1.5, art: ['#4f7a2e', '#2a4717', '#9dbf6e', '#fffdf0', '#f8c64a'] },
  garden: { near: '#5a9851', far: '#bcdba0', road: '#f8eabf', kind: 'hills', high: 0.8, grows: ['flower', 'cypress', 'flower', 'broad', 'flower'], many: 1.8, art: ['#417a3b', '#22451f', '#93c386', '#fffdf2', '#ffcf55'] },
  golgotha: { near: '#4a362c', far: '#7d5d4b', road: '#94725a', kind: 'hills', high: 0.9, grows: ['stone', 'dry'], many: 0.5, art: ['#4a362c', '#20140f', '#92705c', '#f7e9de', '#e9b565'] },
  roman: { near: '#a16c3a', far: '#e2b987', road: '#ecdab9', kind: 'hills', high: 0.7, grows: ['cypress', 'olive', 'column', 'house', 'cypress'], many: 1, art: ['#935d2c', '#522e10', '#ce9760', '#fff6ea', '#ffd166'] },
  // Holy Week: the places they are at.
  olives: { near: '#7c8449', far: '#c0c592', road: '#eedfb2', kind: 'hills', high: 1.05, grows: ['olive', 'oldolive', 'stone', 'olive', 'flower', 'cypress', 'olive'], many: 1.6, art: ['#687035', '#383d1a', '#a9ad68', '#fbfbe6', '#f2c04e'] },
  bethany: { near: '#8f7f49', far: '#d3c38e', road: '#f2e2b8', kind: 'hills', high: 0.8, grows: ['house', 'figtree', 'olive', 'house', 'bush', 'flower'], many: 1.3, art: ['#84733d', '#473c1a', '#bba868', '#fdf8e6', '#f2c04e'] },
  court: { near: '#cdb78e', far: '#f0e5cc', road: '#faf3e1', kind: 'low', high: 0.1, grows: ['pillar'], many: 0.8, art: ['#9c7f4d', '#55411f', '#cfb481', '#fffaf0', '#e8b64a'] },
  street: { near: '#7f654a', far: '#bba078', road: '#e6d2a8', kind: 'hills', high: 0.5, grows: ['block', 'house', 'block', 'cypress', 'block'], many: 1.7, art: ['#7d5f3d', '#432f18', '#b6946a', '#fff6e6', '#ffd166'] },
  upper: { near: '#86674a', far: '#c2a47c', road: '#eed9b0', kind: 'hills', high: 0.5, grows: ['block', 'block', 'house', 'block'], many: 1.9, art: ['#82603b', '#462f17', '#bd9769', '#fff6e6', '#ffd166'] },
  grove: { near: '#536340', far: '#93a478', road: '#d3cca0', kind: 'hills', high: 0.95, grows: ['oldolive', 'olive', 'oldolive', 'stone', 'oldolive'], many: 1.7, art: ['#4b5a37', '#262f19', '#8c9c6f', '#f6fbe9', '#f2c04e'] },
  yard: { near: '#6e5946', far: '#aa9073', road: '#d2ba94', kind: 'low', high: 0.22, grows: ['brazier', 'block', 'arch', 'brazier', 'block'], many: 1.2, art: ['#6b5340', '#33241a', '#a88d70', '#fdf3e6', '#ffc85a'] },
  pavement: { near: '#a1968a', far: '#d8cfc1', road: '#f2ecdf', kind: 'low', high: 0.12, grows: ['column', 'standard', 'column'], many: 0.8, art: ['#7f6a55', '#3d2f24', '#bda890', '#fffaf2', '#e8b64a'] },
  cave: { near: '#1c1823', far: '#0f0d15', road: '#4a4150', kind: 'peaks', high: 1.1, grows: ['stone'], many: 0.4, art: ['#3e3546', '#16121c', '#827488', '#f6eef4', '#f2c25f'] },
  // The road the book came: a city by the sea in Egypt, the cliffs by the Dead Sea, and the north.
  alexandria: { near: '#c2a06a', far: '#ecdcb4', road: '#f6ebcd', kind: 'low', high: 0.24, grows: ['column', 'palm', 'block', 'column', 'palm', 'bush'], many: 1.2, art: ['#2b6c7c', '#123f4b', '#77a9b2', '#fbf6e6', '#f2c04e'] },
  cliffs: { near: '#b98650', far: '#e8cfa4', road: '#f3dfb6', kind: 'peaks', high: 1.35, grows: ['stone', 'dry', 'stone', 'stone'], many: 0.55, art: ['#a06a35', '#5b3817', '#d3a268', '#fff6e4', '#ffd166'] },
  abbey: { near: '#54734d', far: '#a8bda2', road: '#d2c9a8', kind: 'hills', high: 0.55, grows: ['broad', 'cottage', 'bush', 'stone', 'broad'], many: 1.2, art: ['#466b4b', '#213a26', '#8caf8a', '#f6f8e8', '#e9bd5c'] },
  gables: { near: '#87694b', far: '#c6ae8a', road: '#decaa4', kind: 'hills', high: 0.42, grows: ['gable', 'gable', 'broad', 'gable'], many: 1.9, art: ['#8a4b33', '#4b2416', '#c08a68', '#fff4e4', '#f2c04e'] },
  spruce: { near: '#31543d', far: '#86a38c', road: '#c0ae86', kind: 'hills', high: 1.15, grows: ['fir', 'fir', 'stone', 'fir', 'fir'], many: 2, art: ['#2e5440', '#142c20', '#739a82', '#eff7ea', '#e9bd5c'] },
  fjord: { near: '#43694f', far: '#8eaeb4', road: '#cfc19a', kind: 'peaks', high: 1.5, grows: ['birch', 'fir', 'stone', 'redhouse', 'fir', 'birch'], many: 1.2, art: ['#2f5f72', '#143543', '#7ba3b1', '#f1f8f6', '#eec05c'] },
  lake: { near: '#4b7351', far: '#a2c0ae', road: '#d9cca4', kind: 'low', high: 0.55, grows: ['birch', 'fir', 'birch', 'redhouse', 'reed', 'fir'], many: 1.6, art: ['#34667a', '#173a48', '#80a9b6', '#f2f8f4', '#eec05c'] },
  meadow: { near: '#5b8d45', far: '#b6d092', road: '#e5d6a8', kind: 'hills', high: 0.8, grows: ['broad', 'flower', 'bush', 'cottage', 'broad', 'flower'], many: 1.5, art: ['#3f7343', '#1f4223', '#8dbb7f', '#fbfcec', '#f2c04e'] },
  gold: { near: '#cf9a30', far: '#f8e1a0', road: '#b9ebf0', kind: 'low', high: 0.3, grows: ['life', 'flower', 'life', 'flower'], many: 1.2, art: ['#a9741a', '#6d440a', '#e2bb69', '#fffdf2', '#fff0b0'] },
};

export const ART = ['--a', '--d', '--m', '--l', '--g'];

/** The page is this much longer for each stop, in px. */
export const PACE = 460;

/** How much closer something is for each stop nearer. */
const DEPTH = 0.86;
/** How large what stands `ahead` stops away is; 1 is where the reader stands. */
export const sizeAt = (ahead) => 1 / (1 + Math.max(ahead, -0.95) * DEPTH);

export const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** The road rests at each stop: this much of the way on either side of it, nothing moves. */
const REST = 0.17;
/** From how far the page is scrolled, counted in stops, to where the reader stands. */
export function standing(scrolled) {
  const stop = Math.floor(scrolled);
  return stop + smooth((scrolled - stop - REST) / (1 - 2 * REST));
}

// ── A psalm, which is read while it is shown ──

/** As one reads in peace: so many letters in a second, and a moment for each line. */
const LETTERS = 13;
const MOMENT = 1.1;
const SHORTEST = 2.4;
/** The last line stands this much longer. */
const AFTERWARDS = 3;
/**
 * Each beat lasts as long as its lines take to read, and no shorter than its pictures need. A line says which `beat`
 * it is in and how `long` it is. Back come the beats, and `at`: when each of the lines is there.
 */
export function paced(beats, lines) {
  const at = [];
  let begin = 0;
  const its = beats.map((beat, b) => {
    const takes = lines.filter((line) => line.beat === b).map(({ long }) => Math.max(SHORTEST, long / LETTERS + MOMENT));
    const reads = takes.reduce((sum, one) => sum + one, 0);
    const lasts = Math.max(beat.lasts, reads);
    let from = begin;
    for (const one of takes) {
      at.push(from);
      from += (one * lasts) / reads;
    }
    const all = lasts + (b === beats.length - 1 ? AFTERWARDS : 0);
    begin += all;
    return { ...beat, lasts: all };
  });
  return { beats: its, at };
}

/** How far to the side the road has gone, at a place on it. */
export const bend = (z) => 0.95 * Math.sin(z * 0.43) + 0.55 * Math.sin(z * 0.27 + 1.7);

/** The same number between 0 and 1 each time, for a place and a purpose. */
export function chance(a, b = 0) {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

const between = (a, b, t) => a + (b - a) * t;
function wave(x, seed) {
  const i = Math.floor(x);
  return between(chance(i, seed), chance(i + 1, seed), smooth(x - i));
}

/** How high the ground is, `x` to the side of the road and at `z` along it. */
export function rise(kind, high, x, z) {
  const off = Math.abs(x);
  const seed = Math.round(z * 2);
  if (kind === 'sea') return 0.02 * Math.sin(x * 5 + z * 9) + 0.012 * Math.sin(x * 11 - z * 5);
  if (kind === 'low') return high * smooth((off - 0.7) / 3) * (0.2 + 0.8 * wave(x * 0.7, seed)) + 0.02 * wave(x * 3, seed + 7);
  if (kind === 'dunes') return high * smooth((off - 0.45) / 2.4) * (0.25 + 0.75 * wave(x * 0.55, seed)) + 0.025 * Math.sin(x * 2.1 + z * 3);
  if (kind === 'peaks') {
    const t = x * 0.75 + seed * 0.61;
    const tooth = Math.abs((((t % 1) + 1) % 1) * 2 - 1);
    return high * smooth((off - 0.65) / 1.9) * (0.2 + 0.8 * tooth * (0.45 + 0.55 * wave(x * 0.8, seed))) + 0.03 * wave(x * 4, seed);
  }
  return high * smooth((off - 0.5) / 2) * (0.22 + 0.78 * wave(x * 0.8, seed)) + 0.03 * wave(x * 2.6, seed + 3);
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const blend = (a, b, t) => [between(a[0], b[0], t), between(a[1], b[1], t), between(a[2], b[2], t)];
/** A colour in the light of a sky; in little light it takes some of the sky's own. */
export const lightOn = (c, light, sky) => blend([c[0] * light, c[1] * light, c[2] * light], sky, 0.16 * (1 - Math.min(1, light)));
/** The ground the words stand on: the land in its light, so dark that light letters are read on it. */
export const underWords = (lit) => blend(lit, [9, 11, 15], 0.6);
export const css = (c, alpha = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`;

const skies = Object.fromEntries(Object.entries(SKIES).map(([name, s]) => [name, { ...s, sky: s.sky.map(rgb) }]));
const lands = Object.fromEntries(Object.entries(LANDS).map(([name, l]) => [name, { ...l, near: rgb(l.near), far: rgb(l.far), road: rgb(l.road) }]));

/** A light in the sky on its way from one stop to the next: it moves if both have it, and fades if one does. */
function disc(a, b, t) {
  if (!a && !b) return null;
  const [from, to] = [a ?? b, b ?? a];
  return { x: between(from[0], to[0], t), y: between(from[1], to[1], t), size: between(from[2], to[2], t), seen: between(a ? 1 : 0, b ? 1 : 0, t) };
}

/** The sky over the reader, `t` of the way from one stop's to the next one's. */
export function skyBetween(from, to, t) {
  const [a, b] = [skies[from], skies[to]];
  const n = (key) => between(a[key] ?? 0, b[key] ?? 0, t);
  return {
    sky: a.sky.map((c, i) => blend(c, b.sky[i], t)),
    light: n('light'), stars: n('stars'), clouds: n('clouds'), rays: n('rays'), dark: n('dark'), full: n('full'),
    sun: disc(a.sun, b.sun, t), moon: disc(a.moon, b.moon, t),
  };
}

/** One sky on its way to be another, `t` of the way, wherever the reader stands. */
export function skyInto(a, b, t) {
  const n = (key) => between(a[key], b[key], t);
  // A light that both have goes from where it was to where it will be.
  const lamp = (key) => {
    const [from, to] = [a[key] ?? b[key], b[key] ?? a[key]];
    if (!from) return null;
    return { x: between(from.x, to.x, t), y: between(from.y, to.y, t), size: between(from.size, to.size, t), seen: between(a[key]?.seen ?? 0, b[key]?.seen ?? 0, t) };
  };
  return {
    sky: a.sky.map((c, i) => blend(c, b.sky[i], t)),
    light: n('light'), stars: n('stars'), clouds: n('clouds'), rays: n('rays'), dark: n('dark'), full: n('full'),
    sun: lamp('sun'), moon: lamp('moon'),
  };
}

/** The land at a place on the road, `t` of the way between two stops. */
export function landBetween(from, to, t) {
  const [a, b] = [lands[from], lands[to]];
  const nearest = t < 0.5 ? a : b;
  return {
    near: blend(a.near, b.near, t), far: blend(a.far, b.far, t), road: blend(a.road, b.road, t),
    high: between(a.high ?? 0, b.high ?? 0, t), many: between(a.many ?? 0, b.many ?? 0, t),
    kind: nearest.kind, grows: nearest.grows ?? [],
  };
}
