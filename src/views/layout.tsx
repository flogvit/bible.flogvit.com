// App-skall for FLOGVIT.bible — hono/jsx, server-rendret, progressiv
// forbedring (nedtrekk og mobilmeny er <details> og virker uten JS; chrome.js
// legger på lukk-ved-klikk-utenfor og temabryteren).
//
// Identitet: familie-chromen (wordmark, familiemeny, lær-aksent, Grotesk/Plex)
// per portal/STYLE.md 2026-07-17 — den vinner over redesignets mai-identitet
// (gull/Inter Tight). Redesignet (bibel/src/components/Header.tsx) er fasit for
// STRUKTUREN: hurtigsøk-trigger, Mitt/Studier/Oversikt, tema- og
// innstillinger-knapp. Source Serif 4 beholdes som langlesningstypografi
// (STYLE.md tillater det for langlesnings-produkter).

import { booksData } from '../lib/books-data.ts';
import { clothClass, PAGE_BOOK, type Cloth } from '../lib/covers.ts';
import { Cover } from './cover.tsx';
import { Icon } from './icons.tsx';
import { STI, lenketekst } from '../lib/tilgjengelighet.ts';
import { raw } from 'hono/html';
import type { Child } from 'hono/jsx';
import { getContext } from 'hono/context-storage';
import type { AppEnv } from '../lib/session.ts';
import { ACCOUNT_URL, loginUrlHere } from '../lib/session.ts';
import { DEFAULT_LOCALE, LOCALES, href, makeT, ogLocale, type Locale, type Translator, lhref } from '../lib/i18n.ts';
import { currentLocale, tCtx, islandStrings, type MessageKey } from '../lib/i18n.ts';
import { CONFESSIONS_LOCALES, CONFESSIONS_PATH } from '../lib/confessions-path.ts';
import { WORDS_LOCALES, WORDS_PATH } from '../lib/words-path.ts';
import { INSIDE_PATH } from '../lib/inside-path.ts';
import { absoluteUrl } from '../lib/site-url.ts';
import { assetUrl, importMap } from '../lib/static-cache.ts';
import { buildId } from '../lib/build-id.ts';
import { shareCard, type ShareCard } from '../lib/share-card.ts';
import familyMenu from '../lib/family-menu.json' with { type: 'json' };

/**
 * Strenger klient-øyene som lastes på HVER side trenger: plus-CTA-en (plus.js),
 * kommandopaletten (cmdk.js), nettstatus-merket (pwa.js) og
 * versforhåndsvisningen (ref-preview.js). Alle fire bygger DOM selv og sto
 * dermed utenfor ordboka — de var norske på alle åtte språk (#33).
 */
const CHROME_ISLAND_KEYS = [
  'plus.requires', 'plus.readAbout', 'chrome.login', 'common.close', 'chrome.settings',
  'cmdk.aria', 'cmdk.placeholder', 'cmdk.select', 'cmdk.open', 'cmdk.close', 'cmdk.empty',
  'cmdk.newManuscript', 'cmdk.searchInText', 'cmdk.downloadBible', 'cmdk.accountSync',
  'cmdk.searchGroup', 'cmdk.clear', 's.clear',
  's.person', 's.story', 's.theme', 'ins.word', 's.greek', 's.hebrew', 'nav.mine', 'menu.lookUp', 'menu.site', 'nav.favorites', 'nav.topicsMine', 'nav.notes',
  'nav.verseLists', 'nav.readingPlan', 'nav.manuscripts', 'nav.themes', 'rd.keyWords', 'conf.name',
  'nav.stories', 'nav.prophecies', 'nav.parallels', 'nav.persons', 'nav.numbers',
  'nav.timeline', 'nav.readingTexts', 'nav.statistics', 'nav.translations',
  'pub.catalog', 'op.catalog', 'fig.map', 'inside.title', 'jeru.title', 'road.title',
  'foot.home', 'foot.about', 'foot.a11y', 'foot.offline',
  'pwa.offline', 'pwa.backOnline',
  // The way back to a manuscript: writing-bar.js.
  'ms.back', 'ms.backShort', 'ms.here',
  'ref.notFound',
  // Hurtigtast-hjelpen (shortcuts.js) — «?» virker på hver side.
  'kbd.title', 'kbd.general', 'kbd.toggleHelp', 'kbd.gotoSearch', 'kbd.normalView',
  'kbd.readingMode', 'kbd.panelMode', 'kbd.closeDialogs', 'kbd.chapterNav',
  'kbd.chapterPagesOnly', 'kbd.prevChapter', 'kbd.nextChapter',
  'kbd.jumpToVerse', 'kbd.quickNav', 'kbd.useModMac', 'kbd.useModPc', 'kbd.homeBookList',
  'nav.days',
  // sync.js sin statuslinje.
  'is.syncedChanges',
] as const;

/**
 * Strenger for de SIDESPESIFIKKE øyene, slått opp på skriptnavn.
 *
 * Nøklene blir bare med på sidene som faktisk laster øya — å legge alt på
 * <body> overalt ville lagt flere kB på hver eneste sidevisning for strenger
 * de fleste sidene aldri bruker.
 */
