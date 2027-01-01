// The Bible dictionary (#614): /viktige-ord is the way to every article, by search and by letter (#639), /viktige-ord/:id one.
// The short explanation stands beside the chapter (views/study-panel.tsx) and leads here.

import { Hono, type Context } from 'hono';
import { raw } from 'hono/html';
import type { AppEnv } from '../../lib/session.ts';
import { getDictionaryArticle, getDictionaryList, getMostUsedWords, getThemeByName, themeTitle, type DictionaryData } from '../../lib/bible.ts';
import { placeMap, placeOfWord } from '../../lib/chapter-map.ts';
import { mostIn, PAGE_BOOK } from '../../lib/covers.ts';
import { currentIntlTag, currentLocale, layoutProps, lhref, tEnum, tFor, type Locale } from '../../lib/i18n.ts';
import { currentContentLanguage, originalScriptLang } from '../../lib/lang.ts';
import { languageScopedPaths } from '../../lib/sitemap-paths.ts';
import { WORDS_PATH } from '../../lib/words-path.ts';
import { find } from '../../lib/study-lists.ts';
import { metaText } from '../../lib/meta-text.ts';
import { chapterReader, passages } from '../../lib/passages.ts';
import { OpenAtlas } from '../../views/atlas.tsx';
import { banded } from '../../views/cover.tsx';
import { DETAIL_SCRIPTS, DETAIL_STYLES, Paragraphs, PassageText } from '../../views/detail.tsx';
import { ChipRow, FELLES_CSS, FELLES_JS, Hits, LinkRow, ListResult } from '../../views/felles.tsx';
import { FIGURES_CSS, FIGURES_JS } from '../../views/figures.tsx';
import { InlineRefs } from '../../views/inline-refs.tsx';
import { Layout } from '../../views/layout.tsx';
import { PEOPLE_CSS } from '../../views/person.tsx';
import { SearchField } from '../../views/search-field.tsx';
import { sceneBand, ScenePicture, SCENES_CSS } from '../../views/story.tsx';

const r = new Hono<AppEnv>();

/** The title inside a sentence: «pakt», but «Sion». The article itself says which, by how it writes the word. */
function inSentence({ title, introduction, sections }: DictionaryData): string {
  const small = title.charAt(0).toLocaleLowerCase(currentIntlTag()) + title.slice(1);
  const text = ` ${[introduction, ...sections.map((s) => s.description)].join(' ')}`;
  return new RegExp(`(?<!\\p{L})${small.split(' ')[0]!.replace(/[^\p{L}]/gu, '.')}(en|et|ene|n|t)?(?!\\p{L})`, 'u').test(text) ? small : title;
}

/** How many stand on the first page, before a letter or a search is chosen. */
const MOST_USED = 40;
const initial = (title: string) => title.charAt(0).toLocaleUpperCase(currentIntlTag());

/** The words used most, those with one letter, or those a search finds. */
async function wordList(c: Context<AppEnv>, letter?: string) {
  const t = tFor(c);
  const order = new Intl.Collator(currentIntlTag());
  const words = (await getDictionaryList()).sort((a, b) => order.compare(a.title, b.title));
  // No language is promised a list that is empty there.
  if (words.length === 0) return c.notFound();
  const letters = [...new Set(words.map((w) => initial(w.title)))];
  if (letter && !letters.includes(letter)) return c.notFound();
  const query = c.req.query('q')?.trim() ?? '';
  const most = query || letter ? [] : await getMostUsedWords(MOST_USED);
  const rows = query
    ? find(words, query, (w) => w.title, (w) => w.introduction)
    : letter ? words.filter((w) => initial(w.title) === letter) : most.flatMap((id) => words.find((w) => w.id === id) ?? []);

  return c.html(
    <Layout {...layoutProps(c)} {...banded({ book: PAGE_BOOK.words, title: t('rd.keyWords'), sub: t('words.count', { n: words.length }) })}
      locales={(await languageScopedPaths()).get(WORDS_PATH)} noindex={query.length > 0}
      wide title={`${letter ? `${letter} — ${t('rd.keyWords')}` : t('words.title')} — FLOGVIT.bible`} description={t('words.meta')} styles={[FELLES_CSS, PEOPLE_CSS, SCENES_CSS]} scripts={[FELLES_JS]}>
      <div class="fl-page" data-live-list>
        <SearchField action={WORDS_PATH} query={query} placeholder={t('words.searchAmong', { n: words.length })} />
        <ListResult>
          <ChipRow label={t('words.letters')} chips={letters.map((l) => ({ name: l, path: `${WORDS_PATH}/bokstav/${encodeURIComponent(l)}`, on: l === letter }))} />
          {query ? <Hits n={rows.length} none={t('words.none')} query={query} /> : (
            <div class="fl-head"><h2 class="fl-count" data-list-count>{letter ?? t('words.most')}</h2></div>
          )}
          <div class="fl-list">
            {rows.map((w) => <LinkRow path={`${WORDS_PATH}/${w.id}`} name={w.title} line={metaText(w.introduction)} cover={<ScenePicture kind="words" id={w.id} cls="person-day" />} />)}
          </div>
        </ListResult>
      </div>
    </Layout>,
  );
}

