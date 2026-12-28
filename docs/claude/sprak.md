# Språkdimensjonen i innholdet og på flata

Detaljene bak «Språkdimensjon» i `CLAUDE.md` (#316). Sakene om flata står i skill `sprakakse`; kontrakten i kode er `src/lib/lang.ts`.

## Språkdimensjon (innhold)

Alt derivert innhold ligger i basen med en **`language`-kolonne som er del av
unik-nøkkelen**, så flere språk kan ligge side om side. Kontrakten bor i
`src/lib/lang.ts`; les den før du rører språk.

- **Kilde på disk:** `free-bible/generate/<type>/<språk>/`. Importøren *oppdager*
  språk ved å lese katalogene (`contentLanguages()`), så **et nytt språk krever
  ingen kodeendring** — bare en ny katalog. free-bibles `translate.ts` skriver
  nøyaktig denne strukturen (kildespråk `nb` → `<språk>`).
- **To akser, ikke bland dem:** UI-locale (URL-prefiks, der norsk er `no`, se
  `portal/I18N.md`) vs innholdsspråk (`nb`/`nn`/`en`, katalognavn og kolonneverdi).
  Bruk `localeToContentLanguage()` i overgangen.
- **Fallback:** `contentLanguageChain()` — forespurt → nabospråk → **engelsk,
  som er terminalt** (#26, endret fra `nb` 2026-07-29). `nn`→`nb`→`en`, altså
  nabospråk før basespråket. Mangler noe også på engelsk, vises INGENTING
  framfor norsk tekst på en side som ikke er norsk; norsk-spesifikt innhold
  (`important_verses`, `reading_texts`) blir dermed tomt på andre språk, og det
  er riktig. `bible.ts` sin
  `inLanguage()` kjører spørringen per ledd og tar første som gir treff, altså
  fallback per SPØRRING (mangler et innholdsslag språket helt, får leseren hele
  settet på fallback-språket framfor en tom side).
- **Enhver spørring mot en språk-scopet tabell MÅ filtrere på språk.** Uten
  filter plukker den en tilfeldig rad blant språkene. Getterne i `bible.ts`
  defaulter til **`currentContentLanguage()`**, som leser locale fra
  `contextStorage()` — samme mekanisme som `lhref()`. En getter som defaultet
  til et FAST språk gjorde «glemte å sende lang» til et usynlig valg: siden
  rendret fint, bare på feil språk. Det var nøyaktig det som skjedde — kun
  `reading.tsx` sendte språk videre, så alle de andre sidene serverte norsk
  innhold under `/en/` selv om det engelske lå i basen.
- **Skriv aldri rå SQL mot en innholdstabell i en rute.** `/leseplan` gjorde
  det og hadde ikke noe språkfilter i det hele tatt. Bruk getterne.
- **Unntak (med vilje):** `books` har egne språkkolonner;
  `verses`/`word4word` er scopet av `bible` (oversettelses-id, som koder språk);
  `reading_text_refs` arver språk fra forelderraden (surrogat-nøkkel).
- **`content_hashes`** har også `language`, med `nb` som default. Derfor beholder
  eksisterende rader nøkkelen sin, og språknøytralt innhold (kapitler, word4word)
  føres på gulvet — en ny språkkolonne utløser altså ingen full reimport.
- **Migrering:** `ensureSchema()` kjører `runMigrations()` etter CREATE-ene, som
  legger til kolonnen og bytter nøklene idempotent. `CREATE TABLE IF NOT EXISTS`
  treffer bare nye baser, så skjemaendringer på eksisterende tabeller MÅ uttrykkes
  der. Kjør `bun scripts/init-db.ts` for å løfte en base.

### Språkaksen på flata — skill `sprakakse`
- **#45 En side som ikke finnes på et språk annonseres ikke der.** `Layout` tar
  `locales`, utledet av `localesWithContent()`; `x-default` ligger innenfor
  settet. Hreflang-klyngen er NØYAKTIG de locale-ene adressen svarer 200 på
  (invariant 9 i `page-contract.test.ts`, detaljsidene i
  `test/hreflang-detail-pages.test.ts`).
- **#76 Norsk-spesifikt innhold er ingen blindvei:** dagsiden 302-er (ikke 301) til
  språket dagen finnes på, og en tom liste peker videre når SPRÅKET mangler
  innholdet. Menypunktet skjules ikke.
- **#77 Sitemapen har en språkakse:** `LANGUAGE_SCOPED_PATHS` i
  `sitemap-paths.ts`, slått opp per forespørsel; klyngen bygges av samme liste
  som `<loc>`.

**Kryssreferanser vises på alle språk (#438).** En referanse er en adresse, bare forklaringen er tekst. `referencesIn()` i `bible.ts` legger referansene som bare finnes på bokmål til etter språkets egne, uten forklaring; `build-packs.ts` gjør det samme for appene. Regelen bor i `src/lib/references.ts`.