/** What a card in a text says it is: content-refs.js. */
const SHEET_KEYS = ['common.close', 'fl.readInChapter', 'fl.copy', 'fl.copied', 'fl.copyFailed', 'fl.share'] as const satisfies readonly MessageKey[];
/** Sharing and publishing: share-blocks.js. */
const SHARE_KEYS = [
  // Deling av manuskripter (#15). Glemmer du en nøkkel her, viser øya NØKKELEN.
  'u.share', 'u.shareCreate', 'u.shareCopy', 'u.shareCopied',
  'u.shareNew', 'u.shareRevoke', 'u.shareRevoked', 'u.shareError',
  // Åpen katalog (#15, del 2). Glemmer du en nøkkel her, viser øya NØKKELEN.
  'pub.publish', 'pub.republish', 'pub.withdraw', 'pub.withdrawn',
  'pub.viewInCatalog', 'pub.stillOut', 'pub.statusPending', 'pub.statusApproved', 'pub.statusRejected',
  'pub.error',
] as const satisfies readonly MessageKey[];
/** The versions of a manuscript (#657): version-views.js. */
const VERSION_KEYS = [
  'ms.vTitle', 'ms.vAbout', 'ms.vKeep', 'ms.vName', 'ms.vOne', 'ms.vWriteOn', 'ms.vCopy', 'ms.vCopyOf', 'ms.vHold', 'ms.vHeld', 'ms.vAddHeld',
  'ms.vDate', 'ms.vPlace', 'ms.vOccasion', 'ms.vNotes', 'ms.vRemove',
] as const satisfies readonly MessageKey[];
/** A part of a book or a series, and the way to the others: collection-views.js. */
const COLLECTION_KEYS = ['co.book', 'co.series', 'co.study', 'co.bookPart', 'co.seriesPart', 'co.studyPart', 'co.contents', 'is.untitled'] as const satisfies readonly MessageKey[];
const CONTENT_KEYS = ['s.story', 's.theme', 's.person', 'ins.word', 'ins.prophecy', 'ins.parallel', 'ins.number', 'nav.days', 'ins.manuscript', 'fig.map', 'nav.timeline', 'walk.title', 'nav.readingPlan', 'ins.book'] as const satisfies readonly MessageKey[];

