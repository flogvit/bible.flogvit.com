// Jerusalem through the ages (docs/claude/jerusalem.md): one hill, seen from the Mount of Olives, and
// what stands on it at each time.
//
// The picture is 1600 wide and 900 high, and looks west: south is on the left and north on the right. `t` is
// the time: 0 is the first in TIMES and 10 the last, and between two of them the one becomes the other.
//
// No document and no canvas here: the page draws with this while the handle is moved, the script makes the
// still pictures with it (scripts/jerusalem-drawings.ts), and the tests measure it.

import { clamp, mix, rgb, smooth } from './inside-world.js';
import { skyBetween } from './walk-world.js';

export const WIDE = 1600;
export const HIGH = 900;

/**
 * Each time has its light, and where one looks: what is in the middle of the picture, and how much of the hill is seen
 * on a screen that lies down (`see`) and on one that stands (`near`). One looks at the same place from Solomon to the
 * year 70, so that what is seen to change is the city. `top` is how high up in the picture there is something to see.
 */
export const TIMES = [
  { id: 'salem', sky: 'morning', middle: 570, see: 900, near: 740 },
  { id: 'david', sky: 'day', middle: 640, see: 1020, near: 860 },
  { id: 'solomon', sky: 'noon', middle: 706, see: 1110, near: 940 },
  { id: 'hezekiah', sky: 'gold', middle: 706, see: 1110, near: 940 },
  { id: 'fire', sky: 'red', middle: 706, see: 1110, near: 940 },
  { id: 'ruins', sky: 'fog', middle: 706, see: 1110, near: 940 },
  { id: 'return', sky: 'dawn', middle: 706, see: 1110, near: 940 },
  { id: 'nehemiah', sky: 'morning', middle: 706, see: 1110, near: 940 },
  { id: 'herod', sky: 'gold', middle: 730, see: 1160, near: 980 },
  { id: 'seventy', sky: 'eclipse', middle: 730, see: 1160, near: 980 },
  { id: 'new', sky: 'city', middle: 800, see: 1240, near: 1030, top: -50 },
];
const at = Object.fromEntries(TIMES.map(({ id }, i) => [id, i]));
const LAST = TIMES.length - 1;

/** A number between 0 and 1 that is always the same for the same thing. */
const chance = (i, k = 1) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
const between = (a, b, t) => a + (b - a) * t;

/** A soft line through the points: how high the ground is at each x. */
function through(points) {
  const p = (i) => points[clamp(i, 0, points.length - 1)];
  const lean = (i) => { const [a, b] = [p(i - 1), p(i + 1)]; return (b[1] - a[1]) / (b[0] - a[0] || 1); };
  return (x) => {
    let i = points.findIndex(([px]) => px > x) - 1;
    if (i < 0) i = x < points[0][0] ? 0 : points.length - 2;
    const [[x0, y0], [x1, y1]] = [p(i), p(i + 1)];
    const w = x1 - x0;
    const u = clamp((x - x0) / w);
    return y0 * (2 * u ** 3 - 3 * u * u + 1) + lean(i) * w * (u ** 3 - 2 * u * u + u) + y1 * (3 * u * u - 2 * u ** 3) + lean(i + 1) * w * (u ** 3 - u * u);
  };
}

/* ── The ground, which is the same all the time ── */

const FAR = through([[-900, 340], [-620, 356], [-380, 338], [-180, 360], [0, 348], [170, 336], [340, 350], [540, 330], [720, 342], [930, 322], [1130, 338], [1340, 318], [1600, 336], [1840, 320], [2120, 342], [2500, 328]]);
const FAR2 = through([[-900, 392], [-560, 374], [-240, 396], [0, 384], [240, 368], [450, 380], [700, 362], [980, 372], [1240, 356], [1500, 366], [1800, 352], [2120, 372], [2500, 356]]);
/** The sky goes down to here, behind the hills. */
export const SKY_ENDS = 420;
/** The western hill, which is the higher one. */
const WEST = through([[-900, 560], [-500, 600], [-200, 636], [60, 606], [150, 548], [240, 466], [340, 408], [470, 376], [620, 366], [790, 374], [960, 392], [1130, 402], [1320, 400], [1480, 390], [1800, 384], [2500, 400]]);
/** The ridge in front of it: the city of David is the lower end, and the top to the right is where the temple came. */
const RIDGE = through([[60, 790], [120, 752], [200, 712], [300, 672], [420, 636], [560, 600], [690, 566], [800, 536], [900, 508], [1010, 495], [1120, 498], [1230, 508], [1380, 504], [1600, 488], [1800, 478], [2500, 470]]);
/** The bottom of the Kidron valley. */
const VALLEY = through([[-900, 770], [-500, 800], [-200, 812], [60, 800], [250, 782], [480, 756], [740, 724], [1000, 696], [1280, 670], [1600, 650], [1800, 640], [2500, 600]]);
/** The slope of the Mount of Olives, where the reader stands. */
const NEAR = through([[-900, 890], [-200, 880], [0, 866], [260, 842], [560, 826], [860, 812], [1120, 800], [1380, 772], [1600, 740], [1800, 716], [2500, 660]]);
/** Down the slope of the ridge: 0 is the top of it and 1 the valley. */
const slope = (x, down) => between(RIDGE(x), VALLEY(x), down);

