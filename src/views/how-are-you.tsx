// «How are you?» (#523): the row of six skies on the front page, and the page they
// lead to. The page has every answer in it from the start, drawings and all, and
// public/js/how-are-you.js shows one at a time: were an answer fetched when it is
// pressed, the server would know what the reader pressed. For the same reason a link
// within the page is `#<id>`, which a browser never sends.

import { raw } from 'hono/html';
import type { Child } from 'hono/jsx';
import { getBookInfoById } from '../lib/books-data.ts';
import { symbolsIn } from '../lib/chapter-pictures.ts';
import { HOW_ARE_YOU_PATH, withoutHeading, withoutLooseMarks, type Answer, type Helpline, type Row, type Texts } from '../lib/how-are-you.ts';
import { lhref, tCtx } from '../lib/i18n.ts';
import { assetUrl } from '../lib/static-cache.ts';
import { verseRefLabel } from '../lib/verse-ref-label.ts';
import { Cover, Drawn, titleLength, type BandProps, type DrawnBand } from './cover.tsx';
import { Icon } from './icons.tsx';
import { sceneBand, ScenePicture, storyBand, StoryPicture } from './story.tsx';
import { themeBand, ThemePicture } from './theme.tsx';
import { verseUrl } from './verse-display.tsx';
import { WatchMark } from './watch-story.tsx';

export const HOW_ARE_YOU_CSS = 'how-are-you.css';
/** The colour of the light: Revelation, a night with gold in it. */
const LIGHT = 66;
const HOUSE = 40;

const weather = (name: string) => `${assetUrl('/img/weather.svg')}#weather-${name}`;

function Sky({ sky, book }: { sky: string; book: number }) {
  return (
    <span class={`hy-pic book-${book}`} aria-hidden="true">
      <svg class="art" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice">
        <use href={weather(sky)} width="160" height="120" />
      </svg>
    </span>
  );
}

/** The house with its light on. */
export function LightPicture() {
  return (
    <span class={`hy-pic book-${LIGHT}`} aria-hidden="true">
      <svg class="art" viewBox="46 8 98 112" preserveAspectRatio="xMidYMax meet" overflow="visible">
        <use href={weather('light')} width="160" height="120" />
      </svg>
    </span>
  );
}

/** On the front page: the question and six answers to press. how-are-you-light.js puts today's words here while the light is on. */
export function AskRow({ texts }: { texts: Texts }) {
  const { words } = texts;
  const page = lhref(HOW_ARE_YOU_PATH);
  return (
    <section class="hy-ask" id="hy-ask" aria-labelledby="hy-q" data-strings={JSON.stringify({ today: words.today, now: words.now, weekOver: words.weekOver })}>
      <h2 id="hy-q">{words.title}</h2>
      <ul class="hy-skies">
        {Object.entries(texts.skies).map(([id, sky]) => (
          <li>
            <a href={`${page}#${id}`}>
              <Sky sky={id} book={sky.book} />
              <span>{sky.name}</span>
            </a>
          </li>
        ))}
      </ul>
      <template>
        <LightPicture />
      </template>
    </section>
  );
}

function HyBand({ title, back, open = true, ...band }: Pick<BandProps, 'art' | 'night' | 'children'> & { title: string; back?: { to: string; label: string }; open?: boolean }) {
  return (
    <header class={`band${open ? ' band-open' : ''}${band.night ? ' night' : ''}`} data-len={titleLength(title)}>
      <div class="band-in">
        {band.art}
        {back && (
          <a class="band-back" href={back.to}>
            <Icon name="up" size={17} />
            {back.label}
          </a>
        )}
        <h1>{title}</h1>
        {band.children}
      </div>
    </header>
  );
}

const wide = (cls: string, inside: Child) => (
  <svg class={`art band-art band-wide${cls}`} viewBox="0 0 160 120" preserveAspectRatio="xMinYMax" aria-hidden="true">
    {inside}
  </svg>
);
const weatherBand = (name: string) => wide(' scene', <use href={weather(name)} />);

/** One part of the page. All but the first are hidden until they are asked for. */
function View({ id, book, band, first, children }: { id: string; book: number; band: Child; first?: boolean; children: Child }) {
  return (
    <section class="hy-view" data-hy={id} data-book={book} hidden={!first}>
      {band}
      <div class="site-main site-main-wide">{children}</div>
    </section>
  );
}

const OnDrawing = ({ from: [book, chapter, start, end] }: { from: [number, number, number?, number?] }) => (
  <Drawn href={lhref(verseUrl(getBookInfoById(book)!.short_name, chapter, start, end))} verse={verseRefLabel(book, chapter, start, end)} />
);

