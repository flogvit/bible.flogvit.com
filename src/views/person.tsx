// The pictures of the people (#409). A picture is put together from the parts in
// public/img/people.svg by a line in src/lib/person-pictures.json, and the
// colours come from people.css and from the book (`book-N`, covers.css).
// Always decoration: the name stands beside it.

import type { Child } from 'hono/jsx';
import { pictureVerse, recipe, type Recipe } from '../lib/person-pictures.ts';
import { assetUrl } from '../lib/static-cache.ts';
import { getBookInfoById } from '../lib/books-data.ts';
import { verseRefLabel } from '../lib/verse-ref-label.ts';
import { verseUrl } from './verse-display.tsx';
import { lhref, tCtx } from '../lib/i18n.ts';
import { faceName, people, type PersonRow } from '../lib/study-lists.ts';

export const PEOPLE_CSS = 'people.css';

/** In a recipe: this is a group, so two more stand behind. */
const OTHERS = 'behind-others';

export const Parts = ({ ids }: { ids: string[] }) => <>{ids.map((part) => <use href={`${assetUrl('/img/people.svg')}#${part}`} width="120" height="120" />)}</>;

const ROBES = ['wool', 'brown', 'blue', 'rust', 'green', 'sand', 'grey'];

/** The one who stands behind in a group: the same clothes and head as the one in front, in other colours. */
function beside(look: string, n: number): string {
  return look
    .replace(/skin-(\d)/, (_, k) => `skin-${((Number(k) + n - 1) % 4) + 1}`)
    .replace(/hair-(\d)/, (_, k) => `hair-${((Number(k) + n) % 5) + 1}`)
    .replace(/cloth-(\w+)/, (_, c) => `cloth-${ROBES[(ROBES.indexOf(c) + n * 2 + ROBES.length) % ROBES.length]}`);
}

/** Two more, dressed as the one in front (#418). */
function Others({ r }: { r: Recipe }) {
  const body = r.back.filter((p) => p.startsWith('body-'));
  return (
    <>
      {[-19, 57].map((x, i) => (
        <svg class={`person ${beside(r.look, i + 1)}`} x={x} y="19" width="82" height="102" viewBox="0 0 120 120" preserveAspectRatio="xMidYMax slice">
          <Parts ids={[...body, 'head', ...r.head]} />
        </svg>
      ))}
    </>
  );
}

/** Everything but the scene; the head is a group of its own, so that it can nod. */
function Figure({ r }: { r: Recipe }) {
  const body = r.back.filter((p) => !p.startsWith('scene-') && p !== OTHERS);
  return (
    <>
      {r.back.includes(OTHERS) && <Others r={r} />}
      <Parts ids={body} />
      {body.some((p) => p.startsWith('body-')) && (
        <g class="person-head">
          <Parts ids={['head', ...r.head]} />
        </g>
      )}
      <Parts ids={r.front} />
    </>
  );
}

/** One person. `bare` leaves out the scene: for a band, which draws it large behind. */
export function PersonArt({ id, bare = false, cls }: { id: string; bare?: boolean; cls?: string }) {
  const r = recipe(id);
  if (!r) return null;
  return (
    <svg class={['art', 'person', r.look, cls].filter(Boolean).join(' ')} viewBox="0 0 120 120" aria-hidden="true">
      {!bare && <Parts ids={r.back.filter((p) => p.startsWith('scene-'))} />}
      <Figure r={r} />
    </svg>
  );
}

/** The scene alone, to lie behind the person in a band. */
export function PersonScene({ id }: { id: string }) {
  const scene = recipe(id)?.back.find((p) => p.startsWith('scene-'));
  return scene ? (
    <svg class="person-scene" viewBox="0 0 120 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <Parts ids={[scene]} />
    </svg>
  ) : null;
}

/** A person in a frame: `person-round` in a row of faces, `person-square` in a list, `person-tile` in a grid. */
export function PersonPicture({ id, book, cls = 'person-square' }: { id: string; book: number; cls?: string }) {
  return (
    <span class={`person-frame book-${book} ${cls}`} aria-hidden="true">
      <PersonArt id={id} />
    </span>
  );
}