export const PAGE_ISLAND_KEYS: Record<string, readonly MessageKey[]> = {
  // With verse-panel.js, which it imports.
  'reading.js': [
    'is.delete', 'nav.favorites', 'nav.notes', 'is.readTracking', 'nav.verseLists', 'about.lbl.versions',
    // Fallbacker når en data-label mangler. De MÅ ligge her, ellers viser øya
    // nøkkelen — som er meningen, men bare hvis nøkkelen faktisk er en glipp.
    'rd.markRead', 'rd.read', 'rd.lastRead', 'rd.withVerse', 'rd.withoutVerse',
    'is.untitled', 'fl.copied', 'fl.copyFailed', 'common.loading', 'rd.detailsFailed',
    // tagging.js: «Mine emner» for the verse.
    'is.removeTopic', 'is.newTopic', 'is.addTopic', 'is.addTopicPlaceholder', 'is.taggedCount',
    'nav.readingPlan', 'op.asNewDay', 'op.onDay', 'op.isIn',
  ],
  'felles.js': SHEET_KEYS,
  'user.js': [
    'co.result', ...COLLECTION_KEYS,
    // My verses, the reading map, the plans and the manuscripts (#351).
    'rd.isFavorite', 'common.edit', 'common.save', 'common.cancel', 'rd.note', 'my.removeFromList', 'my.none', 'my.onePlace',
    'my.places', 'my.empty', 'my.topicEmpty', 'fl.hits', 'u.noLists', 'u.listEmpty', 'u.noTopics', 'u.favEmpty', 'u.noNotes',
    'map.bookOf', 'map.bookAria', 'map.chapterRead', 'map.wholeBook', 'map.missingOne', 'map.missingChapters',
    'plan.pause', 'u.planDays', 'op.text', 'op.shareHint', 'op.publishHint', 'is.offlineDay', 'rd.read', 'rd.markRead', 'ms.saved', 'nav.readingPlan',
    'nav.verseLists', 'nav.manuscripts', 'is.readingMap', 'is.delete', 'is.untitled',
    'u.shareHint', 'pub.publishHint', ...SHARE_KEYS,
    'is.untitledDoc', ...CONTENT_KEYS,
    ...VERSION_KEYS, ...SHEET_KEYS,
  ],
  'manuscript-editor.js': [
    ...COLLECTION_KEYS,
    'is.untitled', 'is.untitledDoc', 'ms.saved', 'nav.manuscripts', 'op.noNet', 'ins.isIn', 'ins.none', 'ins.wordHint', 'ins.verses', 'ins.word', 'ms.put', 'ms.putChosen',
    'ms.link', 'ms.linkAddress', 'ms.linkText', 'pic.title', 'ms.pictureAddress', 'ms.pictureText', 'ms.noPicture', 'ms.httpsOnly', 'pic.put', 'pic.remove', 'pic.sure', 'pic.used', 'pic.sending', 'pic.full', 'pic.notPicture', 'pic.failed', ...SHEET_KEYS, ...CONTENT_KEYS,
  ],
  'shared-collection.js': ['co.goOn'],
  'collection.js': ['co.begin', 'co.goOn', 'co.shareHint', 'co.publishHint', 'nav.manuscripts', 'common.save', 'common.edit', ...COLLECTION_KEYS, ...SHARE_KEYS, ...VERSION_KEYS, ...SHEET_KEYS],
  'collection-editor.js': [
    'co.bookAdd', 'co.seriesAdd', 'co.studyAdd', 'co.takeOut', 'co.noRoom', 'co.full', 'co.result', 'co.lines', 'co.level', 'co.whole', 'co.words', 'co.join', 'co.split', 'co.splitAt',
    'is.untitled', 'common.edit', 'op.earlier', 'op.later', 'ms.saved', 'nav.manuscripts', 'u.titleLabel', ...COLLECTION_KEYS, ...SHEET_KEYS,
  ],
  'plan-editor.js': [
    'is.offlineDay', 'is.untitled', 'ms.saved', 'nav.readingPlan', 'op.result', 'op.emptyDay', 'op.notPlace', 'op.noNet', 'op.removePlace', 'op.changeDay',
    'op.byDays', 'op.byChapters', 'op.changePlace', 'nav.favorites', 'ins.isIn', 'ins.none', 'ins.verses', ...CONTENT_KEYS,
  ],
  'lifetimes.js': ['life.yearAfter', 'tl.bc', 'tl.ad', 'life.count', 'life.atLeast', 'life.roughly', 'life.lived', 'life.known', 'life.around', 'life.sameTime', 'life.read'],
  'mcp.js': ['fl.copied', 'fl.copyFailed'],
  'settings.js': [
    'set.allOn', 'set.allShown', 'set.allOff', 'set.hidden', 'set.off', 'set.more', 'set.allEditions', 'set.someEditions', 'set.of',
    'common.none', 'is.activeCantHide', 'is.importedDatasets', 'is.noKnownData', 'is.importFailed',
  ],
  'offline.js': [
    'is.offlineDownload', 'is.downloadProgress', 'is.downloadSkipped', 'is.downloadingSupport',
    'is.downloadDone', 'is.downloadPaused', 'is.downloadFailed', 'is.lastDownloaded', 'is.storageUsed',
    'is.deleteAllConfirm', 'off.chapters',
  ],
  'offline-reader.js': [
    'is.chapterNotDownloaded', 'is.chapterN', 'is.offlineNotice', 'is.nothingDownloadedYet',
    'is.youAreOffline', 'is.couldNotReadOffline', 'is.chaptersAvailableOffline',
    // Kapittelet i lesesidens form (#136): de samme etikettene som SSR-en
    // bruker der, pluss de to som bare finnes offline.
    'is.offlineEditionFallback', 'is.offlineDay', 'is.noExplanation',
    'u.originalText', 'rd.wordByWord', 'common.references', 'rd.noRefs', 'rd.noWordData',
    'rd.summary', 'rd.aboutBook', 'rd.historicalContext', 'common.chapter',
    'rd.prevChapter', 'rd.nextChapter', 'rd.verseAria', 'rd.verseDetails',
    'rd.day7', 'rd.rest', 'rd.day7Description', 'lang.hebrewShort', 'lang.greekShort',
    // Bibelkommentarene (#269).
    'rd.commentary', 'cm.intro', 'cm.bookIntro', 'cm.verses', 'own.translated', 'own.original', 'cm.license', 'cm.sourceOnly', 'cm.showOriginal',
  ],
  'studium.js': ['is.untitled', 'map.chapterRead', 'rd.noEditions'],
  'tagging.js': [
    'is.removeTopic', 'is.newTopic', 'nav.topicsMine', 'is.addTopic', 'is.addTopicPlaceholder',
    'is.taggedCount',
  ],
  'translations.js': [
    'my.none',
    'is.ownTranslations', 'is.delete', 'is.noTextToParse', 'is.noVersesFound', 'is.parseFailed',
    'is.uploadingToAccount', 'is.syncedToAccount', 'is.uploadFailedRetry',
    'is.uploadedMeta', 'is.numberingsFailed', 'is.parsedSummary', 'is.ownTranslation',
    'is.importedTranslation', 'is.deleteNamedConfirm', 'is.warningsCount',
  ],
  'statistics.js': ['common.loading', 'is.noWords'],
  'publication.js': ['pub.reported', 'pub.reportFailed'],
  'review.js': ['pub.reasonNeeded', 'pub.changed', 'pub.statusApproved', 'pub.statusRejected', 'pub.error'],
  'user-bibles.js': ['is.chapterMissingInOwn', 'is.showingOwn', 'is.ownTranslation'],
};

export function islandKeysFor(scripts: readonly string[]): MessageKey[] {
  const keys = new Set<MessageKey>(CHROME_ISLAND_KEYS);
  for (const s of scripts) for (const k of PAGE_ISLAND_KEYS[s] ?? []) keys.add(k);
  return [...keys];
}

/**
 * Hreflang-klyngen (I18N.md §3): URL-ene er samme side på ulike språk, ikke
 * duplikater.
 *
 * `locales` er språkene siden FAKTISK finnes på — normalt alle åtte, men
 * språk-scopet innhold som bare finnes på norsk (`reading_texts`) svarer 404 på
 * resten (#45). Klyngen skal aldri annonsere en adresse som ikke svarer 200: en
 * crawler trenger ingen lenke når `<link rel="alternate">` sier at siden finnes.
 *
 * Derfor følger `x-default` med: den er adressen Google velger når ingen
 * språkvariant passer, så den må ligge INNENFOR settet. Pekte den på engelsk for
 * en norsk-bare side, sendte vi hver uplasserbar leser til en 404.
 *
 * Adressene går gjennom `absoluteUrl()` (#80): en klynge er maskinlesbar, og
 * en rå `ø` her ville vært den samme uenigheten med sitemapen som `og:image`
 * og canonical hadde — bare sagt et annet sted.
 */