function answerBand(answer: Answer): DrawnBand {
  const [kind, id] = answer.picture.split(':') as [string, string];
  if (kind === 'story') return storyBand(id, answer.verse[0]);
  if (kind === 'moment') return sceneBand('moments', id, answer.verse[0]);
  if (kind === 'theme') return themeBand(id, answer.verse[0]);
  if (kind === 'weather') {
    return id === 'light'
      ? { book: LIGHT, art: weatherBand(id), children: <OnDrawing from={[HOUSE, 7, 24, 25]} /> }
      : { book: 58, art: weatherBand(id) };
  }
  const from = answer.drawnFrom!;
  return {
    book: from[0],
    night: answer.night,
    art: wide(' scene', raw(symbolsIn('answers').get(`answer-${id}`)?.inside ?? '')),
    children: <OnDrawing from={from} />,
  };
}

function Call({ line, label }: { line: Helpline; label: string }) {
  return (
    <li class="hy-call">
      <span>
        <b>{line.name}</b>
        <small>
          {line.about}
          {line.chat && (
            <>
              {' '}
              <a href={line.chat[1]}>{line.chat[0]}</a>
            </>
          )}
        </small>
      </span>
      <a class="hy-tel" href={`tel:${line.tel}`} aria-label={label.replace('{name}', line.name).replace('{number}', line.number)}>
        {line.number}
      </a>
    </li>
  );
}

/** Somebody to talk to. It is on every part of the page: a row that opens on the lighter days, and a box on the heavy ones. */
function Talk({ texts: { talk }, as = 'row', unsafe }: { texts: Texts; as?: Answer['talk']; unsafe?: boolean }) {
  const urgent = [...(unsafe ? [talk.urgentUnsafe] : []), talk.urgent, talk.young];
  const inside = (
    <>
      <ul>
        {[...(unsafe ? [talk.unsafeLine] : []), ...talk.lines].map((line) => (
          <Call line={line} label={talk.call} />
        ))}
      </ul>
      <p class="hy-urgent">
        {urgent.map(([text, number, tel, after], i) => (
          <>
            {i > 0 && ' '}
            {text} <a href={`tel:${tel}`}>{number}</a>
            {after ? `, ${after}.` : '.'}
          </>
        ))}
      </p>
    </>
  );
  if (as === 'row') {
    return (
      <details class="hy-talk hy-talk-row">
        <summary>
          {talk.row}
          <Icon name="down" size={18} />
        </summary>
        {inside}
      </details>
    );
  }
  return (
    <section class={`hy-talk${as === 'first' ? ' is-first' : ''}`}>
      <h2>{as === 'first' ? talk.first : talk.box}</h2>
      {as === 'first' && <p>{talk.firstText}</p>}
      {unsafe && <p>{talk.unsafeText}</p>}
      {inside}
    </section>
  );
}

