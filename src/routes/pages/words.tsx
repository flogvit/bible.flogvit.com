// The Bible dictionary (#614): /viktige-ord has every article, /viktige-ord/:id one.
// The short explanation stands beside the chapter (views/study-panel.tsx) and leads here.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { getDictionaryArticle, getDictionaryList, getThemeByName, themeTitle } from '../../lib/bible.ts';
import { mostIn, PAGE_BOOK } from '../../lib/covers.ts';
import { currentIntlTag, layoutProps, lhref, tEnum, tFor } from '../../lib/i18n.ts';
import { currentContentLanguage, originalScriptLang } from '../../lib/lang.ts';
import { languageScopedPaths, WORDS_PATH } from '../../lib/sitemap-paths.ts';
import { metaText } from '../../lib/meta-text.ts';
import { chapterReader, passages } from '../../lib/passages.ts';
import { banded } from '../../views/cover.tsx';
import { DETAIL_SCRIPTS, DETAIL_STYLES, Paragraphs, PassageText } from '../../views/detail.tsx';
import { FELLES_CSS, FELLES_JS, LinkRow, ListResult, Section } from '../../views/felles.tsx';
import { InlineRefs } from '../../views/inline-refs.tsx';
import { Layout } from '../../views/layout.tsx';

const r = new Hono<AppEnv>();

r.get(WORDS_PATH, async (c) => {
  const t = tFor(c);
  const order = new Intl.Collator(currentIntlTag());
  const words = (await getDictionaryList()).sort((a, b) => order.compare(a.title, b.title));
  // No language is promised a list that is empty there.
  if (words.length === 0) return c.notFound();
  const letters = Map.groupBy(words, (w) => w.title.charAt(0).toLocaleUpperCase(currentIntlTag()));

  return c.html(
    <Layout {...layoutProps(c)} {...banded({ book: PAGE_BOOK.words, title: t('rd.keyWords'), sub: t('words.count', { n: words.length }) })}
      locales={(await languageScopedPaths()).get(WORDS_PATH)}
      wide title={`${t('words.title')} — FLOGVIT.bible`} description={t('words.meta')} styles={[FELLES_CSS]} scripts={[FELLES_JS]}>
      <ListResult>
        {[...letters].map(([letter, rows]) => (
          <Section title={letter}>
            <div class="fl-list">
            {rows.map((w) => (
              <LinkRow path={`${WORDS_PATH}/${w.id}`} name={w.title} line={metaText(w.introduction)} />
            ))}
            </div>
          </Section>
        ))}
      </ListResult>
    </Layout>,
  );
});

r.get(`${WORDS_PATH}/:id`, async (c) => {
  const t = tFor(c);
  const article = await getDictionaryArticle(c.req.param('id'));
  if (!article) return c.notFound();
  const { data } = article;
  const read = await chapterReader();
  const sections = await Promise.all(data.sections.map(async (s, i) => ({ ...s, id: `del-${i + 1}`, texts: await passages(s.verses, read) })));
  const book = mostIn(data.sections.flatMap((s) => s.verses.map((v) => v.bookId))) ?? PAGE_BOOK.words;
  const theme = data.theme && (await getThemeByName(data.theme));
  const related = (await getDictionaryList()).filter((w) => data.related.includes(w.id));

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book, title: data.title, open: true, back: { href: WORDS_PATH, label: t('rd.keyWords') } })}
      locales={(await languageScopedPaths()).get(`${WORDS_PATH}/${article.id}`)}
      wide title={`${article.language === currentContentLanguage() ? t('words.question', { word: data.title.toLocaleLowerCase(currentIntlTag()) }) : data.title} — FLOGVIT.bible`}
      description={metaText(data.introduction)} styles={DETAIL_STYLES} scripts={DETAIL_SCRIPTS}>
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
            <div class="dt-refs">
              {theme && <a class="fl-chip" href={lhref(`/temaer/${theme.name}`)}>{t('words.theme')}: {themeTitle(theme)}</a>}
              {related.map((w) => <a class="fl-chip" href={lhref(`${WORDS_PATH}/${w.id}`)}>{w.title}</a>)}
            </div>
          </div>
        )}
      </div>
    </Layout>,
  );
});

export default r;
