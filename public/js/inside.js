// The places the reader walks into (docs/claude/go-inside.md). The page is a list of rooms that can be read
// as it is. Here it becomes the rooms themselves: scrolling down is walking forward, as on the walk through
// time, and walk.js does the walking. What is seen from where the reader stands is drawn here.

import { start } from './walk.js';
import { along, groundAt, mix, rgb, seen, smooth, view } from './inside-world.js';
import { css, skyBetween } from './walk-world.js';

const walk = document.querySelector('[data-inside]');
if (walk) open(walk);

async function open(walk) {
  const [{ place, stops }, file] = await Promise.all([import(walk.dataset.inside), fetch(walk.dataset.drawings).then((res) => res.text())]);
  start(walk, { world: await rooms(walk, place, stops, file) });
}

/** The drawings as pictures, each as large as it is seen from any of the stops. */
async function rooms(walk, place, stops, file) {
  const boxes = {};
  const pictures = {};
  await Promise.all([...file.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([^]*?)<\/symbol>/g)].map(async ([, name, box, inside]) => {
    boxes[name] = box.split(' ').map(Number);
    const picture = new Image();
    picture.src = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${boxes[name][2]}" height="${boxes[name][3]}" preserveAspectRatio="none">${inside}</svg>`], { type: 'image/svg+xml' }));
    await picture.decode().catch(() => undefined);
    pictures[name] = picture;
  }));

  const shown = new Set(stops.map(({ id }) => id).filter((id) => walk.querySelector(`#${CSS.escape(id)}`)));
  const path = stops.filter(({ id }) => shown.has(id));
  const near = path.map((stop) => rgb(stop.near ?? place.ground[1]));
  const skies = path.map((_, i) => path.slice(0, i + 1).findLast(({ sky }) => sky).sky);
  const plan = walk.querySelector('.walk-year');
  const me = plan.querySelector('[data-me]');
  const [px0, px1, pz0, pz1] = place.plan.box;
  const sized = {};
  let size = null;

  const world = {
    under: near[0],
    fit(it) {
      size = { W: it.W, H: it.H, floor: it.foot, wide: it.wide, middle: it.middle };
      // As large as it is from a stop, and a little more for the steps between them.
      const sharp = Math.min(devicePixelRatio || 1, 2);
      const largest = {};
      for (const stop of path) for (const op of seen(place, view({ ...stop, ...size }), boxes)) if (op.art) largest[op.art] = Math.max(largest[op.art] ?? 0, op.h / op.part);
      for (const [name, h] of Object.entries(largest)) {
        const [, , wide, high] = boxes[name];
        const scale = Math.min((h * sharp * 1.1) / high, 1400 / Math.max(wide, high));
        sized[name] = { plain: paint(name, wide * scale, high * scale), tinted: null, key: '' };
      }
    },
    draw(ink, camera, time) {
      const { at, look, level, t } = along(path, camera);
      const i = Math.min(Math.floor(camera), path.length - 1);
      const next = Math.min(i + 1, path.length - 1);
      const sky = skyBetween(skies[i], skies[next], smooth((t - 0.1) / 0.8));
      const v = view({ at, look, level, ...size });
      world.under = mix(near[i], near[next], smooth(t));
      outside(ink, v, sky, groundAt({ place, stops: path }, i, next, smooth(t)), time);
      for (const op of seen(place, v, boxes, { sky, time })) {
        ink.globalAlpha = op.a;
        if (op.glow) {
          ink.fillStyle = css(op.c);
          ink.beginPath();
          ink.arc(...op.glow, 0, 7);
          ink.fill();
        } else if (op.art) drawing(ink, op);
        else {
          if (op.line) {
            const g = ink.createLinearGradient(...op.line);
            g.addColorStop(0, css(op.from));
            g.addColorStop(1, css(op.to));
            ink.fillStyle = g;
          } else ink.fillStyle = css(op.c);
          ink.beginPath();
          op.q.forEach(([x, y], n) => (n ? ink.lineTo(x, y) : ink.moveTo(x, y)));
          ink.closePath();
          ink.fill();
        }
      }
      ink.globalAlpha = 1;
      // The plan is for one who has set out.
      plan.style.opacity = smooth((camera - 0.3) / 0.5);
      // Where the reader is on the plan. One who is not inside yet stands below it.
      me.setAttribute('cx', Math.min(Math.max(at[0], px0), px1));
      me.setAttribute('cy', -Math.min(Math.max(at[2], pz0 - (pz1 - pz0) * 0.06), pz1));
    },
  };

  function paint(name, w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w));
    canvas.height = Math.max(1, Math.round(h));
    if (pictures[name].naturalWidth) canvas.getContext('2d').drawImage(pictures[name], 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  /** A drawing in the light of the room. It is coloured again only when the light has changed. */
  function drawing(ink, { art, x, y, w, h, part, flip, tints }) {
    const it = (sized[art] ??= { plain: paint(art, w * 1.5, (h * 1.5) / part), tinted: null, key: '' });
    let from = it.plain;
    const key = tints.map(([c, part]) => `${c.map(Math.round)} ${Math.round(part * 14)}`).join();
    if (key) {
      if (it.key !== key) {
        it.key = key;
        it.tinted ??= document.createElement('canvas');
        Object.assign(it.tinted, { width: from.width, height: from.height });
        const tint = it.tinted.getContext('2d');
        tint.drawImage(from, 0, 0);
        tint.globalCompositeOperation = 'source-atop';
        for (const [c, part] of tints) {
          tint.fillStyle = css(c, Math.round(part * 14) / 14);
          tint.fillRect(0, 0, from.width, from.height);
        }
      }
      from = it.tinted;
    }
    const high = from.height * part;
    if (!flip) return ink.drawImage(from, 0, 0, from.width, high, x, y, w, h);
    ink.save();
    ink.translate(x * 2 + w, 0);
    ink.scale(-1, 1);
    ink.drawImage(from, 0, 0, from.width, high, x, y, w, h);
    ink.restore();
  }

  /** The sky and the ground, as far as they go. */
  function outside(ink, { W, H, level, middle }, sky, ground, time) {
    const above = ink.createLinearGradient(0, 0, 0, level);
    sky.sky.forEach((c, i) => above.addColorStop(i / 2, css(c)));
    ink.fillStyle = above;
    ink.fillRect(0, 0, W, level + 1);
    if (sky.stars > 0.02) {
      ink.fillStyle = '#fffaf0';
      for (let i = 0; i < 90 * sky.stars; i++) {
        ink.globalAlpha = Math.min(1, sky.stars) * (0.4 + 0.3 * Math.sin(time * 1.3 + i * 2.1)) * (0.5 + ((i * 7) % 10) / 20);
        ink.beginPath();
        ink.arc((((i * 397 + middle * 0.3) % W) + W) % W, (i * 251) % (level * 0.92), 0.6 + ((i * 3) % 10) / 9, 0, 7);
        ink.fill();
      }
      ink.globalAlpha = 1;
    }
    const dusk = Math.min(0.72, Math.max(0, (1 - sky.light) * 0.95));
    const below = ink.createLinearGradient(0, level, 0, H);
    ground.forEach((c, i) => below.addColorStop(i, css(mix(c, [14, 20, 48], dusk))));
    ink.fillStyle = below;
    ink.fillRect(0, level, W, H - level);
  }
  return world;
}
