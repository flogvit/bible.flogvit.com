// Statiske sider: /om, /tilgjengelighet + 404-visningen (koblet i app.ts).
// Portert 1:1 fra bibel/src/pages/AboutPage.tsx og AccessibilityPage.tsx.
//
// UI-rammen og den forklarende prosaen er oversatt (dictionaries.ts). Siterte
// bibelvers i KVN-tabellen står uoversatt med vilje: det er innhold med sin
// egen språkakse (lib/lang.ts), ikke grensesnitt. Utgavenavn (OSNB, OSNN,
// Tanach, SBLGNT, KVN) er egennavn.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { assetUrl, importedModules } from '../../lib/static-cache.ts';
import { Layout, pageScripts } from '../../views/layout.tsx';
import type { Child } from 'hono/jsx';
import { coverVerse, PAGE_BOOK } from '../../lib/covers.ts';
import { CARDS_CSS, CardPage, Fold, Folds } from '../../views/cards.tsx';
import { banded, CoverArt } from '../../views/cover.tsx';
import { Icon } from '../../views/icons.tsx';
import { OwnWork } from '../../views/own-work.tsx';
import { SearchField } from '../../views/search-field.tsx';
import { layoutProps, makeT, tFor, type Locale, lhref } from '../../lib/i18n.ts';
import { booksData, bookName, bookAbbr, getBookInfoById } from '../../lib/books-data.ts';
import { getOriginalLanguage, offlineEditions } from '../../lib/bible.ts';
import { toUrlSlug } from '../../lib/url-utils.ts';
import { verseRefName } from '../../lib/verse-ref-label.ts';
import { MCP_URL } from '../../lib/mcp-info.ts';
import { raw } from 'hono/html';
import { EPOST, STI, beskrivelse, lenketekst, side, tittel } from '../../lib/tilgjengelighet.ts';
import { ERKLAERING } from '../../lib/tilgjengelighet-erklaering.ts';

const r = new Hono<AppEnv>();