const under = (line, low, from = -1600, to = 3200, step = 25) => {
  const q = [];
  for (let x = from; x <= to; x += step) q.push([x, line(x)]);
  if (typeof low === 'number') q.push([to, low], [from, low]);
  else for (let x = to; x >= from; x -= step) q.push([x, low(x)]);
  return q;
};
/** Where the slope is laid out in steps, with a low wall of stones to hold the soil. */
const terraces = (line, steps, fill) => steps.map(([down, from, to]) => {
  const q = [];
  for (let x = from; x <= to; x += 20) q.push([x, line(x, down)]);
  for (let x = to; x >= from; x -= 20) q.push([x, line(x, down) + 2.6 * Math.sin(((x - from) / (to - from)) * Math.PI) ** 0.5]);
  return { q, fill };
});
/** A road on the ground: [x, y, how wide]. */
const road = (points, fill) => {
  const [line, wide] = [0, 2].map((n) => through(points.map((point) => [point[1], point[n]])));
  const [top, foot] = [points[0][1], points.at(-1)[1]];
  const rows = Array.from({ length: 25 }, (_, i) => between(top, foot, i / 24));
  return { q: [...rows.map((y) => [line(y) - wide(y) / 2, y]), ...rows.reverse().map((y) => [line(y) + wide(y) / 2, y])], fill };
};
const GROUND = [
  { q: under(FAR, 560), fill: '#a7b4a6', thin: 0.5 },
  { q: under(FAR2, 1200), fill: '#a9ab86', thin: 0.3 },
  { q: under(WEST, 1200), fill: '#b9a672' },
  { q: under((x) => between(WEST(x), 760, 0.34), 1200), fill: '#a8955f' },
  ...terraces((x, down) => between(WEST(x), 760, down), [[0.3, -560, 60], [0.42, 20, 420], [0.5, 380, 700], [0.56, -420, 130], [0.62, 90, 300]], '#c6b47f'),
];
const RIDGE_SIDE = [
  { q: under(RIDGE, 1200, 75), fill: '#c3aa6c' },
  { q: under((x) => slope(x, 0.42), 1200, 75), fill: '#b2985c' },
  { q: under((x) => slope(x, 0.8), 1200, 50), fill: '#9c884f' },
  ...terraces(slope, [[0.3, 1180, 1520], [0.5, 900, 1260], [0.56, 1300, 1900], [0.62, 420, 690], [0.68, 980, 1400], [0.72, 200, 400], [0.74, 1480, 2200], [0.84, 560, 1040], [0.9, 1120, 1640]], '#c9b57a'),
  road([[712, 660, 5], [744, 684, 6], [722, 706, 8], [766, 734, 10]], '#d8c592'),
];
/** The valley and the slope the reader stands on, from the back to the front. */
const VALLEY_GROUND = [{ q: under(VALLEY, 1200), fill: '#93854b' }];
const FOOT = [{ q: under((x) => between(VALLEY(x), NEAR(x), 0.55), 1200), fill: '#878048' }, road([[763, 719, 10], [800, 744, 12], [846, 770, 16], [868, 792, 21], [912, 822, 27]], '#d3c08a')];
const SLOPE = [{ q: under(NEAR, 1400), fill: '#6c7440' }, road([[903, 808.5, 26], [950, 842, 38], [1040, 876, 56], [1120, 920, 78], [1290, 1010, 120], [1560, 1160, 200]], '#c9b67e')];

/* ── What has a beginning and an end ── */

/** How much of it stands: it comes on the way to `from`, each part when its turn is (`turn`, 0 to 1). */
const risen = (t, from, turn = 0, quick = 0.34) => (from <= 0 ? 1 : smooth((t - (from - 0.86 + turn * (0.72 - quick))) / quick));
/** How much of it has fallen, after the fire at `to`. */
const fallen = (t, to, turn = 0) => smooth((t - (to + 0.12 + turn * 0.4)) / 0.3);
/** How hot the fire is, at the two times the city burned. */
export const heat = (t) => Math.max(...[at.fire, at.seventy].map((n) => Math.min(smooth((t - n + 0.62) / 0.5), 1 - smooth((t - n - 0.2) / 0.5))));
/** Where it still burns when the reader stops there. What is taken down by those who build does not burn. */
const burning = (t, n, turn) => (n !== at.fire && n !== at.seventy ? 0 : Math.min(smooth((t - n + 0.62 - turn * 0.2) / 0.24), 1 - smooth((t - n - 0.15 - turn * 0.3) / 0.3)));

const STONE = ['#e7d5ab', '#dcc695', '#efe2c0', '#d4ba86', '#e2cda0'];
const OLD = ['#d3b580', '#c7a46c', '#dcc190', '#bf9b62'];
const WHITE = ['#f4ecd8', '#eadfc4', '#f8f2e3', '#e2d5b6', '#efe4cb'];
const SOOT = rgb('#3b2620');
const ASH = rgb('#d6c8a8');
/** The inside of a house with no roof. */
const GAP = rgb('#6d5f4b');

/**
 * A house: its front, its flat roof seen from above, and the side away from the light. `lives` are the times it
 * stands, and `gone` when what is left of it is cleared away.
 */
