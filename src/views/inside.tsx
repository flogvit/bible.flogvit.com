// The places the reader walks into (docs/claude/go-inside.md): the rooms as a list that can be read as it
// is, with a still picture of each. public/js/inside.js makes rooms of it, and walks in them as walk.js does.

import { raw } from 'hono/html';
// @ts-expect-error — shared client module without types
import { PACE } from '../../public/js/walk-world.js';
import { langDir } from '../lib/bible.ts';
import { getBookInfoById } from '../lib/books-data.ts';
import { lhref, tCtx, tEnum } from '../lib/i18n.ts';
import { INSIDE_PATH } from '../lib/inside-path.ts';
import { INSIDE_SOURCES, type InsideDoor, type InsidePlace, type InsideStopWords } from '../lib/inside.ts';
import { JERUSALEM } from '../lib/jerusalem.ts';
import { JERUSALEM_PATH } from '../lib/jerusalem-path.ts';
import { assetUrl } from '../lib/static-cache.ts';
import { verseRefLabel } from '../lib/verse-ref-label.ts';
import { standsAlone } from '../lib/walk.ts';
import { Icon } from './icons.tsx';
import { verseUrl } from './verse-display.tsx';
import { long, READY, Reference, Ways } from './walk.tsx';

/** What the module of a place says of how it is drawn on the page: the colour of the ground under the words, and the plan. */
export interface Drawn {
  place: { ground: [string, string]; plan: { box: [number, number, number, number]; rooms: [number, number, number, number][] } };
  stops: { id: string; near?: string }[];
}
export const drawnPlace = async (id: string): Promise<Drawn> => import(`../../public/js/inside/${id}.js`);

/** Each room has a colour of its own, in the list of rooms and in the line that says how far the reader has come. */
const ROOM_COLOURS = ['#a8713f', '#d8c394', '#dba540', '#6b3f86', '#2f5f9e', '#8a9c5c'];

/** One point on the screen, in cubits: a plan is at the most so wide, or so high. */
const planLine = ({ box: [x0, x1, z0, z1] }: Drawn['place']['plan']) => Math.max((x1 - x0) / 72, (z1 - z0) / 76);

/** The place from above, with the way in from below. `data-me` is where the reader is. */
function Plan({ plan }: { plan: Drawn['place']['plan'] }) {
  const [x0, x1, z0, z1] = plan.box;
  const [wide, high] = [x1 - x0, z1 - z0];
  const line = planLine(plan);
  return (
    <svg class="inside-plan" viewBox={`${x0 - line * 3} ${-z1 - line * 3} ${wide + line * 6} ${high + line * 9}`} width={Math.round(wide / line + 6)} height={Math.round(high / line + 9)} style={`--line:${line}`} aria-hidden="true">
      {plan.rooms.map(([a, b, c, d]) => <path d={`M${a} ${-c}V${-d}H${b}V${-c}z`} />)}
      <circle data-me r={line * 2.6} cx="0" cy={-z0 + line * 4} />
    </svg>
  );
}

function StopView({ place, stop, near, first }: { place: InsidePlace; stop: InsideStopWords; near: string; first: boolean }) {
  return (
    <li id={stop.id} class={`walk-stop${first ? ' is-here' : ''}`} style={`--near:${near}`}>
      <img class="walk-art" src={assetUrl(`/img/inside/${place.id}-${stop.id}.svg`)} width="800" height="600" alt="" loading="lazy" />
      <div class="walk-words" data-long={long(stop.text)}>
        <p class="walk-when">
          {stop.roomName}
          {stop.measure && <> · {stop.measure} <span class="inside-metres">({stop.metres})</span></>}
        </p>
        <h2 class="walk-title" data-long={stop.title.length > 26 ? '1' : undefined}>{stop.title}</h2>
        <p class="walk-verse" lang={stop.lang} dir={stop.lang && langDir(stop.lang)}>{standsAlone(stop.text, stop.lang)}</p>
        <Reference verse={stop.verse} />
        {/* CSS shows one of the two. */}
        {stop.says && <p class="inside-says">{stop.says}</p>}
      </div>
      {stop.says && <p class="walk-elsewhere">{stop.says}</p>}
    </li>
  );
}