function HrefLang({ path, locales }: { path: string; locales?: readonly Locale[] }) {
  const available = locales?.length ? locales : LOCALES;
  const fallback = available.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : available[0]!;
  return (
    <>
      {available.map((l) => (
        <link rel="alternate" hreflang={l} href={absoluteUrl(href(l, path))} />
      ))}
      <link rel="alternate" hreflang="x-default" href={absoluteUrl(href(fallback, path))} />
    </>
  );
}

const GOOGLE_FONTS =
  'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;700;800&family=IBM+Plex+Mono:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&display=swap';

// FLOGVIT familie-prefs (portal/PREFS.md). Blokkerende inline-lesing av
// `fv-prefs`-cookien så <html lang> + data-fv-theme settes FØR første paint —
// ingen flash. Holdes ordrett lik PREFS.md.
const PREFS_READ_SNIPPET = `<script>
  try {
    var m = document.cookie.match(/(?:^|;\\s*)fv-prefs=([^;]+)/);
    var p = m ? JSON.parse(decodeURIComponent(m[1])) : {};
    var d = document.documentElement;
    if (p.theme === 'light' || p.theme === 'dark') d.dataset.fvTheme = p.theme;
  } catch (e) {}
</script>`;

// Leserens tekststørrelse (#271), lagt på FØR første paint så siden ikke
// hopper når JS-en kommer: `bible-settings.fontSize` i localStorage →
// html[data-text-size], som styles.css gjør om til rotstørrelsen. Holdes i takt
// med public/js/text-size.js, som følger endringer etterpå. «Levende tegninger»
// (live.css) av i innstillingene settes her av samme grunn: html[data-motion].
export const TEXT_SIZE_SNIPPET = `<script>
  try {
    var s = JSON.parse(localStorage.getItem('bible-settings') || '{}') || {}, z = s.fontSize, d = document.documentElement;
    if (z === 'small' || z === 'large') d.dataset.textSize = z;
    if (s.liveDrawings === false) d.dataset.motion = 'off';
  } catch (e) {}
</script>`;

// Produktvelgeren leser portalens liste (src/lib/family-menu.json er en KOPI av
// portal/design/family-menu.json, #142). Lista sto skrevet av her, og drev fra
// de ti andre flatene fordi ingenting sammenlignet dem. Prikkfargene kommer fra
// samme fil, som custom properties på prikken — ikke fra en liste i CSS-en.
export const FAMILY_MENU = familyMenu as FamilyMenu;
export const SELF_PRODUCT = 'bible';

export interface FamilyMenu {
  home: { href: string };
  // status 'coming' = vises uten lenke, med «snart»-merket. accent er
  // portalens CSS-variabelnavn; prikken farges av dot.light/dot.dark.
  products: { name: string; href?: string; status?: 'coming'; accent: string; dot: { light: string; dark: string }; locales?: string[]; category: string }[];
  // Menyens kategorier (flogvit-com#481), i rekkefølge. Etiketten er DATA på
  // alle språkene, ikke en nøkkel i ordboka.
  categories: { id: string; label: Partial<Record<Locale, string>> & { en: string } }[];
  // label er en nøkkel i portalens chrome-i18n; her rendres chrome.accountItem.
  account: { href: string; label: string };
}

export function FlogvitMenu({ t, locale }: { t: Translator; locale: Locale }) {
  return (
    <span class="wordmark">
      <details class="fvmenu">
        <summary class="fvmenu-summary" aria-label={t('chrome.menuAria')}>
          {/* «F.bible» where the whole name would push the header to a second line (#470). */}
          <span>F<span class="fvmenu-rest">LOGVIT</span></span>
          <svg class="fvmenu-caret" viewBox="0 0 8 6" width="8" height="6" aria-hidden="true">
            <path
              d="M1 1.5l3 3 3-3"
              fill="none"
              stroke="currentColor"
              stroke-width="1.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </summary>
        <nav class="fvmenu-panel" aria-label={t('chrome.menuAria')}>
          <a class="fvmenu-item" href={FAMILY_MENU.home.href}>
            <span class="fvmenu-wm">
              <span class="fvmenu-b">FLOGVIT</span>
              <span class="fvmenu-dot">.</span>
            </span>
          </a>
          {/* One <details> per category (flogvit-com#481, portal/SETTINGS.md):
              bibel's own category stands open, a category with no product in
              this language is left out. An entry with `locales` is shown only
              in those languages (flogvit-com#335). */}
          {menuCategories(locale).map((k) => (
            <details class="fv-kat" data-fv-kat={k.id} open={k.id === SELF_CATEGORY}>
              <summary class="fv-kat-sum">
                {k.label[locale] ?? k.label.en}
                <svg class="fv-kat-caret" viewBox="0 0 8 6" width="8" height="6" aria-hidden="true">
                  <path d="M1 1.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </summary>
              <div class="fv-kat-liste">{k.products.map((p) => menuRow(p, t))}</div>
            </details>
          ))}
          {/* Uniform familie-oppføring (portal/STYLE.md): globale innstillinger
              — konto, språk — nås fra samme plass i alle produktene. */}
          <a class="fvmenu-item fvmenu-kontoitem" href={FAMILY_MENU.account.href}>
            {t('chrome.accountItem')}
          </a>
        </nav>
        {/* Tema (og øvrige prefs) bor på innstillinger-siden — FLOGVIT-menyen
            er kun for produktbytte (portal/SETTINGS.md). */}
      </details>
      <a class="fvmenu-product" href={lhref('/')} aria-label={t('chrome.homeAria')}>
        <span class="fvmenu-productDot">.</span>bible
      </a>
    </span>
  );
}