function house({ x, y, w, h, tones, lives, turn, k, gone = 99 }) {
  const fill = rgb(tones[Math.floor(chance(k, 2) * tones.length)]);
  const dark = mix(fill, [96, 70, 40], 0.34);
  const roof = mix(fill, [255, 250, 232], 0.42);
  const deep = w * 0.3;
  const broken = [0, 1, 2, 3, 4].map((i) => 0.12 + chance(k, 10 + i) * 0.42);
  const openings = chance(k, 3) < 0.75 ? [[0.2 + chance(k, 4) * 0.2, 0.34, 0.15, 0.24], ...(w > 17 ? [[0.62, 0.34, 0.13, 0.24]] : []), ...(chance(k, 5) < 0.4 ? [[0.42, 0, 0.18, 0.42]] : [])] : [[0.4, 0, 0.2, 0.46]];
  return {
    y, x,
    draw(t, out, time) {
      for (const [from, to] of lives) {
        if (t < from - 0.9 || t > Math.max(to + 1, gone) + 0.9) continue;
        const up = risen(t, from, turn);
        if (up <= 0.01) continue;
        const end = Number.isFinite(to);
        const down = end ? fallen(t, to, turn) : 0;
        const left = end ? 1 - smooth((t - gone + 0.7 - turn * 0.3) / 0.35) : 1;
        if (left <= 0.01) continue;
        const fire = end ? burning(t, to, turn) : 0;
        const high = h * up;
        const c = mix(mix(fill, SOOT, fire * 0.62), ASH, down * 0.72);
        const top = broken.map((b) => high * between(1, b, down));
        // What was the wall at the back is seen when the roof is gone.
        if (down > 0.3) out.push({ q: [[x + deep * 0.5, y - deep * 0.3], [x + deep * 0.5, y - deep * 0.3 - high * broken[2]], [x + w * 0.5 + deep * 0.5, y - deep * 0.3 - high * (broken[0] + 0.12)], [x + w * 0.82 + deep * 0.5, y - deep * 0.3 - high * broken[1]], [x + w + deep * 0.5, y - deep * 0.3]], c: GAP, a: left * smooth((down - 0.3) / 0.5) });
        if (down < 0.98) {
          out.push({ q: [[x + w, y], [x + w + deep * 0.5, y - deep * 0.42], [x + w + deep * 0.5, y - deep * 0.42 - top[4]], [x + w, y - top[4]]], c: mix(mix(dark, SOOT, fire * 0.7), ASH, down), a: left * (1 - down) });
          out.push({ q: [[x, y - high], [x + deep * 0.5, y - high - deep * 0.42], [x + w + deep * 0.5, y - high - deep * 0.42], [x + w, y - high]], c: mix(roof, SOOT, fire * 0.5), a: left * (1 - down) });
        }
        out.push({ q: [[x, y], ...top.map((v, i) => [x + (w * i) / 4, y - v]), [x + w, y]], c, a: left });
        if (down < 0.6 && up > 0.6) for (const [ox, oy, ow, oh] of openings) out.push({ q: [[x + w * ox, y - high * oy], [x + w * ox, y - high * (oy + oh)], [x + w * (ox + ow), y - high * (oy + oh)], [x + w * (ox + ow), y - high * oy]], c: fire > 0.3 ? [255, 176, 82] : mix(dark, [60, 40, 24], 0.55), a: left * (1 - down) });
        if (fire > 0.05 && chance(k, 6) < 0.5) flame(out, x + w * (0.3 + chance(k, 7) * 0.4), y - high * (1 - down * 0.6), (9 + chance(k, 8) * 15) * fire, time, k);
      }
    },
  };
}

/** A flame, which never stands quite still. */
function flame(out, x, y, high, time, k) {
  const sway = Math.sin(time * 7 + k * 2.3) * 0.16 + Math.sin(time * 11 + k) * 0.07;
  const tall = high * (1 + Math.sin(time * 9 + k * 1.7) * 0.13);
  for (const [part, c, a] of [[1, [224, 74, 36], 0.92], [0.7, [250, 148, 50], 0.95], [0.38, [255, 226, 140], 0.95]]) {
    const [h, w] = [tall * part, high * 0.36 * part];
    out.push({ lit: true, q: [[x - w, y], [x - w * 1.05, y - h * 0.3], [x - w * 0.42 + sway * h * 0.4, y - h * 0.66], [x + sway * h, y - h], [x + w * 0.5 + sway * h * 0.35, y - h * 0.56], [x + w * 1.05, y - h * 0.26], [x + w, y]], c, a });
  }
}

/** The smoke of a city: it is carried up and north, out of the picture, and rolls as it goes. */
function plume(out, { x, y, wide, much, time, c, k }) {
  const up = y + 240;
  for (const [part, a] of [[1, 0.2], [0.7, 0.24], [0.42, 0.3]]) {
    const [near, away] = [[], []];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const middle = x + u ** 1.5 * up * 0.42 + Math.sin(u * 4.2 + k - time * 0.25) * wide * u * 0.5;
      const half = wide * part * (0.18 + 1.1 * u ** 0.75);
      const roll = (side) => half * (0.82 + 0.34 * Math.abs(Math.sin(u * 15 + k * side - time * 0.55)));
      near.push([middle - roll(1.7), y - u * up]);
      away.unshift([middle + roll(2.9), y - u * up]);
    }
    out.push({ q: [...near, ...away], c, a: a * much });
  }
}

/** Smoke from a fire that somebody tends: small, and goes up and north, with the wind from the sea. */
function smoke(out, { x, y, high, wide, much, time, c, k, many = 9 }) {
  for (let i = 0; i < many; i++) {
    const u = (i / many + time * 0.035 + chance(k, 30)) % 1;
    const bend = Math.sin(u * 5 + k * 1.7 + time * 0.3) * wide * 0.5;
    out.push({ glow: [x + bend + u * u * high * 0.34, y - u * high, wide * (0.5 + u * 1.5)], c, a: much * Math.min(1, u * 7) * (1 - u) * 0.62 });
  }
}

/** The houses of a part of the city, in rows along the slope, and each a little different. */
function quarter({ from, to, top, foot, rows, wide, tones, lives, gone, seed, full = 0.9 }) {
  const out = [];
  let k = seed * 1000;
  for (let row = 0; row < rows; row++) {
    const down = rows > 1 ? row / (rows - 1) : 0;
    let x = from + chance(seed, 50 + row) * wide * 0.8;
    while (x < to) {
      k++;
      const w = wide * (0.78 + chance(k, 1) * 0.62);
      if (chance(k, 9) < full) {
        const y = between(top(x + w / 2), foot(x + w / 2), down) + (chance(k, 11) - 0.5) * 4;
        // The city grows from one end to the other, and not in straight lines.
        const turn = clamp((x - from) / (to - from) * 0.62 + chance(k, 12) * 0.38);
        out.push(house({ x, y, w, h: w * (0.5 + chance(k, 13) * 0.36), tones, lives, turn, k, gone }));
      }
      x += w * (1.04 + chance(k, 14) * 0.24);
    }
  }
  return out;
}

