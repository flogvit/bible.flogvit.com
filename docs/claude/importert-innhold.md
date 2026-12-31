# Innholdsoppdatering, importert innhold og bibel-ID-er

Detaljene bak «Innholdsoppdatering» i `CLAUDE.md` (#316). Sakene står ordrett i skill `importert-innhold` og skill `personadresser`.

## Innholdsoppdatering

Bibeldata er DERIVERT og regenererbart — det ligger aldri i imaget, og importeres
separat mot databasen:

```bash
bun scripts/init-db.ts        # opprett/løft skjema
bun scripts/import-bible.ts   # importer innhold fra free-bible (inkrementell, --full for alt)
```

Kun import-eide innholdstabeller røres — aldri brukertabeller. Kilden resolveres via
`FREE_BIBLE_DIR` (default: søsterkatalogen `free-bible`).

> Hvordan FLOGVIT ruller dette ut til sin egen prod er miljøspesifikt og bor i
> driftsrepoet, ikke her.

### Importert innhold — skill `importert-innhold`

Felles for alle: en rydding kjøres fra `ensureSchema()` (altså **hver deploy**,
som rydder prod) OG fra slutten av importen, teller som en endring (løfter
sync-versjonen, ellers serverer mikrocachen det døde i en time), og importen
RAPPORTERER alltid det den kaster. **Kast aldri innhold vi HAR for å bli kvitt en
adresse vi ikke har.**

- **#46 Ingen rad peker på et vers som ikke finnes.** `src/lib/verse-refs.ts` eier
  tabellene; sannheten er `verses` med `bible = 'osnb'`; dødt startvers slettes,
  sluttvers forbi kapittelslutten klippes (`pruneDanglingRefs()`). Også adresser
  inne i JSON-blobber (`persons`, `stories` …), med `JSON_ADDRESS_KEYS`. Vakt:
  `test/verse-integrity.test.ts`. Rotårsaken er free-bible#26.
- **#172 A row whose parent is gone goes with it.** `CHILD_TABLES` in `verse-refs.ts`:
  the pruning for #46 deleted two prophecies (Mal 4) and left their fulfilments. A new
  table with a row number, a text key to a parent and a language goes in the list. A
  parent table with nothing in a language deletes nothing. Guard: `verse-integrity.test.ts`.
- **#73 En blokk lover ikke et skriftsted den ikke leverer.** En hendelse uten
  vers er en rad uten lenke og uten referanse, skjules IKKE, og seksjonen
  rendres bare når den har hendelser. Vakt: `test/key-event-promise.test.ts`.
- **#58 En innholdstabell hvis KILDEKATALOG er borte rapporteres, ryddes ikke
  automatisk** (en feilsatt `FREE_BIBLE_DIR` ville tømt basen). Mangler hele
  kildetreet, avslutter importen med 1. **Sett `FREE_BIBLE_DIR` eksplisitt når du
  importerer fra et arbeidstre.** En fjernet side svarer 410 (`REMOVED_PAGES`,
  `GonePage`), og tabellen droppes av `dropRemovedTables()`.
- **Kapittelantall har ÉN sannhet: `books-data.ts`** (#46, bifunn). Hebraisk
  versifisering (Joel 4, Malaki 3); `syncBookChapters()` holder `books.chapters` i
  takt ved hver deploy.
- **An event on one timeline never takes the place of one on another.** The Bible's,
  the world's and the books' are written apart in free-bible and use the same ids.
  `timelineEventId()` (`src/lib/timeline.ts`) says whose an id is, `9.david-goliath` and
  `world.rome-founded`; the Bible's keep theirs, for they are addresses. The import
  INSERTs, never REPLACEs, and reports an id that one timeline has used twice. Kept in
  another way ⇒ raise `TIMELINE_IMPORT_RULES`, or nothing is read again. Guard:
  `test/timeline.test.ts`.
- **#92 En lesning som krysser et kapittelskille** oversettes ved endene og fylles
  mot `verse-counts.ts` (`src/lib/reading-ref.ts`); etiketten bygges av VERSENE
  (`formatVerseRefLabel()`), aldri av markupen med `@mapping`.
- **#325 Every reading shows the verses its address names.** `repairReadingRefs()`
  (every deploy) rewrites rows that differ from what the address gives today; the
  verse part (`67:1b`) follows the address through osmain. Guard:
  `test/reading-ref-verses.test.ts`.
- **#100 En nummerering vi ikke har gir null, ikke et ENOENT-kast** — kastet felte
  `init-db` og dermed hele deployen. Reparasjonen rapporterer det den lot stå.
- **#111 En fiks som bare finnes på ÉN disk er ikke levert.**
  `test/upushet-arbeid.test.ts` krever at hver lokal gren (unntatt `smie/*`,
  `testsmie/*`) og hver commit-SHA dokumentasjonen peker på finnes på en remote.
- **#40 En offentlig URL bærer ALDRI en auto_increment-id** — importen
  renummererer. Lesedager adresseres av datoen; gamle id-er 301-er så lenge raden
  finnes. Ny detaljside: adresser den med noe kilden eier (dato, slug).

### Personer, rad-id-er og historie-slugs — skill `personadresser`
- **#61 Ingen rad peker på en person som ikke finnes.** `src/lib/person-refs.ts`
  (`PERSON_REF_KEYS`) og sannheten `persons.name` gjennom `contentLanguageChain`.
  Kan adressen RETTES (`PERSON_ID_ALIASES`, `normalizePersonId()` ø→o, æ→ae, å→a,
  alltid med EKSAKT treff), rettes den; ellers faller lenka og navnet blir stående.
  **Den gjetter aldri** (`josef` er ingen av de elleve `josef-*`).
- **Begge personflatene** (`/personer/:personId` og `/api/persons/:id`) honorerer
  aliasene og ø/æ/å-formen med 301 og bærer queryen over. Samme adresse, samme svar.
- **API-et deler ut ADRESSEN som `id`, aldri rad-id-en** (`src/lib/api-ids.ts`,
  `withApiId()` kaster når adressen mangler). Vakt: `test/api-id-graph.test.ts`.
- **#153 En historie med ny slug fra korrekturen 301-er fra den gamle**
  (`src/lib/story-slug-aliases.ts`, begge flatene, oppslag ETTER basen).
- **`bibel.flogvit.no` er frosset på branch `bibel-no` og får IKKE fikser fra
  `main`.** Lukk aldri en sak meldt på .no fra en commit på `main`: a fault on .no
  is fixed on a branch from `bibel-no`, merged there, and rolled out from there.
  Its person ids have their own rule, `src/lib/person-ids.ts` on that branch
  (#151): the ids and the people there are not the ones here. Utrulling av .no:
  `prod-tiltak/rull-ut-bibel-no.sh` (#304) bygger fra en egen klone av
  `origin/bibel-no`, så checkouten blir stående på `main`. Set its `GRUNNLAG` to the
  commit on `bibel-no` and let `svarer_riktig` ask for what the fix mends; the
  work queue runs it when the change to it is on `main`. Ask prod through its
  `hent`, never with curl's `--retry`: there a 404 exits 0 on macOS (#377).

### Bibel-ID-er: `osnb`/`osnn` (omdøpt fra `osnb2`/`osnn1` 2026-07-26)

free-bible omdøpte de to norske grunntekstene. ID-en er ikke bare en streng i
koden — den ligger i `verses.bible`, `word4word.bible`, `bible_editions.id`,
`user_bibles.mapping_id`, som prefiks i
`content_hashes.content_key` (`osnb-1-1`), og i brukerens synkede innstillinger.

- **Basen migreres** av `renameBibleIds()` i `schema.ts` (idempotent, kjøres av
  `ensureSchema`). `UPDATE IGNORE` + `DELETE`: finnes målraden alt, er den nye
  autoritativ.
- **De gamle ID-ene lever videre utenfor basen** — i bokmerker, delte lenker og
  eldre klienters localStorage. Alt som kommer utenfra går derfor gjennom
  `normalizeBibleId()` (`bible.ts`); `public/js/sync.js` migrerer den lokale
  cachen tilsvarende. **Ikke fjern aliasene** uten å vite at ingen lenker igjen.
- **Rekkefølge ved utrulling:** kode FØR data. Skjemamigreringen og
  ID-renamingen må kjøre før restart; ruller du data først, får basen nye ID-er
  mens gammel kode spør etter de gamle → blank side.

### KILDE: pass på riktig free-bible
Import leser `$FREE_BIBLE_DIR` (default: `flogvit.com/free-bible`, som er en **symlink**
→ det ekte `../free-bible`-repoet). Historisk felle: `flogvit.com/free-bible` var en
egen, stale klon — standard-importen leste da feil data og rapporterte «0 endringer».
Symlinken fikser dette; sett `FREE_BIBLE_DIR` eksplisitt om du er i tvil.

## Nynorsk comes step by step (#467)
free-bible translates the supporting material from bokmål (`docs/nynorsk.md` there). A list
is read in one language, so the import fills what `nn` does not have with the file from `nb`
(`filled()` and `fileIn()` in `scripts/import-utils.ts`), and says how many. It is for
people, themes, stories, numbers, days and plans. What is kept per chapter needs nothing: the
page falls back by itself. Guard: `test/import-filled.test.ts`.

## Lydbok per kapittel (#587)

`bibles_raw/<utgave>/audio.json` i free-bible sier hvor en utgave leses høyt: `url` er
hele lydboka, `chapters` har én lenke per kapittel (`"43-3"`). Importen legger den i
`bible_editions.audio`, og kapittelsiden viser lenka bare når den utgaven vises
(`getChapterAudio()`). En ny utgave med lydbok trenger bare fila. `bibel2026` er
CC BY-NC-ND: teksten endres aldri hos oss, og den kan ikke brukes i noe som koster penger.