function Prayer({ answer, words }: { answer: Answer; words: Texts['words'] }) {
  return (
    <section class="hy-prayer">
      <h2>{words.prayer}</h2>
      <div class="hy-words">
        {answer.prayer.map((line) => (
          <p>{line}</p>
        ))}
      </div>
      {answer.breathe && (
        <div class="hy-breathe" data-hy-breathe>
          <button type="button" class="hy-button" aria-expanded="false">
            <Icon name="play" size={17} />
            <span>{words.breathe}</span>
          </button>
          <div class="hy-breath" hidden>
            <span class="hy-lamp" aria-hidden="true"></span>
            <p class="hy-in">
              <small>{words.in}</small>
              {words.inWords}
            </p>
            <p class="hy-out">
              <small>{words.out}</small>
              {words.outWords}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function MoreRow({ row, words }: { row: Row; words: Texts['words'] }) {
  return (
    <li>
      <a class={row.psalm ? 'is-psalm' : undefined} href={row.kind === 'song' ? row.path : lhref(row.path)}>
        {row.kind === 'theme' && <ThemePicture id={row.id} book={row.book} cls="hy-thumb" alone />}
        {row.kind === 'story' && <StoryPicture slug={row.id} cls="hy-thumb" alone />}
        {row.psalm && (
          <span class="watch-over">
            <ScenePicture kind="psalms" id={`${row.psalm}`} book={row.book} cls="hy-thumb" alone />
            <WatchMark />
          </span>
        )}
        {row.kind === 'chapter' && !row.psalm && <Cover book={row.book} />}
        {row.kind === 'song' && (
          <span class="hy-note" aria-hidden="true">
            <Icon name="play" size={22} />
          </span>
        )}
        <span>
          <b lang={row.kind === 'song' ? 'en' : undefined}>{row.name}</b>
          <small>{words[row.kind]}{row.psalm && ` · ${tCtx()('walk.seePsalm')}`}</small>
        </span>
      </a>
    </li>
  );
}

function AnswerView({ answer, texts }: { answer: Answer; texts: Texts }) {
  const { words } = texts;
  const { book, ...band } = answerBand(answer);
  const sky = texts.skies[answer.sky]!;
  const alone = Object.values(texts.answers).filter((a) => a.sky === answer.sky).length === 1;
  const verse = withoutLooseMarks(withoutHeading(answer.quote.verses.map((v) => v.text).join(' ')));
  const talk = <Talk texts={texts} as={answer.talk} unsafe={answer.unsafe} />;
  return (
    <View id={answer.id} book={book} band={<HyBand title={answer.title} back={alone ? { to: '#start', label: words.title } : { to: `#${answer.sky}`, label: sky.name }} {...band} />}>
      <div class="hy-page">
        <div class="hy-main">
          {answer.talk === 'first' && talk}
          <p class="hy-who">{answer.who}</p>
          {verse && (
            <blockquote class="hy-verse" data-len={verse.length <= 85 ? 1 : verse.length <= 170 ? 2 : 3}>
              <p>{verse}</p>
              <a href={lhref(answer.quote.path)}>{answer.quote.ref}</a>
            </blockquote>
          )}
          <Prayer answer={answer} words={words} />
        </div>
        <div class="hy-side">
          {answer.talk === 'box' && talk}
          <section class="hy-stay" data-hy-stay={answer.id}>
            <LightPicture />
            <div>
              <h2>{words.stay}</h2>
              <p>{words.stayText}</p>
              <button type="button" class="hy-button">
                {words.stayYes}
              </button>
            </div>
          </section>
          <section class="hy-more">
            <h2>{answer.id === 'lost' ? words.moreLost : words.more}</h2>
            <ul>
              {answer.rows.map((row) => (
                <MoreRow row={row} words={words} />
              ))}
            </ul>
          </section>
          {answer.talk === 'row' && talk}
        </div>
      </div>
    </View>
  );
}

/** Every part of the page, of which one is shown. */
export function HowAreYou({ texts, answers }: { texts: Texts; answers: Answer[] }) {
  const { words, skies } = texts;
  const under = (id: string) => answers.filter((a) => a.sky === id);
  /** A sky with one answer leads straight to it. */
  const to = (id: string) => `#${under(id).length === 1 ? under(id)[0]!.id : id}`;
  const privately = <p class="hy-private">{words.private}</p>;
  return (
    <div class="hy-views" id="hy" data-strings={JSON.stringify({ breathe: words.breathe, stop: words.stop, stayOn: words.stayOn, seeFrontPage: words.seeFrontPage })}>
      <View
        id="start"
        book={HOUSE}
        first
        band={
          <HyBand
            title={words.title}
            open={false}
            art={
              <svg class="art band-art hy-house" viewBox="42 44 102 70" preserveAspectRatio="xMidYMax" aria-hidden="true">
                <use href={weather('house')} width="160" height="120" />
              </svg>
            }
          >
            <p>
              {words.lead} <a href={lhref('/matt/7#v24-25')}>{verseRefLabel(HOUSE, 7, 24, 25)}</a>
            </p>
          </HyBand>
        }
      >
        <ul class="hy-tiles">
          {Object.entries(skies).map(([id, sky]) => (
            <li class={`book-${sky.book}`}>
              <a class="hy-tile" href={to(id)}>
                <Sky sky={id} book={sky.book} />
                <b>{sky.name}</b>
                <small>{sky.about}</small>
              </a>
              <ul class="hy-under">
                {under(id).map((a) => (
                  <li>
                    <a href={`#${a.id}`}>{a.title}</a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <Talk texts={texts} />
        {privately}
      </View>
      {Object.entries(skies)
        .filter(([id]) => under(id).length > 1)
        .map(([id, sky]) => (
          <View id={id} book={sky.book} band={<HyBand title={sky.name} back={{ to: '#start', label: words.title }} art={weatherBand(id)} />}>
            <h2 class="hy-nearest">{words.nearest}</h2>
            <ul class="hy-answers">
              {under(id).map((a) => (
                <li>
                  <a href={`#${a.id}`}>
                    {a.title}
                    <Icon name="next" size={18} />
                  </a>
                </li>
              ))}
            </ul>
            <Talk texts={texts} />
            {privately}
          </View>
        ))}
      {answers.map((answer) => (
        <AnswerView answer={answer} texts={texts} />
      ))}
      <View id="today" book={LIGHT} band={<HyBand title={words.today} back={{ to: lhref('/'), label: words.frontPage }} art={weatherBand('light')} />}>
        <div class="hy-page">
          <div class="hy-main" data-hy-today></div>
          <div class="hy-side">
            <Talk texts={texts} />
            <section class="hy-off">
              <button type="button" class="hy-button is-quiet" data-hy-off>
                {words.off}
              </button>
            </section>
          </div>
        </div>
      </View>
    </div>
  );
}