/** A wall with towers, piece by piece along its line. What is left of it after the fire is never of one height. */
function wall({ line, high, lives, gone = 99, tone = '#d9c08a', seed, tower = 1.55, step = 17, gate = [] }) {
  const pieces = [];
  let whole = 0;
  const legs = line.slice(1).map(([x, y], i) => { const [x0, y0] = line[i]; const long = Math.hypot(x - x0, y - y0); whole += long; return { x0, y0, x, y, long }; });
  let gone_by = 0;
  for (const { x0, y0, x, y, long } of legs) {
    const n = Math.max(1, Math.round(long / step));
    for (let i = 0; i < n; i++) pieces.push({ a: [between(x0, x, i / n), between(y0, y, i / n)], b: [between(x0, x, (i + 1) / n), between(y0, y, (i + 1) / n)], turn: (gone_by + (long * i) / n) / whole });
    gone_by += long;
  }
  const fill = rgb(tone);
  return {
    y: Math.min(...line.map(([, y]) => y)),
    draw(t, out, time) {
      for (const [from, to] of lives) {
        const end = Number.isFinite(to);
        if (t < from - 0.9 || t > gone + 0.9) continue;
        const left = end ? 1 - smooth((t - gone + 0.8) / 0.4) : 1;
        if (left <= 0.01) continue;
        pieces.forEach(({ a, b, turn }, i) => {
          const k = seed * 500 + i;
          const up = risen(t, from, turn, 0.2);
          if (up <= 0.01) return;
          const down = end ? fallen(t, to, chance(k, 3)) : 0;
          const fire = end ? burning(t, to, chance(k, 4)) * 0.5 : 0;
          const h = high * up;
          const [ha, hb] = [1, 2].map((n) => h * between(1, 0.1 + chance(k, n) * 0.62, down));
          const c = mix(mix(mix(fill, [255, 248, 226], i % 2 ? 0.1 : 0), SOOT, fire), ASH, down * 0.6);
          out.push({ q: [a, [a[0], a[1] - ha], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - (ha + hb) / 2 - (down ? (chance(k, 5) - 0.5) * 5 * down : 0)], [b[0], b[1] - hb], b], c, a: left });
          if (down < 0.4) {
            // The teeth on top, and the joints in the stone.
            const teeth = 1 - down * 2.5;
            for (const u of [0.08, 0.58]) out.push({ q: [[u, ha], [u, ha + 3.4 * up], [u + 0.32, ha + 3.4 * up], [u + 0.32, ha]].map(([v, w]) => [between(a[0], b[0], v), between(a[1], b[1], v) - w]), c, a: left * teeth });
            out.push({ q: [[a[0], a[1] - ha * 0.52], [b[0], b[1] - hb * 0.52], [b[0], b[1] - hb * 0.52 + 0.9], [a[0], a[1] - ha * 0.52 + 0.9]], c: mix(c, [110, 84, 48], 0.4), a: left * teeth * 0.7 });
          }
        });
        line.forEach(([x, y], i) => {
          if (gate.includes(i)) return;
          const k = seed * 900 + i;
          const turn = i / Math.max(1, line.length - 1);
          const up = risen(t, from, turn, 0.2);
          if (up <= 0.01) return;
          const down = end ? fallen(t, to, chance(k, 3)) : 0;
          const h = high * tower * up * between(1, 0.3 + chance(k, 2) * 0.3, down);
          const w = high * 0.66;
          const fire = end ? burning(t, to, chance(k, 4)) * 0.5 : 0;
          const c = mix(mix(mix(fill, [255, 248, 226], 0.18), SOOT, fire), ASH, down * 0.6);
          out.push({ q: [[x - w / 2, y + 3], [x - w / 2, y - h], [x, y - h - (down ? 4 * (chance(k, 6) - 0.5) : 0)], [x + w / 2, y - h * between(1, 0.7, down)], [x + w / 2, y + 2]], c, a: left });
          out.push({ q: [[x + w * 0.14, y + 2], [x + w * 0.14, y - h], [x + w / 2, y - h * between(1, 0.7, down)], [x + w / 2, y + 2]], c: mix(c, [110, 80, 44], 0.3), a: left });
          if (down < 0.4) for (const u of [-0.5, -0.16, 0.18]) out.push({ q: [[x + w * u, y - h], [x + w * u, y - h - 4], [x + w * (u + 0.24), y - h - 4], [x + w * (u + 0.24), y - h]], c, a: left * (1 - down * 2.5) });
        });
      }
    },
  };
}

/** Straight up and down, built from below: a platform, a tower, a court. */
const block = (x0, x1, y0, y1, c, a = 1) => ({ q: [[x0, y1], [x0, y0], [x1, y0], [x1, y1]], c, a });

/**
 * A drawing that stands on the hill: `w` wide with its foot at [x, y]. It is built from the foot up, and burns from the top.
 */