export function Inside({ place, stops, drawn }: { place: InsidePlace; stops: InsideStopWords[]; drawn: Drawn }) {
  const t = tCtx();
  const rooms = [...new Set(stops.map(({ room }) => room))];
  const colour = (room: string) => `--a:${ROOM_COLOURS[rooms.indexOf(room) % ROOM_COLOURS.length]}`;
  const near = (id: string) => drawn.stops.find((stop) => stop.id === id)?.near ?? drawn.place.ground[1];
  const { plan } = drawn.place;
  const name = tEnum(t, 'inside.', place.id);
  return (
    <div class="walk is-inside" data-inside={assetUrl(`/js/inside/${place.id}.js`)} data-drawings={assetUrl(`/img/inside/${place.id}.svg`)} style={`--walk-length:${(stops.length - 1) * PACE}px;--plan:${Math.round((plan.box[1] - plan.box[0]) / planLine(plan)) + 22}px`}>
      {raw(READY)}
      <div class="walk-stage">
        <canvas class="walk-sky" aria-hidden="true"></canvas>
        <div class="walk-year"><Plan plan={plan} /></div>
        <canvas class="walk-land" aria-hidden="true"></canvas>
        <header class="walk-start">
          <a class="walk-up" href={lhref(INSIDE_PATH)}>
            <Icon name="up" size={17} />
            {t('inside.title')}
          </a>
          <h1 data-long={name.length > 20 ? '1' : undefined}>{name}</h1>
          <p>{tEnum(t, 'inside.', `${place.id}.from`)}</p>
          <p class="walk-how">
            {t('walk.how')}
            <Icon name="down" size={22} />
          </p>
        </header>
        <details class="walk-periods">
          <summary>
            <span class="walk-other">{t('inside.rooms')}</span>
            <span class="walk-now" data-walk-now>{stops[0]?.title}</span>
            <Icon name="down" size={16} />
          </summary>
          <ol>
            {stops.map((stop) => (
              <li>
                <a href={`#${stop.id}`} data-period={stop.id}>
                  <span class="walk-mark" style={colour(stop.room)} aria-hidden="true"></span>
                  <span data-name>{stop.title}</span>
                  <span class="walk-years">{stop.roomName}</span>
                </a>
              </li>
            ))}
          </ol>
        </details>
        <ol class="walk-stops">
          {stops.map((stop, i) => <StopView place={place} stop={stop} near={near(stop.id)} first={i === 0} />)}
        </ol>
        <canvas class="walk-air" aria-hidden="true"></canvas>
        <div class="walk-ground">
          <Ways />
          <p class="sr-only" role="status" data-walk-says></p>
        </div>
        <div class="walk-far" aria-hidden="true">
          {stops.map((stop) => <span style={colour(stop.room)} data-period={stop.id}></span>)}
        </div>
      </div>
    </div>
  );
}

/** Where the measures are from, when they are not the text's own. */
const OWN = { temple: 'inside.own.temple', capernaum: 'inside.own.capernaum' } as const;

/** After the last room: the chapter it is from, and where the measures are from. */
export function InsideEnd({ place, next }: { place: InsidePlace; next?: InsidePlace }) {
  const t = tCtx();
  const { book, chapter } = place.chapter;
  const city = JERUSALEM.find(({ inside }) => inside === `${INSIDE_PATH}/${place.slug}`);
  return (
    <>
      <nav class="walk-end" aria-label={t('inside.title')}>
        <a class="is-first" href={lhref(verseUrl(getBookInfoById(book)!.short_name, chapter))}>{t('inside.read', { chapter: verseRefLabel(book, chapter) })}</a>
        {next && <a href={lhref(`${INSIDE_PATH}/${next.slug}`)}>{tEnum(t, 'inside.', next.id)}</a>}
        {city && <a href={lhref(`${JERUSALEM_PATH}#${city.id}`)}>{t('jeru.title')}</a>}
        <a href={`#${place.stops[0]!.id}`}>{t('inside.again')}</a>
        <a href={lhref(INSIDE_PATH)}>{t('inside.title')}</a>
      </nav>
      <section class="walk-known">
        <h2>{t('inside.measures')}</h2>
        <p>{t(OWN[place.id as keyof typeof OWN] ?? 'inside.own')}</p>
        {place.stops.some(({ sizes }) => sizes.length) && <p>{t('inside.cubit')}</p>}
        <p>{t('inside.ours')}</p>
        <h3>{t('inside.sources')}</h3>
        <ul>
          {place.sources.map((key) => (
            <li><a href={INSIDE_SOURCES[key]} target="_blank" rel="noopener noreferrer">{tEnum(t, 'inside.source.', key)}</a></li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** The way in from a chapter or a story, to the room it tells of. */
export function InsideChip({ door: { place, stop } }: { door: InsideDoor }) {
  const t = tCtx();
  return (
    <a class="fl-chip" href={lhref(`${INSIDE_PATH}/${place.slug}${stop ? `#${stop.id}` : ''}`)} data-door>
      <Icon name="door" size={19} />
      {t('inside.of', { place: tEnum(t, 'inside.', place.id) })}
    </a>
  );
}

/** The places, each with the picture of one of its rooms. */
export function InsideCards({ cards }: { cards: { place: InsidePlace; name: string; from: string; text: string; lang?: string }[] }) {
  return (
    <ul class="inside-cards">
      {cards.map(({ place, name, from, text, lang }) => (
        <li>
          <a class="inside-card" href={lhref(`${INSIDE_PATH}/${place.slug}`)}>
            <img src={assetUrl(`/img/inside/${place.id}-${place.picture}.svg`)} width="800" height="600" alt="" />
            <b>{name}</b>
            <span>{from}</span>
          </a>
          <p lang={lang} dir={lang && langDir(lang)}>{standsAlone(text, lang)} <span class="inside-from">{verseRefLabel(place.verse.book, place.verse.chapter, place.verse.from, place.verse.to)}</span></p>
        </li>
      ))}
    </ul>
  );
}