type MenuProduct = FamilyMenu['products'][number];

const SELF_CATEGORY = FAMILY_MENU.products.find((p) => p.name === SELF_PRODUCT)?.category;

function menuCategories(locale: Locale) {
  return FAMILY_MENU.categories
    .map((k) => ({ ...k, products: FAMILY_MENU.products.filter((p) => p.category === k.id && (!p.locales || p.locales.includes(locale))) }))
    .filter((k) => k.products.length > 0);
}

function menuRow(p: MenuProduct, t: Translator) {
  const self = p.name === SELF_PRODUCT;
  const wm = (
    <span class="fvmenu-wm">
      <span class="fvmenu-b">FLOGVIT</span>
      <span class="fvmenu-dot" style={`--fv-dot:${p.dot.light};--fv-dot-dark:${p.dot.dark}`}>.</span>
      <span class="fvmenu-prod">{p.name}</span>
    </span>
  );
  if (p.status === 'coming' || !p.href) {
    return (
      <span class="fvmenu-item soon">
        {wm}
        <span class="fvmenu-chip">{t('chrome.soon')}</span>
      </span>
    );
  }
  return (
    <a class="fvmenu-item" href={self ? lhref('/') : p.href} aria-current={self ? 'true' : undefined}>
      {wm}
    </a>
  );
}

/** The menu, in one order on every screen (#353, #394). On a phone all of it is on one screen, below the Bible itself. */
const menuGroups = (t: Translator): { label: string; links: { href: string; label: string; book?: number }[] }[] => [
  {
    label: t('menu.lookUp'),
    links: [
      { href: '/personer', book: PAGE_BOOK.persons, label: t('nav.persons') },
      { href: '/temaer', book: PAGE_BOOK.themes, label: t('nav.themes') },
      ...(WORDS_LOCALES.includes(currentLocale()) ? [{ href: WORDS_PATH, book: PAGE_BOOK.words, label: t('rd.keyWords') }] : []),
      { href: '/historier', book: PAGE_BOOK.stories, label: t('nav.stories') },
      { href: '/tidslinje', book: PAGE_BOOK.timeline, label: t('nav.timeline') },
      { href: '/kart', book: PAGE_BOOK.map, label: t('fig.map') },
      { href: INSIDE_PATH, book: PAGE_BOOK.inside, label: t('inside.title') },
      { href: '/profetier', book: PAGE_BOOK.prophecies, label: t('nav.prophecies') },
      { href: '/paralleller', book: PAGE_BOOK.parallels, label: t('menu.parallels') },
      { href: '/dager', book: PAGE_BOOK.churchYear, label: t('nav.days') },
      { href: '/tall', book: PAGE_BOOK.numbers, label: t('nav.numbers') },
      { href: '/statistikk', book: PAGE_BOOK.statistics, label: t('nav.statistics') },
      ...(CONFESSIONS_LOCALES.includes(currentLocale()) ? [{ href: CONFESSIONS_PATH, book: PAGE_BOOK.confessions, label: t('conf.name') }] : []),
      { href: '/manuskripter/katalog', book: PAGE_BOOK.catalog, label: t('pub.catalog') },
    ],
  },
  {
    label: t('nav.mine'),
    links: [
      { href: '/mine-vers', book: PAGE_BOOK.myVerses, label: t('nav.myVerses') },
      { href: '/lesekart', book: PAGE_BOOK.readingMap, label: t('nav.readingMap') },
      { href: '/leseplan', book: PAGE_BOOK.plans, label: t('home.readingPlans') },
      { href: '/manuskripter', book: PAGE_BOOK.manuscripts, label: t('nav.manuscripts') },
    ],
  },
  {
    label: t('menu.site'),
    links: [
      { href: '/oversettelser', label: t('nav.translations') },
      { href: '/innstillinger', label: t('chrome.settings') },
      { href: '/offline', label: t('nav.offline') },
      { href: '/om', label: t('menu.help') },
      { href: '/bidra', label: t('contrib.title') },
      { href: '/changes', label: t('foot.changes') },
    ],
  },
];