function raised({ art, x, y, w, h, lives, turn = 0.5, flip, burns = [] }) {
  return {
    y, x,
    draw(t, out, time) {
      for (const [from, to] of lives) {
        const end = Number.isFinite(to);
        if (t < from - 0.9 || t > to + 0.9) continue;
        const up = risen(t, from, turn, 0.5);
        const down = end ? fallen(t, to, turn * 0.5) : 0;
        const built = up * (1 - down);
        if (built <= 0.01) continue;
        const fire = end && burns.includes(to) ? burning(t, to, 0.3) : 0;
        out.push({ art, x: x - w / 2, y: y - h, w, h, built, flip, a: end && !burns.includes(to) ? 1 - smooth((t - to - 0.1) / 0.3) : 1, tints: fire ? [[SOOT, fire * 0.55]] : [] });
        if (fire > 0.05) for (let i = 0; i < 9; i++) flame(out, x + (i / 8 - 0.5) * w * 0.84, y - h * built * (0.5 + 0.42 * Math.sin((i / 8) * Math.PI)), (20 + chance(i, 40) * 26) * fire, time, i * 3.1);
      }
    },
  };
}

/* ── What is built, in the order it stands from the back to the front ── */

const all = (...parts) => parts.flat(Infinity);
const plus = (line, by) => (x) => line(x) + by;
const { salem, david, solomon, hezekiah, fire, ruins, nehemiah, herod, seventy } = at;
const home = at.return;
const made = at.new;

/** The western hill: empty until the days of Hezekiah, and again for three hundred years after the fire. */
const westward = all(
  wall({ line: [[150, 560], [196, 500], [262, 448], [352, 402], [470, 377], [610, 367], [760, 374], [900, 392]], high: 15, lives: [[hezekiah, fire]], gone: herod, seed: 1 }),
  wall({ line: [[120, 590], [170, 528], [250, 456], [352, 402], [470, 377], [610, 367], [760, 374], [930, 394], [1090, 402], [1250, 402], [1360, 400]], high: 18, lives: [[herod, seventy]], gone: made, seed: 2, tone: '#ead9b2' }),
  // The three towers of the palace are what was left when the rest was gone (Josephus, War 7.1).
  raised({ art: 'towers', x: 640, y: 374, w: 150, h: 92, lives: [[herod, made - 0.35]], turn: 0.3 }),
  quarter({ from: 236, to: 850, top: plus(WEST, 20), foot: plus(WEST, 142), rows: 8, wide: 19, tones: STONE, lives: [[hezekiah, fire]], gone: herod - 0.3, seed: 3, full: 0.82 }),
  quarter({ from: 190, to: 900, top: plus(WEST, 17), foot: plus(WEST, 156), rows: 10, wide: 18, tones: WHITE, lives: [[herod, seventy]], gone: made, seed: 4, full: 0.96 }),
  quarter({ from: 900, to: 1360, top: plus(WEST, 16), foot: plus(WEST, 84), rows: 6, wide: 18, tones: WHITE, lives: [[herod, seventy]], gone: made, seed: 5, full: 0.9 }),
  wall({ line: [[120, 590], [150, 650], [204, 706]], high: 17, lives: [[hezekiah, fire]], gone: herod, seed: 6 }),
  wall({ line: [[120, 590], [140, 652], [196, 716]], high: 20, lives: [[herod, seventy]], gone: made, seed: 7, tone: '#ead9b2' }),
);

/** The top of the ridge, where the temple stood. */
const MIDDLE = 1016;
const holy = all(
  // Where Araunah threshed, and David built an altar.
  raised({ art: 'threshing', x: MIDDLE, y: 506, w: 92, h: 34, lives: [[david, david + 0.3]] }),
  // The platform of Solomon is what the second temple stood on too.
  { y: 500, draw(t, out) {
    const up = risen(t, solomon, 0.1, 0.3) * (1 - risen(t, herod, 0.1, 0.3));
    if (up <= 0.01) return;
    const worn = smooth((t - fire - 0.2) / 0.4);
    const c = mix(rgb('#dcc797'), ASH, worn * 0.4 * (1 - 0.5 * smooth((t - ruins - 0.3) / 0.5)));
    const [x0, x1, low] = [896, 1140, 534];
    out.push({ q: [[x0, low + 8], [x0, low - 36 * up], [x1, low - 36 * up], [x1, low]], c }, { q: [[x0, low - 36 * up], [x0 + 16, low - 36 * up - 9], [x1 - 10, low - 36 * up - 9], [x1, low - 36 * up]], c: mix(c, [255, 250, 232], 0.4) });
    for (let i = 1; i < 4; i++) out.push({ q: [[x0, low - 36 * up * (i / 4)], [x1, low - 36 * up * (i / 4) - 3], [x1, low - 36 * up * (i / 4) - 2], [x0, low - 36 * up * (i / 4) + 1]], c: mix(c, [110, 84, 48], 0.35), a: 0.6 });
  } },
  // Herod made the top twice as large, with walls of great stones round it. They stand today.
  raised({ art: 'platform', x: MIDDLE, y: 592, w: 420, h: 118, lives: [[herod, made - 0.3]], turn: 0.1 }),
  raised({ art: 'antonia', x: 1196, y: 482, w: 74, h: 78, lives: [[herod, seventy]], burns: [seventy], turn: 0.5 }),
  raised({ art: 'colonnade', x: MIDDLE, y: 482, w: 380, h: 30, lives: [[herod, seventy]], burns: [seventy], turn: 0.4 }),
  raised({ art: 'stoa', x: 846, y: 490, w: 66, h: 56, lives: [[herod, seventy]], burns: [seventy], turn: 0.6 }),
  raised({ art: 'temple-solomon', x: MIDDLE, y: 496, w: 112, h: 112, lives: [[solomon, fire]], burns: [fire], turn: 0.6 }),
  raised({ art: 'temple-second', x: MIDDLE, y: 496, w: 92, h: 84, lives: [[home, herod - 0.7]], turn: 0.8 }),
  raised({ art: 'temple-herod', x: MIDDLE, y: 490, w: 170, h: 150, lives: [[herod, seventy]], burns: [seventy], turn: 0.9 }),
  raised({ art: 'altar', x: MIDDLE + 84, y: 498, w: 26, h: 17, lives: [[solomon, fire]] }),
  raised({ art: 'altar', x: MIDDLE + 76, y: 498, w: 26, h: 17, lives: [[home, herod - 0.7]], turn: 0 }),
  raised({ art: 'court', x: MIDDLE, y: 500, w: 300, h: 34, lives: [[herod, seventy]], burns: [seventy], turn: 0.7 }),
  { y: 500, draw(t, out, time) {
    // The smoke of the offering, whenever there is an altar.
    const there = Math.max(Math.min(risen(t, solomon, 0.9), 1 - smooth((t - fire + 0.7) / 0.2)), Math.min(risen(t, home, 0.3), 1 - smooth((t - seventy + 0.7) / 0.2)));
    if (there > 0.02) smoke(out, { x: MIDDLE + 80, y: 484, high: 120, wide: 6, much: there, time, c: [250, 244, 230], k: 3, many: 7 });
  } },
);