r.get('/om', (c) => {
  const t = tFor(c);
  return c.html(
    <Layout {...layoutProps(c)} wide {...banded({ book: PAGE_BOOK.about, title: t('menu.help'), sub: t('about.sub') })}
      title={`${t('menu.help')} — FLOGVIT.bible`} description={t('about.meta')} styles={[CARDS_CSS, 'about.css']}>
      <CardPage>
        <p class="card-prose">{t('about.helpIntro')}</p>
        <Folds id="hjelp">
          <Fold name={t('about.navigation')} line={t('about.line.find')} open>
            <ul>
              <li>{t('about.nav1')}</li>
              <li>{t('about.nav2a')} <em>&quot;Joh 3:16&quot;</em> {t('about.nav2b')}</li>
              <li>{t('about.nav3')}</li>
            </ul>
          </Fold>
          <Fold name={t('about.shortcuts')} line={t('about.line.keys')}>
            <p>{t('about.pressKey1')} <kbd>?</kbd> {t('about.pressKey2')}</p>
            <ul>
              <li><kbd>/</kbd> {t('common.or')} <kbd>Ctrl</kbd>+<kbd>K</kbd> - {t('about.sc.focusSearch')}</li>
              <li><kbd>R</kbd> - {t('about.sc.readingMode')}</li>
              <li><kbd>←</kbd> / <kbd>→</kbd> - {t('about.sc.prevNextChapter')}</li>
              <li><kbd>1-9</kbd> - {t('about.sc.jumpVerse')}</li>
              <li><kbd>Alt</kbd>+<kbd>Shift</kbd>+{t('about.sc.letter')} - {t('about.sc.quickNav')}</li>
            </ul>
          </Fold>
          <Fold name={t('set.onVerse')} line={t('about.line.verse')}>
            <p>{t('about.verseClickBody')}</p>
            <ul>
              <li><strong>{t('u.originalText')}</strong> - {t('about.vi.originalText')}</li>
              <li><strong>{t('common.references')}</strong> - {t('about.vi.refs')}</li>
              <li><strong>{t('nav.prophecies')}</strong> - {t('about.vi.prophecies')}</li>
              <li><strong>{t('nav.topicsMine')}</strong> - {t('about.vi.topics')}</li>
              <li><strong>{t('nav.notes')}</strong> - {t('about.vi.notes')}</li>
              <li><strong>{t('about.lbl.versions')}</strong> - {t('about.vi.versions')}</li>
            </ul>
            <h3>{t('about.studyTools')}</h3>
            <ul>
              <li><strong>{t('u.originalText')}</strong> - {t('about.tool.originalText')}</li>
              <li><strong>{t('common.references')}</strong> - {t('about.tool.refs')}</li>
              <li><strong>{t('about.lbl.bookSummary')}</strong> - {t('about.tool.bookSummary')}</li>
              <li><strong>{t('about.lbl.chapterSummary')}</strong> - {t('about.tool.chapterSummary')}</li>
              <li><strong>{t('rd.keyWords')}</strong> - {t('about.tool.keyWords')}</li>
              <li><strong>{t('nav.commentaries')}</strong> - {t('about.tool.commentaries')}</li>
              <li><strong>{t('nav.stories')}</strong> - {t('about.tool.stories')}</li>
              <li><strong>{t('nav.themes')}</strong> - {t('about.tool.themes')}</li>
              <li><strong>{t('nav.prophecies')}</strong> - {t('about.tool.prophecies')}</li>
              <li><strong>{t('nav.parallels')}</strong> - {t('about.tool.parallels')}</li>
              <li><strong>{t('nav.persons')}</strong> - {t('about.tool.persons')}</li>
              <li><strong>{t('nav.numbers')}</strong> - {t('about.tool.numbers')}</li>
              <li><strong>{t('nav.days')}</strong> - {t('about.tool.days')}</li>
              <li><strong>{t('nav.timeline')}</strong> - {t('about.tool.timeline')}</li>
            </ul>
          </Fold>
          <Fold name={t('nav.myVerses')} line={t('about.line.mine')}>
            <p>
              {t('about.under')} <a href={lhref('/mine-vers')}>{t('nav.myVerses')}</a> {t('about.verseListsBody')}
            </p>
            <h3>{t('about.personalTools')}</h3>
            <p>
              {t('about.rememberBody')}{' '}
              <a href={lhref('/abonnement')}>{t('pass.part')}</a>.
            </p>
            <ul>
              <li><strong>{t('nav.favorites')}</strong> - {t('about.pt.favorites')}</li>
              <li><strong>{t('nav.topicsMine')}</strong> - {t('about.pt.topics')}</li>
              <li><strong>{t('nav.notes')}</strong> - {t('about.pt.notes')}</li>
              <li><strong>{t('nav.verseLists')}</strong> - {t('about.pt.verseLists')}</li>
              <li><strong>{t('home.readingPlans')}</strong> - {t('about.pt.readingPlans')}</li>
              <li><strong>{t('nav.manuscripts')}</strong> - {t('about.pt.manuscripts')}</li>
              <li><strong>{t('nav.translations')}</strong> - {t('about.pt.translations')}</li>
              <li><strong>{t('nav.statistics')}</strong> - {t('about.pt.statistics')}</li>
            </ul>
          </Fold>
          <Fold name={t('nav.manuscripts')} line={t('about.line.manuscripts')}>
            <p>
              {t('about.under')} <a href={lhref('/manuskripter')}>{t('nav.manuscripts')}</a>{' '}
              {t('about.manuscriptsBody1')}
            </p>
          </Fold>
          <Fold id="offline" name={t('about.offline')} line={t('about.line.offline')}>
            <p>{t('about.offlineBody')}</p>

            <h3>{t('about.autoSave')}</h3>
            <p>{t('about.autoSaveBody')}</p>

            <h3>{t('about.downloadAll')}</h3>
            <p>
              {t('about.downloadAllBody')} <a href={lhref('/offline')}>{t('about.offlinePage')}</a>{' '}
              {t('about.downloadAllBody2')}
            </p>
            <ul>
              <li>{t('about.dl1')}</li>
              <li>{t('about.dl2')}</li>
              <li>{t('about.dl3')}</li>
              <li>{t('about.dl4')}</li>
            </ul>

            <h3>{t('about.updates')}</h3>
            <p>{t('about.updatesBody')}</p>
          </Fold>
        </Folds>

        <h2 class="set-heading">{t('about.project')}</h2>
        <Folds>
          <Fold id="laget-av-oss" name={t('own.title')} line={t('own.line')} open>
            <OwnWork />
          </Fold>
          <Fold name={t('about.source')} line={t('about.line.source')}>
            <p>{t('about.projectBody')}</p>
            <p>
              <a href="https://github.com/flogvit/bible.flogvit.com" target="_blank" rel="noopener noreferrer">
                github.com/flogvit/bible.flogvit.com
              </a>{' '}
              &ndash; {t('about.repoSite')}
            </p>
            <p>
              <a href="https://github.com/flogvit/free-bible/" target="_blank" rel="noopener noreferrer">
                github.com/flogvit/free-bible
              </a>{' '}
              &ndash; {t('about.repoData')}
            </p>
            <p>
              <a href="https://www.openbible.info/geo/" target="_blank" rel="noopener noreferrer">OpenBible.info</a> &ndash; {t('about.maps')}{' '}
              <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>.
            </p>
            {/* Referansen (#114) hører her, sammen med kildekoden og dataene:
                den er den TREDJE måten å ta med seg det som står på sida. Uten
                en lenke er den bare oppdagbar for den som gjetter adressen —
                og en referanse ingen finner, er den samme feilen én etasje
                ned. Uprefikset med vilje: `/api/` er ett dokument på engelsk
                utenfor språkprefiksene (samme unntak som `lhref` har). */}
            <p>
              <a href="/api/docs">bible.flogvit.com/api/docs</a> &ndash; {t('about.apiDocs')}
            </p>
            {/* MCP-serveren (#127): den fjerde veien, for den som spør en
                KI-assistent framfor å lese sida. Adressen står som kode fordi
                den skal LIMES INN i Claude eller ChatGPT, ikke klikkes; lenken
                går til veiledningen på /mcp (#157), med oppsett per klient. */}
            <p>
              <a href={lhref('/mcp')}>
                <code>{MCP_URL}</code>
              </a>{' '}
              &ndash; {t('about.mcp')}
            </p>
            {/* Kommandolinja og skillen (#129): det samme for den som jobber
                i en terminal eller med en agent uten MCP. Lenken går til
                how-toen, der installasjonen står. */}
            <p>
              <a href="https://github.com/flogvit/bible.flogvit.com/tree/main/cli" target="_blank" rel="noopener noreferrer">
                <code>flogvit-bible</code>
              </a>{' '}
              &ndash; {t('about.cli')}
            </p>
          </Fold>
          <Fold name={t('about.translations')} line={t('about.line.editions')}>
            <h3>{t('about.osnb')}</h3>
            <p>{t('about.osnbBody')}</p>

            <h3>{t('about.tanach')}</h3>
            <p>{t('about.tanachBody')}</p>
            <p>
              <a href="https://tanach.us" target="_blank" rel="noopener noreferrer">
                Tanach.us
              </a>
            </p>

            <h3>{t('about.sblgnt')}</h3>
            <p>{t('about.sblgntBody')}</p>
            <p>
              <a href="https://sblgnt.com/" target="_blank" rel="noopener noreferrer">
                sblgnt.com
              </a>
            </p>
            <p>
              <a href="https://github.com/morphgnt/sblgnt" target="_blank" rel="noopener noreferrer">
                {t('about.sblgntGitHub')}
              </a>
            </p>
          </Fold>
          <Fold name={t('u.versification')} line={t('about.line.versification')}>
            <p>{t('about.kvnBody1')}</p>
            <p>{t('about.kvnExample')}</p>
            {/* Tekstkolonnen er sitert bibeltekst — egen språkakse, oversettes ikke her. */}
            {/* Wrapperen gir tabellen sin EGEN sidelengs scroll (#50) — samme
                mønster som .stat-table-wrap. En tabell med tre kolonner kan
                ikke krympe under et visst punkt, og uten wrapperen er det HELE
                siden som blir bred i stedet for tabellen. */}
            <div class="about-verse-table-wrap">
              <table class="about-verse-table">
                <thead>
                  <tr>
                    <th>{t('about.kvnColA')}</th>
                    <th>{t('about.kvnColB')}</th>
                    <th>{t('about.kvnColText')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>1 Mos 31,55</td>
                    <td>1 Mos 32,1</td>
                    <td lang="nb">Tidlig neste morgen kysset Laban...</td>
                  </tr>
                  <tr>
                    <td>1 Mos 32,1</td>
                    <td>1 Mos 32,2</td>
                    <td lang="nb">Jakob fortsatte på sin vei...</td>
                  </tr>
                  <tr>
                    <td>1 Mos 32,2</td>
                    <td>1 Mos 32,3</td>
                    <td lang="nb">Da Jakob så dem, sa han...</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>{t('about.kvnBody2')}</p>
            <p>
              {t('about.kvnBody3a')} <strong>KVN</strong> {t('about.kvnBody3b')}
            </p>
            <p>
              {t('about.kvnSupports')}{' '}
              <a href="https://github.com/flogvit/free-bible/tree/main/kvn" target="_blank" rel="noopener noreferrer">
                {t('about.kvnSystems')}
              </a>
              {t('about.kvnIncluding')}
            </p>
          </Fold>
          <Fold name={t('about.contact')} line="support@flogvit.com">
            <p>FLOGVIT</p>
            <p>
              {t('about.email')} <a href="mailto:support@flogvit.com">support@flogvit.com</a>
            </p>
            <p>
              {t('about.reportGitHub')}{' '}
              <a href="https://github.com/flogvit/free-bible/issues" target="_blank" rel="noopener noreferrer">
                github.com/flogvit/free-bible/issues
              </a>
            </p>
          </Fold>
        </Folds>
      </CardPage>
    </Layout>,
  );
});

// Tilgjengelighetserklæringen (#163, flogvit-com#341). Siden er FELLESSIDEN
// (`lib/tilgjengelighet.ts`, en kopi av portalens fil) — samme tekst på alle
// FLOGVIT-flatene, på åtte språk, etter EU-malen uutilsynet bygger på. Det som
// er bibels eget, er dataene i `lib/tilgjengelighet-erklaering.ts`: status,
// datoer og kjente brudd. Den gamle håndskrevne erklæringen sa «WCAG 2.2 AA» i
// metabeskrivelsen og «2.1» i teksten, og datoene var fritekst ingen test
// kunne holde den til.
//
// The page shows the statement as cards: the answer first, and how it was made
// in rows. The text is the family's, word for word (`side()`); only its parts
// are laid out here.
r.get(STI, (c) => {
  const lp = layoutProps(c);
  const locale = lp.locale;
  const t = tFor(c);
  const { intro, status, exceptions, how, feedback, authority } = statementParts(side(locale, ERKLAERING));
  return c.html(
    <Layout {...lp} wide {...banded({ book: PAGE_BOOK.accessibility, title: lenketekst(locale), sub: t('a11y.sub') })}
      title={`${tittel(locale)} — FLOGVIT.bible`} description={beskrivelse(locale, ERKLAERING)} styles={[CARDS_CSS, 'about.css']}>
      <CardPage>
        <article class="fv-a11y" lang={locale}>
          <div class="card-prose">{raw(intro.html)}</div>
          <section class="set-card">
            <div class="card-text about-answer">
              {ERKLAERING.status === 'fullt' && <Icon name="check" size={18} />}
              <h2 class="set-name">{ERKLAERING.status === 'fullt' ? t('a11y.full') : status.name}</h2>
              {raw(status.html)}
              {raw(exceptions.html)}
            </div>
          </section>
          <Folds>
            <Fold name={how.name} line={t('a11y.how')}>{raw(how.html)}</Fold>
            <Fold name={feedback.name} line={ERKLAERING.epost ?? EPOST}>{raw(feedback.html)}</Fold>
            <Fold name={authority.name} line="uutilsynet.no">{raw(authority.html)}</Fold>
          </Folds>
        </article>
      </CardPage>
    </Layout>,
  );
});

/** The parts of the statement, in the order the family's page has them. A page with other parts is a new page to lay out. */
export function statementParts(html: string) {
  const inner = html.replace(/^<article[^>]*>\s*<h1>.*?<\/h1>/s, '').replace(/<\/article>\s*$/, '');
  const [intro, ...rest] = inner.split('<h2>');
  const parts = rest.map((part) => {
    const [name, body] = part.split('</h2>');
    return { name: raw(name!), html: body! };
  });
  if (parts.length !== 5) throw new Error(`the accessibility statement has ${parts.length} parts, not 5`);
  const [status, exceptions, how, feedback, authority] = parts as [Part, Part, Part, Part, Part];
  return { intro: { html: intro! }, status, exceptions, how, feedback, authority };
}
type Part = { name: ReturnType<typeof raw>; html: string };

// Offline-fallback (#14): SW-en serverer denne siden for navigasjoner uten
// nett. offline-reader.js rendrer nedlastede kapitler fra IndexedDB basert på
// location.pathname (SW-en svarer med denne siden på original-URL-en).
//
// Siden caches PER SPRÅK (`/<lang>/offline-fallback`, #136): den uprefiksede
// formen svarer 302, og en omdirigert respons kan ikke besvare en navigasjon —
// det var hele grunnen til at et ubesøkt kapittel ga Chromes feilside. Fordi
// den caches per språk, kan den også bære det leseren trenger og som IndexedDB
// ikke har: boknavnene på sidens språk (og slugen som skiller dem) og utgavene
// i språkets rekkefølge. Lesesidens stilark er med, så kapittelet tegnes i
// samme form som på nett.
r.get('/offline-fallback', async (c) => {
  const t = tFor(c);
  const books = booksData.map((b) => ({
    id: b.id,
    slug: toUrlSlug(b.short_name),
    name: bookName(b),
    abbr: bookAbbr(b),
    chapters: b.chapters,
    // Grunntekstens språk: hebraisk (høyre-til-venstre) eller gresk.
    hebrew: getOriginalLanguage(b.id) === 'hebrew',
  }));
  const editions = await offlineEditions();
  const scripts = ['offline-reader.js'];
  return c.html(
    <Layout {...layoutProps(c)} title={`${t('foot.offline')} — FLOGVIT.bible`} description={t('off.youAreOffline')} styles={['reading.css', 'offline-chapter.css', 'offline.css']} scripts={scripts}>
      {/* The import map asks for the modules with their version. The service worker
          stores what stands in `href` here, also one from before the map (#375). */}
      {importedModules(pageScripts(scripts)).map((path) => (
        <link rel="modulepreload" href={assetUrl(path)} />
      ))}
      <div class="offline-reader-main">
        <div class="reading-container">
          <div
            data-offline-reader
            data-books={JSON.stringify(books)}
            data-editions={JSON.stringify(editions)}
          >
            <h1>{t('off.youAreOffline')}</h1>
            <p class="user-note">{t('off.body')}</p>
            <noscript>
              <p>{t('off.needsJs')}</p>
            </noscript>
          </div>
        </div>
      </div>
    </Layout>,
  );
});

/**
 * 410-siden: adressen var vår, og vi har tatt den bort (#58).
 *
 * Den finnes fordi 404 er feil svar for en side som har stått i navigasjonen og
 * i sitemapen i månedsvis: leseren som kommer fra et bokmerke skal få vite at
 * dette er en beslutning, ikke en midlertidig feil, og søkemotoren skal ta
 * adressen ut framfor å prøve igjen.
 *
 * Ingen `noindex`: statuskoden er allerede det sterkeste direktivet vi har, og
 * 404-siden gjør det samme. To signaler om det samme ville vært pynt.
 */
export function GonePage({ locale, path }: { locale: Locale; path: string }) {
  const t = makeT(locale);
  return <Astray locale={locale} path={path} title={t('error.gone')}>{t('error.goneBody')}</Astray>;
}

/** 404-siden — koblet via app.notFound i app.ts. */
export function NotFoundPage({ locale, path }: { locale: Locale; path: string }) {
  const t = makeT(locale);
  const [before, after] = t('error.wentAstray').split('{home}');
  return (
    <Astray locale={locale} path={path} title={t('error.notFound')}>
      {before}
      <a href={lhref('/')}>{t('error.homeLink')}</a>
      {after}
    </Astray>
  );
}

/** The sheep that went astray, and a search field: where a reader comes who did not find the page. */
function Astray({ locale, path, title, children }: { locale: Locale; path: string; title: string; children: Child }) {
  const t = makeT(locale);
  const verse = coverVerse(PAGE_BOOK.notFound);
  return (
    <Layout locale={locale} path={path} book={PAGE_BOOK.notFound} title={`${title} — FLOGVIT.bible`} styles={['felles.css', 'astray.css']}
      band={<div class="astray-field"><CoverArt book={PAGE_BOOK.notFound} slice /></div>}>
      <div class="astray">
        <h1>{title}</h1>
        <p>{children}</p>
        <SearchField />
        <p class="astray-verse">
          {t('cover.drawing')} <a href={lhref(`/${toUrlSlug(getBookInfoById(verse.book)!.short_name)}/${verse.chapter}#v${verse.verse}`)}>{verseRefName(verse.book, verse.chapter, verse.verse)}</a>
        </p>
      </div>
    </Layout>
  );
}

export default r;