// Konto-chip (portal/SETTINGS.md): obligatorisk, server-synlig innloggings-
// inngang rett før tannhjulet. Bibel kjenner sesjonen server-side (fv-session
// via konto), så innlogget tilstand rendres direkte — ingen «hidden-til-JS».
// Utlogget: «Logg inn». Innlogget: visningsnavn/e-post (+ plus-merke).
function AccountChip({ t }: { t: Translator }) {
  // Request-konteksten hentes fra AsyncLocalStorage (contextStorage-middleware
  // i app.ts), så vi slipper å tre user gjennom hvert Layout-kall.
  let user: AppEnv['Variables']['user'] = null;
  try {
    user = getContext<AppEnv>().var.user;
  } catch {
    user = null; // rendret utenfor request-kontekst (f.eks. test) → utlogget
  }
  if (!user) {
    // «Logg inn» kommer tilbake til siden den ble trykket på (konto#62).
    return (
      <a class="account-chip" href={loginUrlHere()} aria-label={t('chrome.login')}>
        {/* A narrow phone has room for the sign, not the words: the label says them. */}
        <Icon name="user" size={20} />
        <span class="account-chip-login">{t('chrome.login')}</span>
      </a>
    );
  }
  const name = user.displayName || user.email;
  return (
    // Navnet er det SYNLIGE: navnet og «plus» (WCAG 2.5.3, #163). Den gamle
    // aria-labelen «Konto: <navn>» var norsk på alle åtte språk og utelot
    // plus-merket leseren ser.
    // data-csrf: konto's token for this session, which a prefs write to the
    // account must carry (public/js/prefs.js, #182). The page is never cached
    // for a logged-in reader (page-cache.ts).
    <a class="account-chip account-chip-in" href={ACCOUNT_URL} title={user.email} data-csrf={user.csrf}>
      {/* On a phone the first letter stands for the name, and «+» for plus (#470). */}
      <span class="account-chip-letter" aria-hidden="true">{[...name][0]?.toUpperCase()}</span>
      <span class="account-chip-name">{name}</span>
      {user.plus && !user.onlyPass && <span class="account-chip-plus">plus</span>}
    </a>
  );
}