/** The city of David, the lower end of the ridge. It is the oldest part, and for long the only one. */
const SOUTH = [[226, 742], [320, 722], [430, 702], [548, 678], [640, 652], [700, 618]];
const davids = all(
  wall({ line: [[226, 742], [232, 704], [330, 664], [450, 628], [580, 596], [706, 562], [700, 618]], high: 17, lives: [[salem, fire]], gone: herod, seed: 11, tone: '#cfb27c', gate: [0, 6] }),
  raised({ art: 'house-david', x: 640, y: 596, w: 82, h: 50, lives: [[david, fire]], burns: [fire], turn: 0.4 }),
  raised({ art: 'tent', x: 560, y: 622, w: 44, h: 32, lives: [[david, solomon - 0.5]], turn: 0.8 }),
  quarter({ from: 300, to: 540, top: (x) => slope(x, 0.06), foot: (x) => slope(x, 0.44), rows: 4, wide: 20, tones: OLD, lives: [[salem, fire]], gone: nehemiah, seed: 12, full: 0.74 }),
  quarter({ from: 262, to: 676, top: (x) => slope(x, 0.12), foot: (x) => slope(x, 0.52), rows: 5, wide: 20, tones: OLD, lives: [[david, fire]], gone: nehemiah, seed: 13, full: 0.5 }),
  raised({ art: 'palace', x: 808, y: 572, w: 150, h: 62, lives: [[solomon, fire]], burns: [fire], turn: 0.7 }),
  quarter({ from: 690, to: 880, top: (x) => slope(x, 0.16), foot: (x) => slope(x, 0.36), rows: 2, wide: 20, tones: STONE, lives: [[hezekiah, fire]], gone: nehemiah, seed: 14, full: 0.8 }),
  // Those who came home were few, and the houses were not built yet (Nehemiah 7:4).
  quarter({ from: 560, to: 880, top: (x) => slope(x, 0.08), foot: (x) => slope(x, 0.22), rows: 2, wide: 20, tones: STONE, lives: [[home, seventy]], gone: made, seed: 15, full: 0.42 }),
  quarter({ from: 330, to: 860, top: (x) => slope(x, 0.05), foot: (x) => slope(x, 0.2), rows: 3, wide: 20, tones: STONE, lives: [[nehemiah, seventy]], gone: made, seed: 16, full: 0.5 }),
  quarter({ from: 250, to: 850, top: (x) => slope(x, 0.06), foot: (x) => slope(x, 0.56), rows: 8, wide: 18, tones: WHITE, lives: [[herod, seventy]], gone: made, seed: 17, full: 0.95 }),
  wall({ line: SOUTH, high: 19, lives: [[salem, fire]], gone: herod, seed: 18, tone: '#d2b57f' }),
  wall({ line: [[700, 618], [790, 604], [896, 578]], high: 17, lives: [[solomon, fire]], gone: herod, seed: 19, tone: '#d9c08a' }),
  // Nehemiah built higher up: the slope was full of fallen stones.
  wall({ line: [[292, 690], [410, 660], [540, 628], [668, 598], [790, 574], [900, 552]], high: 17, lives: [[nehemiah, herod - 0.9]], gone: herod, seed: 20, tone: '#dcc595' }),
  wall({ line: [[196, 752], [320, 736], [450, 714], [580, 690], [700, 662], [806, 634]], high: 21, lives: [[herod, seventy]], gone: made, seed: 21, tone: '#ead9b2' }),
);

/* ── What grows, and who is there ── */

/** Olive trees on the slope the reader stands on. They were cut down in the siege (Josephus, War 6.1). */
const TREES = [[-330, 888, 170], [-120, 878, 120], [52, 884, 168], [214, 868, 92], [1236, 842, 104], [1404, 838, 176], [1580, 800, 120], [1760, 780, 168], [2020, 742, 140]];
const BUSHES = Array.from({ length: 46 }, (_, i) => { const x = -700 + i * 66 + chance(i, 60) * 40; return [x, between(VALLEY(x), NEAR(x), 0.12 + chance(i, 61) * 0.5), 9 + chance(i, 62) * 11, 1 + chance(i, 63)]; });
const growing = [
  ...BUSHES.map(([x, y, size, wide]) => ({ y, draw(t, out) {
    const cut = 1 - 0.75 * smooth((t - seventy + 0.5) / 0.4) * (1 - smooth((t - made + 0.5) / 0.4));
    for (const [dx, dy, r, c] of [[0, 0, 1, '#6f7d45'], [-0.5 * wide, 0.16, 0.72, '#7c8a4e'], [0.52 * wide, 0.2, 0.66, '#5f6d3c'], [-0.1, -0.34, 0.6, '#93a061']]) out.push({ glow: [x + dx * size, y + (dy - 0.5) * size, size * r * cut], c: rgb(c), a: 1, ground: true });
  } })),
  ...TREES.map(([x, y, size], i) => ({ y, draw(t, out) {
    const cut = smooth((t - seventy + 0.62 - chance(i, 64) * 0.12) / 0.2) * (1 - smooth((t - made + 0.45) / 0.4));
    if (cut < 0.99) out.push({ art: 'olivetree', x: x - size * 0.555, y: y - size * (1 - cut * 0.4), w: size * 1.11, h: size * (1 - cut * 0.4), flip: i % 2 === 1, a: 1 - cut });
    if (cut > 0.01) out.push({ art: 'stump', x: x - size * 0.12, y: y - size * 0.17, w: size * 0.24, h: size * 0.17, a: cut });
  } })),
];