r.get(WORDS_PATH, (c) => wordList(c));
r.get(`${WORDS_PATH}/bokstav/:letter`, (c) => wordList(c, c.req.param('letter')));

r.get(`${WORDS_PATH}/:id`, async (c) => {
  const t = tFor(c);
  const article = await getDictionaryArticle(c.req.param('id'));
  if (!article) return c.notFound();
  const { data } = article;
  const read = await chapterReader();
  const sections = await Promise.all(data.sections.map(async (s, i) => ({ ...s, id: `del-${i + 1}`, texts: await passages(s.verses, read) })));
  const picture = sceneBand('words', article.id, mostIn(data.sections.flatMap((s) => s.verses.map((v) => v.bookId))) ?? PAGE_BOOK.words);
  const theme = data.theme && (await getThemeByName(data.theme));
  const related = await getDictionaryList(undefined, data.related);
  const place = placeOfWord(article.id, data.title, article.language as Locale, data.sections.flatMap((s) => s.verses));
  const map = place && placeMap(place, currentLocale(), (name) => `${t('fig.map')}: ${name}`);

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ ...picture, title: data.title, open: true, back: { href: WORDS_PATH, label: t('rd.keyWords') } })}
      locales={(await languageScopedPaths()).get(`${WORDS_PATH}/${article.id}`)}
      wide title={`${article.language === currentContentLanguage() ? t('words.question', { word: inSentence(data) }) : data.title} — FLOGVIT.bible`}
      description={metaText(data.introduction)} styles={[...DETAIL_STYLES, PEOPLE_CSS, SCENES_CSS, ...(map ? [FIGURES_CSS] : [])]} scripts={map ? [...DETAIL_SCRIPTS, FIGURES_JS] : DETAIL_SCRIPTS}>
      <div class="dt-page">
        <div class="dt-head">
          <p class="dt-intro"><InlineRefs text={data.introduction} /></p>
        </div>
        <nav class="dt-aside dt-contents" aria-label={t('dt.contents')}>
          {sections.map((s) => (
            <a href={`#${s.id}`}>
              <span>{s.title}</span>
              {s.texts.length > 0 && <span class="fl-row-end">{s.texts.length}</span>}
            </a>
          ))}
        </nav>
        <div class="dt-main">
          {map && (
            <figure class={`fig book-${picture.book}`} data-figure>
              <div class="fig-art">{raw(map.svg)}<OpenAtlas /></div>
              <figcaption>{!map.sure && `${t('fig.unsure')} `}{t('fig.mapFrom')}</figcaption>
            </figure>
          )}
          <section class="dt-part">
            <h2>{t('words.original')}</h2>
            <dl class="dt-original">
              {data.original.map((o) => (
                <div>
                  <dt>
                    <bdi lang={originalScriptLang(o.word)}>{o.word}</bdi> <i>{o.sound}</i> <small>{tEnum(t, 'lang.', o.language)}</small>
                  </dt>
                  <dd>{o.meaning}</dd>
                </div>
              ))}
            </dl>
          </section>
          {sections.map((s) => (
            <section class="dt-part" id={s.id}>
              <h2>{s.title}</h2>
              {s.description && <Paragraphs text={s.description} />}
              {s.texts.map((passage) => <PassageText passage={passage} />)}
            </section>
          ))}
        </div>
        {(theme || related.length > 0) && (
          <div class="dt-foot">
            <h2 class="dt-title">{t('words.seeAlso')}</h2>
            {related.length > 0 && (
              <div class="person-tiles person-groups story-tiles" data-live-list>
                {related.map((w) => <a href={lhref(`${WORDS_PATH}/${w.id}`)}><ScenePicture kind="words" id={w.id} alone /><b>{w.title}</b></a>)}
              </div>
            )}
            {theme && (
              <div class="dt-refs">
                <a class="fl-chip" href={lhref(`/temaer/${theme.name}`)}>{t('words.theme')}: {themeTitle(theme)}</a>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>,
  );
});

export default r;
