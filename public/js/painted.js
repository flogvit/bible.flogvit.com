// Drawings on a canvas, for the pages that put a picture together while the reader moves in it: the places one walks into
// (inside.js) and Jerusalem through the ages (jerusalem.js). Each drawing is made as large as it is seen, and coloured
// again only when the light has changed.

import { lights } from './inside-world.js';
import { css } from './walk-world.js';

/** The drawings in a file: a `<symbol>` for each, with the box it fills. `boxes` is [x, y, width, height] by name. */
export async function painted(file) {
  const boxes = {};
  const pictures = {};
  await Promise.all([...file.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([^]*?)<\/symbol>/g)].map(async ([, name, box, inside]) => {
    boxes[name] = box.split(' ').map(Number);
    const picture = new Image();
    picture.src = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${boxes[name][2]}" height="${boxes[name][3]}" preserveAspectRatio="none">${inside}</svg>`], { type: 'image/svg+xml' }));
    await picture.decode().catch(() => undefined);
    pictures[name] = picture;
  }));
  const sized = {};

  /** A drawing `h` high on the screen, and never so large that it costs more than it gives. */
  function drawn(name, h) {
    const [, , wide, high] = boxes[name];
    const most = 1400 / Math.max(wide, high);
    const scale = Math.min((h * Math.min(devicePixelRatio || 1, 2)) / high, most);
    const plain = document.createElement('canvas');
    plain.width = Math.max(1, Math.round(wide * scale));
    plain.height = Math.max(1, Math.round(high * scale));
    if (pictures[name].naturalWidth) plain.getContext('2d').drawImage(pictures[name], 0, 0, plain.width, plain.height);
    return { plain, h, full: scale === most, tinted: null, key: '' };
  }

  return {
    boxes,
    /** Made ready as large as it will be at the most. */
    ready(name, h) { sized[name] = drawn(name, h); },
    /** A drawing, or the `part` of it that begins `top` from above, in the light it stands in. `w` and `h` are those of what is shown. */
    draw(ink, { art, x, y, w, h, part = 1, top = 0, flip, tints = [] }) {
      // One that is seen only on the way from one place to another, or is nearer there, is made again.
      if (!sized[art] || (h / part > sized[art].h * 1.35 && !sized[art].full)) sized[art] = drawn(art, (h * 1.4) / part);
      const it = sized[art];
      let from = it.plain;
      const key = tints.map(([c, much]) => `${c.map(Math.round)} ${Math.round(much * 14)}`).join();
      if (key) {
        if (it.key !== key) {
          it.key = key;
          it.tinted ??= document.createElement('canvas');
          Object.assign(it.tinted, { width: from.width, height: from.height });
          const tint = it.tinted.getContext('2d');
          tint.drawImage(from, 0, 0);
          tint.globalCompositeOperation = 'source-atop';
          for (const [c, much] of tints) {
            tint.fillStyle = css(c, Math.round(much * 14) / 14);
            tint.fillRect(0, 0, from.width, from.height);
          }
        }
        from = it.tinted;
      }
      const [down, high] = [from.height * top, from.height * part];
      if (!flip) return ink.drawImage(from, 0, down, from.width, high, x, y, w, h);
      ink.save();
      ink.translate(x * 2 + w, 0);
      ink.scale(-1, 1);
      ink.drawImage(from, 0, down, from.width, high, x, y, w, h);
      ink.restore();
    },
  };
}

/** A round light. */
export function glow(ink, { glow: [x, y, r], c, a }) {
  ink.globalAlpha = a;
  ink.fillStyle = css(c);
  ink.beginPath();
  ink.arc(x, y, r, 0, 7);
  ink.fill();
}

/** The sky down to `level`, with its stars or its sun. */
export function heavens(ink, { W, level, middle }, sky, time = 0) {
  const above = ink.createLinearGradient(0, 0, 0, level);
  sky.sky.forEach((c, i) => above.addColorStop(i / 2, css(c)));
  ink.globalAlpha = 1;
  ink.fillStyle = above;
  ink.fillRect(0, 0, W, level + 1);
  for (const op of lights({ W, level, middle }, sky, time)) glow(ink, op);
  ink.globalAlpha = 1;
}
