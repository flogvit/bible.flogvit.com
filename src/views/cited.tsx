// The confessions of the churches beside the Bible (#675): what they build on a verse, and on a chapter.

import type { citedOn } from '../lib/confessions.ts';
import { CONFESSIONS_PATH } from '../lib/confessions-path.ts';
import { lhref, type Translator } from '../lib/i18n.ts';

type Cited = Awaited<ReturnType<typeof citedOn>>;

const byConfession = (cited: Cited) => [...Map.groupBy(cited, (c) => c.confession).values()];
export const confessionNames = (cited: Cited) => byConfession(cited).map(([first]) => first!.title);
const placeHref = (confession: string, at: string) => lhref(`${CONFESSIONS_PATH}/${confession}#${at}`);

/** The start of a sentence: whole words, and a mark where it goes on. */
const START = 260;
const start = (text: string) => (text.length <= START ? text : `${text.slice(0, text.lastIndexOf(' ', START)).replace(/[\s,;:–]+$/, '')} …`);

/** As many as are quoted from one confession. The rest are links: the Great Commission is referred to 57 times. */
const QUOTED = 2;

export function CitedOnVerse({ cited, t }: { cited: Cited; t: Translator }) {
  return (
    <>
      {byConfession(cited).map((own) => (
        <div class="fl-item">
          <h4 class="fl-item-ref">{own[0]!.title}</h4>
          {own.slice(0, QUOTED).map((c) => (
            <>
              {c.question && <p class="fl-item-note">{c.question}</p>}
              <p class="fl-item-verse">{start(c.text)}</p>
              <p class="rd-refs"><a href={placeHref(c.confession, c.at)}>{c.under}</a></p>
            </>
          ))}
          {own.length > QUOTED && (
            <p class="rd-refs">{t('conf.also')}: {places(own.slice(QUOTED)).map((p) => <a href={placeHref(own[0]!.confession, p.at)}>{p.under}</a>)}</p>
          )}
        </div>
      ))}
    </>
  );
}

/** One line for each place in a confession, however many sentences there are in it. */
const places = (own: Cited) => [...Map.groupBy(own, (c) => c.under).values()].map((same) => ({ under: same[0]!.under, at: same[0]!.at, verses: same.flatMap((c) => c.verses) }));

export const citedPlaces = (cited: Cited) => byConfession(cited).map((own) => ({ id: own[0]!.confession, title: own[0]!.title, places: places(own) }));
export type CitedPlaces = ReturnType<typeof citedPlaces>;

export function CitedOnChapter({ confessions, verseList, t }: { confessions: CitedPlaces; verseList: (verses: number[]) => string; t: Translator }) {
  return (
    <>
      {confessions.map((c) => (
        <div class="fl-item">
          <h3 class="fl-item-ref">{c.title}</h3>
          <ul class="rd-list rd-places">
            {c.places.map((p) => (
              <li><a href={placeHref(c.id, p.at)}>{p.under}</a><span class="rd-list-note">{t('cm.verses', { range: verseList(p.verses) })}</span></li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