/** Who stands on the Mount of Olives at each time, and sees it: where, and how high. */
const PEOPLE = {
  salem: [['melchizedek', 640, 850, 96], ['abram', 716, 858, 98]],
  david: [['king-david', 690, 856, 98], ['warrior', 760, 862, 96]],
  solomon: [['solomon', 800, 850, 100], ['builder', 874, 856, 94]],
  hezekiah: [['hezekiah', 690, 856, 100], ['isaiah', 764, 862, 97]],
  fire: [['mother', 700, 856, 95], ['child', 740, 860, 62], ['elder', 796, 862, 72]],
  ruins: [['alone', 742, 860, 74]],
  return: [['old', 800, 852, 88], ['young', 868, 856, 104], ['girl', 918, 858, 64]],
  nehemiah: [['nehemiah', 742, 860, 116]],
  // Peter, James, John and Andrew asked him about it (Mark 13:3).
  herod: [['james', 628, 854, 98], ['andrew', 684, 850, 97], ['jesus', 746, 858, 74], ['peter', 804, 862, 74], ['john', 860, 858, 74]],
  seventy: [['bears', 706, 856, 100], ['flees', 770, 862, 97], ['son', 812, 864, 62]],
  new: [['seer', 700, 858, 97], ['angel', 772, 856, 108]],
};
export const cast = {
  melchizedek: { is: 'melkisedek.hold+bread' }, abram: { is: 'abraham.back' }, 'king-david': { is: 'david.back:manband,red/sand' }, warrior: { is: 'warrior.backpoint' },
  solomon: { is: 'salomo.backpoint' }, builder: { is: 'man9.back' }, hezekiah: { is: 'hiskia.back' }, isaiah: { is: 'jesaja.backpoint' },
  mother: { is: 'woman2.back' }, child: { is: 'child.stand' }, elder: { is: 'old2.sitback' }, alone: { is: 'woman4.sitback' },
  old: { is: 'old.back' }, young: { is: 'man3.backraise' }, girl: { is: 'girl.childup' }, nehemiah: { is: 'nehemja.ride^donkey' },
  james: { is: 'jakob-sebedeus.back' }, andrew: { is: 'andreas.backpoint' }, jesus: { is: 'jesus.sitback' }, peter: { is: 'peter.sitback' }, john: { is: 'johannes-apostel.sitback' },
  bears: { is: 'man4.back' }, flees: { is: 'woman5.back' }, son: { is: 'child.stand' }, seer: { is: 'old3.back' }, angel: { is: 'angel.point' },
};

/** What is there at one time only: it comes and goes while the handle is on its way. */
const only = (n, t, wide = 0.2) => 1 - smooth((Math.abs(t - n) - wide) / 0.22);

const valley = [
  // The camps of those who lay round the city.
  ...[[fire, 250, 824, 190], [fire, 1290, 716, 190], [seventy, 190, 824, 190], [seventy, 430, 808, 170], [seventy, 1270, 724, 200], [seventy, 1500, 700, 180]].map(([n, x, y, w], i) => ({ y, draw(t, out) {
    const a = Math.max(only(n, t, 0.3), t < n && t > n - 0.6 ? smooth((t - n + 0.6) / 0.2) : 0);
    if (a > 0.01) out.push({ art: 'camp', x: x - w / 2, y: y - w * 0.213, w, h: w * 0.213, flip: i % 2 === 1, a });
  } })),
];
const foxes = [[876, 506, 52], [590, 652, 46]].map(([x, y, w], i) => ({ y, draw(t, out) { const a = only(ruins, t); if (a > 0.01) out.push({ art: 'fox', x: x - w / 2 + (t - ruins) * 60 * (i ? -1 : 1), y: y - w * 0.28, w, h: w * 0.28, flip: i === 1, a }); } }));

/** The city John saw comes down out of heaven, and the river runs from it. */
const heaven = { draw(t, out) {
  const come = smooth((t - made + 0.82) / 0.78);
  if (come <= 0.01) return;
  const w = 1010;
  const [x, y] = [800, 612 - 560 * (1 - come)];
  for (const [r, a] of [[760, 0.1], [560, 0.14], [400, 0.16]]) out.push({ glow: [x, y - 330, r], c: [255, 247, 214], a: a * come, lit: true });
  const runs = smooth((t - made + 0.24) / 0.24);
  out.push({ art: 'newcity', x: x - w / 2, y: y - w * 0.651, w, h: w * 0.651, a: Math.min(1, come * 1.6), lit: true });
  if (runs > 0.01) {
    out.push({ art: 'river', x: x - 128, y: y - 62, w: 232, h: 262 * runs, poured: runs, a: 1, lit: true });
    for (const [dx, dy, size] of [[-176, 4, 84], [150, 10, 88], [-250, 78, 100], [214, 84, 104]]) out.push({ art: 'lifetree', x: x + dx - size * 0.4, y: y + dy - size * runs, w: size * 0.793, h: size, built: runs, a: 1, lit: true });
  }
} };

