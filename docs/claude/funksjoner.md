# Contrib, sanger og funksjonene

Detaljene bak «Funksjoner» i `CLAUDE.md` (#316). Sakene står i skill `funksjoner` og skill `kommentarer`.

## Contrib (bruker-innsendte artikler/bøker)

Brukere melder inn verk med versreferanser på `/bidra` (krever konto, IKKE
plus); innsendinger lagres i **brukertabellen** `contrib_submissions` og
reviewes via free-bibles filbaserte skript. Full runbook:
`../free-bible/contrib/README.md` (pull → check → review → export → apply →
import). Nøkkelregler:

- **KVN-regelen:** bidragsyter oppgir kun `raw` + `context_translation`;
  kvnFrom/kvnTo (bit-shift-`encode()`, Esra 3:1 = 15740944 — ALDRI
  `ukvnEncode`) fylles av free-bibles pipeline/reviewer.
- Transport mot DB-en er `scripts/contrib-pull.ts`/`contrib-apply.ts` over
  de token-gatede endepunktene `/api/contrib/pending|apply` —
  `CONTRIB_TOKEN` må ligge i `bibel.env` (prod) / `.env` (dev). Uten env
  finnes ikke endepunktene.
- Godkjente bidrag blir `free-bible/generate/verse_works/<workId>.json`,
  importeres til innholdstabellene `works`/`work_verse_refs`, og vises som
  «Litteratur» i versdetaljen (presise treff) og studium-blokka
  (kapittel-/bok-nivå).

## Sanger fra FLOGVIT.music (#188)

`src/lib/songs.ts` leser `media.flogvit.com/music/index.json` server-side
(10 min cache, `MUSIC_INDEX_TTL_MS`; `MUSIC_INDEX_URL=` slår av). Feil = ingen
sanger, aldri en feilside. Testene kjører uten nett (`test/preload.ts`).
**Sjekk etter en ny sangrunde:** `bun scripts/check-song-tags.ts` — exit 1
navngir hver sang hvis tema/person/historie eller vers bibel ikke har.

## Films and games from FLOGVIT.video and FLOGVIT.games (#402)

`src/lib/films.ts` reads `media.flogvit.com/video/index.json` (bibel-video publishes
it) the way the songs are read: both go through `src/lib/media-index.ts`.
`VIDEO_INDEX_URL=` turns them off. What a film tells is parsed from its Norwegian
reference («1 Mosebok 7,1–8,22; 9,8–17», osnb numbering); a reference that cannot be
parsed drops the film. Shown on chapters, verses and stories. Not on themes and
persons: the index has no tags for them. A film is shown in the page's language, else
English (`nn` and `nb` get each other's first), and not at all otherwise. New films
need no deploy.

## The search finds what people mean (#404)
`src/lib/search-index.ts` holds in memory the names of the passages, stories, persons
and themes, and the words of four editions per language. `src/lib/search-words.ts` says
what a word can stand for, nearest first: itself, another ending, the same meaning, the
same sound, a letter wrong. Sound and spelling are only asked when the word is not there.

- **The names and the words that mean the same are data**: `generate/search_words/` in
  free-bible (how to add one: its `docs/supporting-material.md`). The import keeps one
  document per language in `db_meta` (`search_words/<lang>`), so there is no new table
  and MCP needs no new grant. Out in prod: `deploy-bibel-data.sh db_meta content_hashes`.
- **Exact hits come first and are never fewer.** A verse with another word for it is
  shown at once only when none has the word itself; else it is a choice on the page.
- **No search waits for it.** It is made after start-up, a quarter of one CPU; until
  then, and in MCP, the search finds what it did before. After an import the old one
  answers until the new one is made. A failure is `[search-index] … not made` in the log.
- **A sound key per language** (`SOUNDS`), not MySQL's SOUNDEX, which is English.
- What people search for is not logged.
- A name is found in every language we have the content in (#463), and the hit has the
  title and the address of the reader's language. The names of another language are a
  list of their own (`thingsElsewhere`), asked only when nothing is called that in the
  reader's own: «gift» is not a present in Norwegian, and «barn» no barn. The lists
  (`/personer`, `/historier`, `/tall`) use `namesElsewhere()`. A new content language
  needs nothing. Guard: `test/search-every-language.test.ts`.
- The guard is `test/search-index.test.ts`: every name of every passage in every
  language must be found.

## Funksjoner — skill `funksjoner`
- **Utgavevalget (#182): leserens valg slår språket.** `bible.edition` leses
  ETT sted (`src/lib/edition-choice.ts`); `?bible=` slår det, språket avgjør
  bare uten valg. Utgaven i adressen til et kapittel, fra en lenke eller fra menyen
  der, ER valget fra da av (#634, `keepEditionOfAddress()`), men ikke når leseren går
  tilbake eller laster siden på nytt. Derfor har også standardutgaven navnet sitt i
  menyens knapp. Vakt: `test/edition-by-link.test.ts`. Innlogget er KONTOEN sannheten, også uten plus. Vakter:
  `test/edition-choice.test.ts`, `test/edition-pref.test.ts`.
- **En utgave uten kapittelet (#334) er aldri en 404:** siden viser det leseren får
  uten `?bible=`, og sier hvilken utgave som mangler det. Hvem som har det avgjøres
  av `editionsWithChapter()`, ikke av om det kom rader (`mapChapter()` fyller inn
  osnb). En lenke til et kapittel tar utgaven med bare når den har det: gå gjennom
  `queryTo`, aldri en felles query. Vakt: `test/edition-missing-chapter.test.ts`.
- **Importløypa (#200, #170):** en utgave i `IMPORTED_BIBLES` må ha lisensen
  bekreftet (`license.json` → `verification`) og, utenom `OSNB_NUMBERED`,
  KVN verifisert mot teksten (`textVerification`); ellers ender importen med 1.
  Teksten flyttes til osnb-numre ved import (`src/lib/edition-import.ts`). CC
  BY-kreditten står under teksten og i MCP-svaret. Vakt:
  `test/edition-import.test.ts`. Ny gruppe: `scripts/check-edition-landing.ts` (#216).
  Alt free-bible godkjenner SKAL stå i lista (samme testfil er rød ellers).
- **Strong's (#202):** numrene lagres per ord i `verses.strongs`
  (`src/lib/strongs.ts`), teksten blir ren; et sammenslått eller delt vers mister dem.
- **Lesesporing (#16):** lesing er en HENDELSE (`{ firstAt, lastAt, count, opens,
  verses? }`). Kjernen er `public/js/reading-progress.js`, importert av både klient
  og server. `MERGERS` i `sync.ts` fletter kommutativt; klienten bruker samme
  funksjon. `readTracking: manual` måler INGENTING. Alt er pull; gamification er
  et non-goal. En leseplan er et spørsmål mot kartet (`planCoverage()`).
- **Singletons i sync (#132): fravær er aldri en sletting.** Klienten pusher bare
  det den HAR; serveren avviser `null` over en versjon klienten ikke har sett.
- **En endring på en eldre kopi enn serverens (#155, #370)** legges oppå det
  serveren har: bare det leseren endret, regnet fra kopien hen startet med
  (`public/js/replay-change.js`, `replay-singleton.js`). Klienten gjør det for en
  endring gjort mens en synk er underveis, serveren for en gjort før kallet (ny eller frakoblet enhet), ut fra
  `baseUpdatedAt` + `base` i pushen. La aldri den lokale blobben stå i stedet: den
  sletter det andre enheter har lagret. `updatedAt` er versjonens navn og går bare
  opp; det er klientens eget tall bare når raden er nøyaktig det klienten sendte,
  ellers tar `unanswered` en flettet versjon for klientens egen. Derfor er serverens
  egne tall odde og klientens like (#635). Uten
  `baseUpdatedAt` (gammel `sync.js`, andre API-klienter) vinner nyeste.
- **En importert modul har samme versjon som skriptet som importerer den (#370, #375):**
  `importMap()` i `static-cache.ts` gir `./x.js` sin `?v=`, og kartet står i
  `Layout` før første skript. Uten det svarte service workeren med modulen fra
  forrige besøk, og et skript som trengte noe nytt i den, startet aldri: en krasj
  ingen feillogg på serveren ser. En side med eget `<head>` og et skript som
  importerer, må ha kartet selv. Safari før 16.4 kjenner ikke import maps: skal
  skriptet starte der også første gang, legg en ny eksport i en ny fil.
- **`immutable` gis bare når `v` er hashen av fila som sendes (#380)**, ellers
  blir nytt innhold liggende i et år under en gammel adresse.
- **Offline (#14, #136):** skallet caches PER SPRÅK (`cacheOfflineShell()`), helt
  eller ikke i det hele tatt (#380), nedlastingen går forbi SW-cachen
  (`x-bibel-offline`). Skallet nevner modulene i `modulepreload`: det er bare det
  som står i `href`/`src` en eldre service worker lagrer med versjon.
- **«Ny versjon er lagt ut» (#161):** `public/js/ny-versjon.js` er en byte-kopi av
  portalens — endres i portalen. `sw.js` kaller ikke `skipWaiting()` ved install.
  It asks once more when a field differs from its default in the HTML. **A script
  that puts a saved value in a field, or fills a `<select>`, calls `markSaved([field])`
  (`public/js/saved-fields.js`, #381)**, and again when it has stored a change; never
  with a whole page. A `<select>` in the HTML has `selected` on one option. Guard:
  `test/new-version-unsaved.test.ts`.
- **Mitt (#351):** favoritter, notater, emner og lister er ÉN side
  (`src/routes/pages/mine.tsx`), og de fire gamle adressene viser den med sitt
  valg. `public/js/mine.js` bygger lista for både serveren og `user.js`; endre
  markupen der, ikke to steder. Lagringen er uendret. Et vers i et manuskript er
  `[ref:<norsk referanse>|<etikett>]`, og alene på en linje vises det som verset
  (`views/markdown.tsx` med `quotes`, `renderMarkdown` i `user.js`). En verdi i
  `sync_items.data` kan VÆRE en streng: les den med `parseData()`.
- **Meny, innstillinger og utgaver (#353):** telefonmenyen (`phoneMenu` i
  `layout.tsx`) skal få plass på 390 × 844 på alle åtte språk; en ny lenke må
  altså ta plassen til en annen. Utgavene grupperes ett sted,
  `src/lib/edition-groups.ts`, for velgeren, innstillingene, `/oversettelser` og
  `/offline`. En ny bryter er en rad i `SWITCHES` (`user.tsx`), og leses med
  `settingOn()` i `store.js`. Vakt: `test/menu-settings.test.ts`.
- **Verslister (#133):** `public/js/verse-list.js` eier adresseformen
  (`joh-3-16-18`), som ikke kan byttes.
- **Bibelkommentarer (#269):** skill `kommentarer`.
- **API-dokumentasjonen (#114):** `src/lib/openapi.ts` eier operasjonene (OpenAPI
  3.1, `/api/docs`, vakta); hvert `prove.url` hentes av `test/api-docs.test.ts`.
  An id example must answer 200, never 404 (#373).
  Ny rute ⇒ dokumentert eller rød. Ingen `swagger-ui-dist`, ingen CDN.
- **Topics (#503):** a page that answers what people search for («Losing a child») is a
  theme like the others, so it has the sitemap, the search, the apps and the MCP server.
  `alsoCalled` in its JSON is the words people use («miscarriage», «my baby died»); the
  search matches them as it does a title, and they are not shown. A topic that is painful is
  read by Vegard before it goes out, and is written by hand.
- **The lists (#343):** persons, stories, numbers, timeline, themes and parallels
  open short, and every row still has a way in by links WITHOUT a query
  (`/personer/rolle/<role>`, `/personer/side/<n>`, `/historier/kategori/<part>`,
  `/tidslinje/<period>`). The search is the page itself at `?q=`: `felles.js` puts
  the answer in place of `[data-list-result]`. Rows for persons and stories come from
  `src/lib/study-lists.ts`, never from `getAllPersonsData()` in a route (8 MB per
  request). A new list uses `ListResult`, `LinkRow` and `Pager` in
  `src/views/felles.tsx`. Guard: `test/lists.test.ts`, which crawls to every row.
- **Not everybody in the list is a person (#449):** `kind` on a person (free-bible)
  is `group`, `god`, `angel`, `satan` or `idol`, and a person has none. God and the
  Holy Spirit stand by themselves over the count on `/personer` and are not in it;
  angels and idols are found by `/personer/rolle/engel` and `/avgud`. None of them
  has a role, a period or a lifespan, and the heading of God's page is «What God has
  done», never «Life». Jesus is among the persons. Guard: `test/beings.test.ts`.
- **Longer articles and themes (#457):** `article` on a person (free-bible) is the
  whole story in parts, `[{title, text, verses}]`, for those the Bible tells most
  about. On a phone it stands after the life, on a wide screen under the family. A
  theme has `group`, which part of `/temaer` it stands in, and the text of a part is
  its `description`, with an empty line between paragraphs. Guard:
  `test/persons-pages.test.ts`.
- **The church year (#346):** `/dager` is the only list; `/lesetekster` is a 301 to
  it. `src/lib/church-year.ts` joins `days` (every language) and `reading_texts`
  (Norwegian) by NAME, and the lectionary decides the date in every language. A
  day of the year is `/dager/<id>`, any other date `/lesetekster/<date>`
  (`churchDayPath()`). Name a reading with `readingPlace()`: the stored ranges are
  osmain, not the numbering we show. Guard: `test/church-year.test.ts`.
- **Detail pages (#348):** person, story, theme, number and day share
  `src/views/detail.tsx` (`SongsRow`, `TopicRow`, `Places`, `PassageText`) and
  `public/css/detail.css`. Content first, songs and topics as closed rows at the
  bottom. Verses are read with `src/lib/passages.ts` (one query per chapter) and
  shown with `VerseText`: a text we lack gives no reference. Guard:
  `test/detail-pages.test.ts`.

## The subscription page (#414)

`/abonnement` (`src/routes/pages/subscription.tsx`) says what a subscription gives and
what it costs. It sells the pass for this site alone (`pass:bible`) from the moment konto
has it in `/api/stripe/config` → `checkout.passes.bible`; `src/lib/pass.ts` remembers that
answer for five minutes. Nothing here has to be changed or deployed for it to appear.

- No amount is written in our texts. `src/lib/pris.mjs` is the portal's file, byte for byte.
- The page is in the cache for everybody who is not signed in, so the price follows the
  language of the page and never `Accept-Language`.
- The button posts to the page itself, which opens Stripe's checkout through konto as the
  reader. Back again, the page looks every three seconds until konto has heard from Stripe.
- See that it is for sale:
  `curl -s https://flogvit.com/api/stripe/config | grep -o '"bible":{[^}]*}}'`, and then the
  price on `https://bible.flogvit.com/nb/abonnement`.

## The reader's own translation (#424)

Stored and synced as it was uploaded, in the numbering the reader chose (`mappingId`); the
apps read the same text. `public/js/own-chapter.js` moves it when it is read, with `places`
from `/api/mappings/kvn/:id` (offline: the service worker's copy). Read a chapter of a
`user:` translation with `ownChapter()`, never with `getChapter()`.

- The rule is KVN's: `CrossMapper.places` says where a verse stands, `divideVerse` divides its
  text. The import (`toOsnbNumbering`) and the commentaries use the same, so do not write a
  third. Something wrong is corrected in free-bible.
- `public/js/verse-part.js` is `divideVerse` for the browser, made from KVN. When
  `test/own-chapter.test.ts` says it is old: `bun scripts/build-verse-part.ts`.

## Favoritter og flere vers sammen (#564)

`public/js/favorites.js` eier hva en favoritt er, for alle hjertene (verspanelet, Mine vers og
dagens vers på forsiden). Et avsnitt er samme oppføring som et vers, med `verseEnd` ved siden av
`verse`. **Synk-id-en er fortsatt `<bok>-<kapittel>-<første vers>`**, så appene og gamle sider tar
vare på feltet de ikke kjenner; bytt den aldri. Derfor finnes det én favoritt for hvert første vers.
Et vers inne i et avsnitt har fullt hjerte, og et trykk der tar bort hele avsnittet.

I verspanelet tar leseren neste vers med. Kopier, del, favoritt, liste og manuskript gjelder da
alle; det som handler om ett vers (notat, emner, rader fra serveren), er skjult så lenge.

## Choosing verses by dragging, and the text that is copied (#615)

`public/js/verse-drag.js` chooses, `public/js/verse-cut.js` is the text in the panel, and
`verse-panel.js` owns what is chosen. Guard: `test/verse-drag.test.ts`, with real presses.

- **A drag always gives whole verses.** A part of a verse is made in the panel, where words are
  dragged over or pressed to leave them out. It is no text field: under a reference there are only
  words that stand there. What is left out in the middle becomes « … », and a verse that is gone at
  an end is not in the reference.
- **With a finger a drag scrolls**, so a finger has a handle at each end of what is chosen
  (`.rd-grip`, shown where `any-pointer: coarse`). Shift and a press, and the two buttons, do the
  same for the others.
- **Copy, share and a new manuscript take the text as it was cut** (the manuscript gets it after `#`,
  so no server sees it). Heart, lists and plans are about whole verses: a part of a verse is words in
  one edition, and is not kept.
- Alt and a drag, and a double press, give the browser's own selection, with the reference when it is
  copied (`copyVerseNumbers`). With «verse details» off in the settings every drag is the browser's.
- `public/js/drag.js` follows the pointer for every drag here, and for the rows of a reading plan.

## Reading plans of the reader's own (#569)

`public/js/own-plans.js` keeps them (`bible-reading-plans`, sync type `readingPlans`) in the shape the
server gives ours, so `reading-plan.js` follows both. Made and changed in `plan-editor.js`, read and
followed in `user.js`; the pages are in `src/routes/pages/own-plans.tsx`, registered before
`/leseplan/:planId`.

- **`day` is the name of a day, not its number.** What is read is kept as those names, and two devices put
  them together, so a name taken out comes back. A new day gets a name nobody has had (`addDays`), and
  the number the reader sees is the place in the list (`nr` from `todaysReading`).
- **What is read is never part of the plan**: it is in `readingPlanProgress`, as for ours.
- A place is a chapter, or a passage with `start` and `end`.
- **Choosing verses and putting something in (#582):** `place-picker.js` goes from book to chapter to
  the verses with their text, and `insert-content.js` finds stories, themes, persons, words and the
  other content by name through `GET /api/content?q=` (`content-search.ts`). What is put in stands in
  the text as `[<kind>:<id>|<name>]`. `CONTENT_KINDS` in `content-refs.js` is the one list of the
  kinds, read by the browser and by the server. A new kind goes there, in `content-search.ts` and in
  `CONTENT_KEYS` in `layout.tsx`.
- The fields where the reader only looks for a place are marked with `markSaved()`; otherwise «a new
  version» warns about changes nobody has made.

### Sharing a plan with a link (#570)

`/delt/<token>` and the table `devotional_shares` serve both manuscripts and plans (`shares.ts`).
- **The page shows the plan as it is now, and the one who starts it gets a copy** (`copyPlan`, with
  `from`). Stopping the link stops new readers; the copies stay, and the page says so.
- `sharedPlan()` lets out the name, the description and the days, and only places that exist. Nobody
  sees how far another has read, and a copy cannot be shared on (`mayShare`).
- Following a copy is free. Sharing, and keeping plans of one's own, is part of the pass
  (`onlyCopies` in `plus.js`).

## The time a reader has, and welcome back (#573, #572)

Both are filled in by `public/js/home.js`; the page is the same for everyone.

`src/lib/time-to-read.ts` finds what fits and is behind `/api/time-to-read`. The answer is never
longer than the time, at `WORDS_A_MINUTE` (covers.ts). The order is: today in the plan when it fits,
on from where the reader stopped, something whole. «Something else» goes straight to the last. Whole
is a book, a psalm, or a story of a kind in `TOLD`: laws, lists and prophecies are not given.
The words per verse are in `src/lib/verse-words.ts`. **When osnb is changed, run
`bun scripts/generate-book-words.ts` and `bun scripts/generate-verse-words.ts`**; the test compares them.

Welcome back is for one whose last reading is 21 days old (`AWAY_MS`), counted from the reading
place and from the chapters that are read. It is not shown with `showContinueReading: false` or
`readTracking: manual`, and it is closed for good for that break (`bible-welcome-closed` holds the
time of the last reading). Going on with a plan moves its start date (`resumeAt`), so the first
day not read is today and no day is missed. The sentence about the chapter is the first one of its summary.

## Devotional series (#677)

A series is a reading plan of ours with the category `andakter` (`isSeries()`), in free-bible's
`generate/reading_plans/<language>/<id>.json`. Each reading has `title`, `chapters` with `start` and `end`, `text` and
`prayer`. It has its own shelf on `/leseplan`, and a page for each day, `/leseplan/<id>/dag/<n>`, in the sitemaps
of the languages it is written in. To mark a day read there is to follow the series, and a series goes on where the reader
stopped (`openended`), not by the calendar. `themes` names the theme pages that lead to it.
Some verses are not a chapter, so a series does not count in the reading map.
**A new series:** the three files there, `bun test tests/devotions.test.ts tests/nynorsk.test.ts`, and the import. No code.
