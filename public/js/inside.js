// The places the reader walks into (docs/claude/go-inside.md). The page is a list of rooms that can be read
// as it is. Here it becomes the rooms themselves: scrolling down is walking forward, as on the walk through
// time, and walk.js does the walking. What is seen from where the reader stands is drawn here.

import { start } from './walk.js';
import { along, groundAt, lights, mix, rgb, seen, smooth, view } from './inside-world.js';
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
      const largest = {};
      path.forEach((stop, i) => {
        for (const op of seen(place, view({ ...stop, ...size }), boxes, { sky: skyBetween(skies[i], skies[i], 0) })) if (op.art) largest[op.art] = Math.max(largest[op.art] ?? 0, op.h / op.part);
      });
      for (const [name, h] of Object.entries(largest)) sized[name] = drawn(name, h * 1.1);
    },
    draw(ink, camera, time) {
      const { at, look, level, zoom, t } = along(path, camera);
      const i = Math.min(Math.floor(camera), path.length - 1);
      const next = Math.min(i + 1, path.length - 1);
      const sky = skyBetween(skies[i], skies[next], smooth((t - 0.1) / 0.8));
      const v = view({ at, look, level, zoom, ...size });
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

  /** A drawing in the light of the room. It is coloured again only when the light has changed. */
  function drawing(ink, { art, x, y, w, h, part, flip, tints }) {
    // One that is seen only between two stops, or is nearer there, is drawn again.
    if (!sized[art] || (h / part > sized[art].h * 1.35 && !sized[art].full)) sized[art] = drawn(art, (h * 1.4) / part);
    const it = sized[art];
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
    for (const op of lights({ W, level, middle }, sky, time)) {
      ink.globalAlpha = op.a;
      ink.fillStyle = css(op.c);
      ink.beginPath();
      ink.arc(...op.glow, 0, 7);
      ink.fill();
    }
    ink.globalAlpha = 1;
    const dusk = Math.min(0.72, Math.max(0, (1 - sky.light) * 0.95));
    const below = ink.createLinearGradient(0, level, 0, H);
    ground.forEach((c, i) => below.addColorStop(i, css(mix(c, [14, 20, 48], dusk))));
    ink.fillStyle = below;
    ink.fillRect(0, level, W, H - level);
  }
  return world;
}