/** Where one, two or three people stand in a picture of 160 × 120, and how large. The last is in front. */
const PLACES: [x: number, size: number][][] = [[[26, 108]], [[-6, 98], [66, 98]], [[-18, 88], [90, 88], [30, 104]]];

/** Up to three people together, for a story, a theme or a day; the first is in the middle and gives the scene. */
export function GroupPicture({ ids, book, cls = 'person-group' }: { ids: string[]; book: number; cls?: string }) {
  const [main, ...others] = ids.slice(0, 3).map(recipe).filter((r) => r !== null);
  if (!main) return null;
  const order = others.length === 2 ? [...others, main] : [main, ...others];
  return (
    <span class={`person-frame book-${book} ${cls}`} aria-hidden="true">
      <svg class="art" viewBox="0 0 160 120" preserveAspectRatio="xMidYMax slice">
        <svg viewBox="0 0 120 120" width="160" height="120" preserveAspectRatio="xMidYMax slice">
          <Parts ids={main.back.filter((p) => p.startsWith('scene-'))} />
        </svg>
        {order.map((r, i) => {
          const [x, size] = PLACES[order.length - 1]![i]!;
          return (
            <svg class={`person ${r.look}`} x={x} y={121 - size} width={size} height={size} viewBox="0 0 120 120">
              <Figure r={r} />
            </svg>
          );
        })}
      </svg>
    </span>
  );
}

/** «Den Hellige Ånd» takes two lines under a face, not three: the article stays with the next word. */
const underFace = (name: string) => faceName(name).replace(/^(\S{1,3}) (?=\S+ )/, '$1\u00a0');

/** A person as a face with the name below, in a family or a row of people. `says` is what the picture cannot: «Father». `note` stands below the name, for everybody. */
export function Face({ person, says, note, big }: { person: PersonRow; says?: string; note?: string; big?: boolean }) {
  const inside: Child = (
    <>
      <PersonPicture id={person.id} book={person.book} cls="person-round" />
      <span>
        {says && <span class="sr-only">{says}: </span>}
        {underFace(person.name)}
        {note && <small>{note}</small>}
      </span>
    </>
  );
  return big ? <span class={`face face-big book-${person.book}`}>{inside}</span> : <a class="face" href={lhref(`/personer/${person.id}`)}>{inside}</a>;
}

/** The small face before a name in a line of text. */
export async function PersonFace({ id }: { id: string }) {
  const [person] = (await people())([id]);
  return person ? <PersonPicture id={id} book={person.book} cls="person-small" /> : null;
}

/** «On the drawing: 1 Sam 16:23», with the way to the verse. */
export function DrawnFrom({ id }: { id: string }) {
  const from = pictureVerse(id);
  if (!from) return null;
  return <a href={lhref(verseUrl(getBookInfoById(from[0])!.short_name, from[1], from[2]))}>{tCtx()('pe.onDrawing')} {verseRefLabel(...from)}</a>;
}

/** Who is in a chapter: a row of faces, and a card for each that reading.js opens. `story`: what stands beside them, and alone where there is nobody. */
export function WhoIsHere({ people: cast, story }: { people: PersonRow[]; story?: Child }) {
  const t = tCtx();
  if (cast.length === 0) return story ? <div class="who has-story">{story}</div> : null;
  return (
    <section class={story ? 'who has-story' : 'who'} aria-labelledby="who" data-who>
      {story}
      <h2 id="who">{t('rd.whoIsHere')}</h2>
      <div class="who-row">{cast.map((p) => <Face person={p} />)}</div>
      {cast.map((p) => (
        <div class={`who-card book-${p.book}`} role="group" aria-label={p.name} hidden>
          <PersonArt id={p.id} />
          <p class="who-name">{p.name}</p>
          <p>{p.title}</p>
          <p class="who-from"><DrawnFrom id={p.id} /></p>
          <a class="who-more" href={lhref(`/personer/${p.id}`)}>{t('pe.readMoreAbout', { name: faceName(p.name) })}</a>
        </div>
      ))}
    </section>
  );
}