/* ── All of it, at one time ── */

/**
 * Where one looks at the time `t`: a point of the picture is at `x * scale + v.x` on the screen. The picture goes down to
 * `floor`, and has `wide` of the width, with its middle at `middle`, when the words stand beside it.
 */
export function look(t, { W, H, floor = H, wide = W, middle = W / 2 }) {
  const i = clamp(Math.floor(t), 0, LAST - 1);
  const [a, b] = [TIMES[i], TIMES[i + 1]];
  const u = smooth(t - i);
  const tall = smooth((1.5 - wide / floor) / 0.55);
  const across = (it) => between(it.see, it.near, tall);
  const top = between(a.top ?? 200, b.top ?? 200, u);
  const scale = Math.min(Math.max(wide / between(across(a), across(b), u), floor / 1060), floor / (HIGH - top));
  return { scale, x: middle - between(a.middle, b.middle, u) * scale, y: floor - (HIGH + 6) * scale };
}

/** The light at a time, on its way from the one to the next. */
export function skyAt(t) {
  const i = clamp(Math.floor(t), 0, LAST - 1);
  const u = smooth((t - i - 0.12) / 0.76);
  const sky = skyBetween(TIMES[i].sky, TIMES[i + 1].sky, u);
  // One looks west here, so the sun is seen in the evening only.
  const evening = (n, part) => (TIMES[n].sky === 'gold' ? part : 0);
  return { ...sky, sun: sky.sun && { ...sky.sun, seen: sky.sun.seen * Math.max(evening(i, 1 - u), evening(i + 1, u)) } };
}

/** Where the smoke rises from: [x, y, how wide, which]. */
const SMOKES = [[300, 470, 46, 1], [430, 640, 40, 2], [520, 420, 52, 3], [690, 560, 48, 4], [760, 420, 44, 5], [1020, 420, 64, 6]];

const NIGHT = [18, 22, 48];
const EMBER = [214, 96, 44];
const GLORY = [255, 240, 196];

/**
 * Everything on the hill at the time `t`, from the back to the front, in the picture's own points:
 * `{ q, c, a }` is a flat, `{ glow: [x, y, r], c, a }` a round light, a puff of smoke or a bush, and
 * `{ art, x, y, w, h, built, tints, a }` a drawing, of which the lowest `built` is there. `time` is in seconds, for
 * what is never quite still: fire and smoke. `near` is the colour of the ground
 * one stands on, `hills` those that words can stand on, with how far up they go, and `glare` how much light lies over it.
 */
export function hill(t, time = 0) {
  const sky = skyAt(t);
  const ops = [];
  const hot = heat(t);
  // The ground is darker when it burns than under a grey morning, so that what stands there can be seen.
  const night = Math.min(0.14 + hot * 0.5, Math.max(0, (1 - sky.light) * 0.86));
  const dry = Math.max(Math.min(smooth((t - fire - 0.2) / 0.6), 1 - smooth((t - ruins - 0.2) / 0.7)), Math.min(smooth((t - seventy + 0.5) / 0.5), 1 - smooth((t - made + 0.5) / 0.4)));
  const glory = smooth((t - made + 0.75) / 0.7);
  const shade = (c, far) => mix(mix(mix(mix(c, [150, 140, 122], dry * 0.35), sky.sky[2], far + 0.05), NIGHT, night), GLORY, glory * 0.34);
  const soil = ({ fill, thin = 0 }) => mix(shade(rgb(fill), thin), EMBER, hot * 0.16 * (thin ? 0.4 : 1));
  const ground = (parts) => { for (const part of parts) ops.push({ q: part.q, c: soil(part), a: 1 }); };
  const stand = (parts, far = 0) => {
    const own = [];
    for (const part of parts) part.draw(t, own, time);
    const tints = [[sky.sky[2], far + 0.04], [NIGHT, night * 0.92], [EMBER, hot * 0.14], [GLORY, glory * 0.3]].filter(([, part]) => part > 0.01);
    for (const op of own) {
      if (!(op.a > 0.01) && op.a !== undefined) continue;
      if (!op.lit) {
        if (op.art) op.tints = [...(op.tints ?? []), ...tints];
        else if (op.q || op.ground) op.c = mix(shade(op.c, far), EMBER, hot * 0.14);
      }
      ops.push({ a: 1, ...op });
    }
  };
  ground(GROUND);
  stand(westward, 0.08);
  ground(RIDGE_SIDE);
  stand(holy);
  stand(davids);
  stand(foxes);
  if (hot > 0.01) {
    // Smoke over the whole city, while it burns.
    const over = [];
    for (const [x, y, wide, k] of SMOKES) plume(over, { x, y, wide, much: hot, time, c: [40, 30, 36], k });
    ops.push(...over.filter(({ a }) => a > 0.01));
  }
  stand([heaven]);
  ground(VALLEY_GROUND);
  stand(valley);
  ground(FOOT);
  stand(growing.slice(0, BUSHES.length));
  ground(SLOPE);
  stand(growing.slice(BUSHES.length));
  stand(Object.entries(PEOPLE).flatMap(([id, folk]) => folk.map(([art, x, y, h]) => ({ draw(now, out) { const a = only(at[id], now, 0.16); if (a > 0.01) out.push({ art, x, y: y - h, h, a, person: true }); } }))));
  return { ops, sky, near: soil(SLOPE[0]), hills: [{ top: 345, c: soil(GROUND[1]) }, { top: 372, c: soil(GROUND[2]) }], glare: glory * 0.4 };
}