function Header({ t, locale }: { t: Translator; locale: Locale }) {
  return (
    <header class="site-header">
      <div class="site-header-inner">
        <FlogvitMenu t={t} locale={locale} />

        {/* Hurtigsøk — åpner CommandPalette (øy, ISSUES.md #11). Uten JS
            faller den tilbake til søkesiden.
            Navnet er den SYNLIGE etiketten, ikke en egen aria-label (WCAG
            2.5.3, #163): den som styrer med tale sier det hun ser. På mobil
            er etiketten skjult visuelt, men står fortsatt som knappens navn;
            hurtigtast-merket er pynt for øyet og holdes utenfor navnet. */}
        <form class="cmdk-form" action="/sok" method="get">
          <button type="submit" class="cmdk-trigger" id="cmdk-trigger">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            <span class="cmdk-label">{t('chrome.searchPlaceholder')}</span>
            <kbd class="cmdk-kbd" id="cmdk-kbd" aria-hidden="true">
              Ctrl K
            </kbd>
          </button>
        </form>

        <nav class="site-nav" aria-label={t('chrome.mainNavAria')}>
          {menuGroups(t).map((g) => (
            <details class="nav-dd">
              <summary class="nav-link nav-dd-trigger">
                {g.label}
                <span class="nav-dd-arrow" aria-hidden="true">
                  ▾
                </span>
              </summary>
              <div class="nav-dd-menu">
                {g.links.map((l) => (
                  <a href={lhref(l.href)} class="nav-dd-link">
                    {l.label}
                  </a>
                ))}
              </div>
            </details>
          ))}
          {/* In «Mitt» as well: under a menu nobody finds where to write (#581). Only where there is room. */}
          <a href={lhref('/manuskripter')} class="nav-link nav-wide">{t('nav.manuscripts')}</a>
        </nav>

        {/* Tema bor på innstillinger-siden (portal/SETTINGS.md) — ikke som eget
            header-ikon (2026-07-22). */}

        {/* Kontroll-klyngen holdes sammen som ÉN flex-enhet (#50). Headeren
            bryter til to rader når teksten er stor, og uten grupperingen falt
            hamburgeren ned alene til venstre mens resten ble stående igjen —
            det så ut som en løs knapp under «Logg inn». Nå bryter chip,
            tannhjul og hamburger samlet, høyrestilt. Rekkefølgen innad er
            fortsatt konto-chip → tannhjul (portal/SETTINGS.md). */}
        <div class="header-controls">
          {/* Konto-chip: fast plass rett før tannhjulet (portal/SETTINGS.md). */}
          <AccountChip t={t} />

          <a href={lhref('/innstillinger')} class="icon-btn" aria-label={t('chrome.settings')} title={t('chrome.settings')}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.3 17l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7 4.3l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
          </a>

          {/* Mobilmeny: <details> så den virker uten JS. */}
          <details class="mobile-menu">
            <summary class="icon-btn mobile-menu-btn" aria-label={t('chrome.menu')}>
              <span class="hamburger" aria-hidden="true" />
            </summary>
            <nav class="mobile-panel" aria-label={t('chrome.mainNavAria')}>
              {/* cmdk.js opens the search here; without it the link does. */}
              <a href={lhref('/sok')} class="menu-search" data-cmdk-open>
                <Icon name="search" size={18} />
                {t('chrome.searchPlaceholder')}
              </a>
              <a href={lhref('/')} class="menu-read">
                {t('menu.read')}
                <span class="menu-books" aria-hidden="true">
                  {booksData.map((b) => <span class={`book-mark book-${b.id}`} />)}
                </span>
              </a>
              {menuGroups(t).map((g) => (
                <section>
                  <h2 class="menu-title">{g.label}</h2>
                  <ul class={g.links[0]!.book ? 'menu-links menu-tiles' : 'menu-links'}>
                    {g.links.map((l) => (
                      <li>
                        <a href={lhref(l.href)}>
                          {l.book && <Cover book={l.book} />}
                          <span>{l.label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

function Footer({ t, locale }: { t: Translator; locale: Locale }) {
  return (
    <footer class="site-footer">
      <div class="site-footer-inner">
        {/* Produkt-tillegg (valgfritt) — over den faste raden (portal/FOOTER.md). */}
        <nav class="site-footer-nav" aria-label={t('chrome.footerNavAria')}>
          <a href={lhref('/')}>{t('foot.home')}</a>
          <a href={lhref('/om')}>{t('foot.about')}</a>
          <a href={lhref('/om#hjelp')}>{t('foot.help')}</a>
          <a href={lhref('/innstillinger')}>{t('chrome.settings')}</a>
          <a href="https://flogvit.com/konto/">{t('foot.account')}</a>
          <a href={lhref('/offline')}>{t('foot.offline')}</a>
          <a href={lhref('/changes')}>{t('foot.changes')}</a>
          <a href={lhref('/mcp')}>{t('foot.mcp')}</a>
        </nav>

        {/* Fast legal-rad (portal/FOOTER.md): FLOGVIT.bible · Vilkår · Personvern ·
            Tilgjengelighet · Konto · © år. Ingen Refusjon — bibel tar ikke
            betaling. Tilgjengelighet er flatas EGEN erklæring, med fellesdelens
            lenketekst (portal/TILGJENGELIGHET.md, #163). */}
        <div class="site-footer-legal">
          {/* Merke + lenker er ÉN gruppe, så copyright-en er den eneste andre
              flex-posten i raden. Da kan `space-between` holde den til høyre så
              lenge den deler linje — og gi den venstrekanten når den brekkes
              ned på egen linje (#93), uten et px-brekkpunkt som ikke kjenner
              leserens tekststørrelse. */}
          <div class="site-footer-legal-main">
            <span class="fv-wordmark">
              <a class="fv-brand" href="https://flogvit.com" aria-label={t('chrome.menuAria')}>
                FLOGVIT
              </a>
              <a class="fv-product" href={lhref('/')} aria-label={t('chrome.homeAria')}>
                <span class="fv-dot">.</span>bible
              </a>
            </span>
            <nav class="site-footer-legalnav" aria-label={t('chrome.legalAria')}>
              <a href="https://flogvit.com/vilkar">{t('foot.terms')}</a>
              <a href="https://flogvit.com/personvern">{t('foot.privacy')}</a>
              <a href={lhref(STI)}>{lenketekst(locale)}</a>
              <a href="https://flogvit.com/konto/">{t('foot.account')}</a>
            </nav>
          </div>
          <p class="site-footer-note">© {new Date().getFullYear()} FLOGVIT</p>
        </div>
      </div>
    </footer>
  );
}

export interface LayoutProps {
  /** UI-locale — styrer prefiks, ordbok og <html lang>. IKKE innholdsspråk eller bibelutgave. */
  locale: Locale;
  /** Sti UTEN språkprefiks — grunnlaget for hreflang-klyngen. */
  path: string;
  /**
   * Locale-ene siden faktisk FINNES på. Utelatt = alle åtte, som er sant for
   * alt annet enn sider bygget på innhold som mangler språk (#45). Bruk
   * `localesWithContent()` (lib/lang.ts) framfor å skrive lista i en rute —
   * den utleder settet av samme fallback-kjede som spørringen.
   */
  locales?: readonly Locale[];
  title: string;
  description?: string;
  children?: Child;
  /** Ekstra JS-øyer som lastes (stier under /js/). chrome.js lastes alltid. */
  scripts?: string[];
  /** Ekstra side-CSS (stier under /css/). styles.css lastes alltid. */
  styles?: string[];
  /** Absolutt kanonisk URL for siden (SEO). */
  canonical?: string;
  /**
   * Hold siden ute av søkeindeksen (`noindex,follow`).
   *
   * Brukes på flater der URL-en bærer BRUKERENS tekst — søkeresultater (#41).
   * En slik side reflekterte vilkårlig tekst inn i `<title>` og svarte 200, og
   * det er nettopp mønsteret forgiftningssonder leter etter: de vil ha vår
   * autoritet til å rangere sin egen reklame. Canonical peker query-løst, men
   * canonical er et HINT — `noindex` er et direktiv.
   *
   * `follow` beholdes med vilje: lenkene ut til kapitler og vers skal fortsatt
   * gi crawl-verdi.
   */
  noindex?: boolean;
  /**
   * Delekortet siden skal vise når noen deler lenken (#68).
   *
   * Utelatt = det GENERISKE kortet, og det er ikke en mangel: en rute uten noe
   * bedre skal aldri bli uten kort. Kapittelsiden sender sitt eget, fordi det
   * er kapittellenkene folk deler — se `lib/share-card.ts`.
   */
  shareCard?: ShareCard;
  /**
   * Gi siden HEADERENS bredde framfor lesebredden `--maxw` (#78).
   *
   * `--maxw` er en spaltebredde: den finnes for at én tekstkolonne ikke skal
   * bli for lang å følge. En side som selv DELER bredden på flere deler —
   * kapittelsidas innholdsfortegnelse, tekst og studiepanel — får taket til å
   * treffe feil del, og tekstdelen betaler for alle tre. Utelatt = `--maxw`,
   * som er riktig for alt som er én spalte.
   */
  wide?: boolean;
  /**
   * The book whose cover and colour the page has: the book of a chapter, or the
   * one that stands for the page (`PAGE_BOOK` in lib/covers.ts). Left out, the paper stays
   * as it is: settings, account, help and the manuscript editor.
   */
  book?: Cloth;
  /** The band at the top (`Band` in cover.tsx), in the full width of the page. */
  band?: Child;
}

/**
 * «Ny versjon er lagt ut» (flogvit-com#339, portal/VERSJON.md): bygget siden
 * ble rendret fra, og skriptet som spør `/versjon.json` om det som serveres nå.
 * Én komponent, så sider med eget `<head>` (`/api/docs`) bærer det samme.
 * Skriptet er en KOPI av portalens fil — `test/ny-versjon.test.ts` feller når
 * den avviker. Klassisk `defer`, ikke modul: den har ingen import.
 */
export function VersionHead() {
  return (
    <>
      <meta name="fv-versjon" content={buildId()} data-url="/versjon.json" />
      <script src={assetUrl('/js/ny-versjon.js')} defer />
      {/* «Ekte besøk» (portal/BESOK.md): sier fra til /stats at et menneske
          leste siden. Caddy svarer selv på /fv-besok; SW-en slipper POST forbi. */}
      <script src={assetUrl('/js/fv-besok.js')} defer />
    </>
  );
}

/** The module scripts of a page, as paths: those every page has, then its own. */
export const pageScripts = (own: readonly string[] = []) =>
  ['chrome.js', 'shortcuts.js', 'plus.js', 'sync.js', 'cmdk.js', 'pwa.js', ...own].map((s) => `/js/${s}`);

/** Fullt HTML-dokument med familie-chromen. */
export function Layout(props: LayoutProps) {
  const t = makeT(props.locale);
  const desc = props.description ?? t('chrome.searchPlaceholder');
  const card = props.shareCard ?? shareCard();
  const scripts = pageScripts(props.scripts);
  return (
    <>
      {raw('<!DOCTYPE html>')}
      <html lang={props.locale} class={props.book ? `in-book ${clothClass(props.book)}` : undefined}>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          {raw(PREFS_READ_SNIPPET)}
          {raw(TEXT_SIZE_SNIPPET)}
          {/* Before every module script and `modulepreload`: some browsers take no map after the first (#375). */}
          {raw(`<script type="importmap">${importMap(scripts)}</script>`)}
          <title>{props.title}</title>
          <meta name="description" content={desc} />
          {props.noindex && <meta name="robots" content="noindex,follow" />}
          <meta name="author" content="FLOGVIT" />
          <meta property="og:locale" content={ogLocale(props.locale)} />
          {/* Delekortet (#65). Uten `og:image` blir en delt lenke et kort med
              bare tittel og beskrivelse — og hullet er usynlig fra flata selv,
              for siden svarer 200 og ser riktig ut.

              Det står her, i SIDEMALEN, som standard for alle sider: legges
              det per rute, mangler det på den ruta noen legger til i morgen.

              `twitter:image` er bevisst utelatt — X faller tilbake på
              `og:image`, så taggen ville vært duplisering med to steder å
              glemme å oppdatere. */}
          <meta property="og:image" content={card.url} />
          <meta property="og:image:width" content={String(card.width)} />
          <meta property="og:image:height" content={String(card.height)} />
          <meta property="og:image:alt" content={card.alt ?? t('chrome.shareCardAlt')} />
          <meta name="twitter:card" content="summary_large_image" />
          {/* Absolutt OG prosentkodet (#80) — se `lib/site-url.ts`. En rute som
              sender sin egen canonical bygger den med samme `absoluteUrl()`;
              `published-url-encoding.test.ts` krever at opphavet bare settes
              sammen med en sti DER. */}
          <link rel="canonical" href={props.canonical ?? absoluteUrl(href(props.locale, props.path))} />
          <HrefLang path={props.path} locales={props.locales} />
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="icon" href="/favicon.ico" sizes="any" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
          <link rel="manifest" href="/manifest.json" />
          <meta name="theme-color" content="#7a4a21" />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
          <link rel="stylesheet" href={GOOGLE_FONTS} />
          <link rel="stylesheet" href={assetUrl('/styles.css')} />
          <link rel="stylesheet" href={assetUrl('/css/covers.css')} />
          <link rel="stylesheet" href={assetUrl('/css/live.css')} />
          <link rel="stylesheet" href={assetUrl('/css/shortcuts.css')} />
          <link rel="stylesheet" href={assetUrl('/css/cmdk.css')} />
          {(props.styles ?? []).map((s) => (
            <link rel="stylesheet" href={assetUrl(`/css/${s}`)} />
          ))}
          <link rel="stylesheet" href={assetUrl('/css/states.css')} />
          <VersionHead />
        </head>
        {/* Strenger øyer som finnes på HVER side trenger (plus-CTA-en). Uten
            dem var CTA-en norsk på alle åtte språk — samme hull som #33: en
            klient-øy bygger DOM selv og står utenfor ordboka. */}
        <body data-strings={islandStrings(tCtx(), islandKeysFor(props.scripts ?? []))}>
          <a class="skip-link" href="#innhold">
            {tCtx()('common.skipToContent')}
          </a>
          <Header t={t} locale={props.locale} />
          <main id="innhold">
            {props.band}
            <div class={`site-main${props.wide ? ' site-main-wide' : ''}`}>{props.children}</div>
          </main>
          <Footer t={t} locale={props.locale} />
          {scripts.map((path) => (
            <script type="module" src={assetUrl(path)} />
          ))}
        </body>
      </html>
    </>
  );
}
