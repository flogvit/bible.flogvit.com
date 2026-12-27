# Database, lastvern og minne

Detaljene bak «Drift» i `CLAUDE.md` (#316). Sakene står i skill `db-avbrudd`, skill `lastvern` og skill `minne`.

## Database: budsjett og avbrudd — skill `db-avbrudd`
- **#107 Retry-budsjettet er FORESPØRSELENS** (`withRetryBudget`, montert ytterst
  i `app.ts`); skript utenfor et scope får sitt eget per kall, og
  versjonssjekken i mikrocachen har budsjett null. `DB_RETRY_BUDGET_MS` leses per
  kall. `DB_CONNECT_TIMEOUT` er urørt til noen har målt i prod.
- **#108 Et DB-avbrudd er 503 + `Retry-After`, en defekt er 500**
  (`app.onError`, klassifisert med `isConnectionError()`); svaret er ren tekst
  (JSON under `/api/`). `/robots.txt` skal fortsatt svare 200.
- **#109, #123 Ruter som fanger sitt eget kast logger med `loggFeil()` og svarer
  med `internFeil()`** (`routes/api/util.ts`); `ensureBooks()` laster bok-cachen
  på nytt framfor å stå tom ut containerens levetid.

## Lastvern (anonyme sidevisninger)

`src/lib/page-cache.ts` er både mikrocache OG lastavvisning (#4, #14): anonyme
GET-HTML-sider caches, og render over semafor-taket får utløpt cache-innhold
(stale) eller 503 + `Retry-After: 30` etter kort kø. Innloggede går alltid
utenom. Env: `RENDER_MAX_CONCURRENT` (6), `RENDER_QUEUE_MAX` (samme tall som
taket), `RENDER_QUEUE_WAIT_MS` (3000), `RENDER_MAX_SEARCHES` (2),
`PAGE_CACHE_TTL_MS` (1 time), `PAGE_CACHE_VERSION_CHECK_MS` (30 s) og
`DB_POOL_MAX` (default 5 — sett den etter hva databasen din tåler; en for liten
pool var nettopp det som ga 502 under samtidighet).

**Taket beskytter RESPONSTIDEN, ikke bare mot kollaps (#19).** 24 samtidige
render på én delt vCPU betyr at hver enkelt tar 24× så lang tid: natt til
2026-07-29 svarte vanlige kapittelsider på 8–29 sekunder mens semaforen «holdt».
Riktig utfall under overlast er raske 503-er til noen få, ikke 20-sekunders svar
til alle. Standarden er derfor lav og skal MÅLES, ikke gjettes oppover.

### Køen, avsenderen og crawlerne — skill `lastvern`
- **#19 Køen er like lang som taket**, og plassen går til den FERSKESTE (LIFO);
  er køen full, svarer forespørselen straks. TTL-en er en time med invalidering
  på `db_meta.sync_version`.
- **#332, #382 En leser går foran en skraper.** Leser = cookie som heter `fv-…`,
  eller en adresse som har hentet CSS, JS eller `/versjon.json` det siste døgnet;
  ALDRI nettleserstrengen og aldri `Referer` alene (skraperen sender en av våre). Alle andre får høyst to
  tredeler av plassene, og lesere går først i køen; er den full, tar de plassen
  til den eldste som ikke er leser.
- **#126, #332 Én avsender får høyst `RENDER_MAX_PER_SENDER`** (halve taket)
  plasser, render og kø til sammen, og høyst `RENDER_SENDER_BURST` (600) sider på
  rad og `RENDER_SENDER_PER_SECOND` (0,5) over tid. Over det: **429** +
  `Retry-After`; 503 betyr at siden som helhet er full. Lesere og andre på samme
  adresse telles hver for seg; avsenderen er HØYRE ledd i X-Forwarded-For.
- **#382 Søkene har egne plasser** (`/sok`, `RENDER_MAX_SEARCHES`) med egen kø ved
  siden av sidenes, og ingen av dem tar den andres. Hver avsender telles for seg i
  hver, men farten er felles. Søkene deler ÉN av `DB_POOL_MAX`-forbindelsene
  (`onSearchConnection()` i `db.ts`), og sidene har resten: Bun deler spørsmålene ut
  på rundgang, også til en opptatt forbindelse, så et tregt søk i samme pool sinker
  sider mens andre forbindelser er ledige.
- **#382 Det et søk fant, huskes** (`rememberedSearch()`, `SEARCH_CACHE_MAX_BYTES`
  8 MB), så neste side, testamente og bok ikke leser utgaven på nytt.
- **#382 Ordlista over kommentarene** (`commentary-index.ts`, ~7 MB pluss ordene,
  bare i webserveren) sier hvilke seksjoner et ord KAN stå i; SQL-en avgjør. Den
  lages i bakgrunnen av det første søket etter oppstart og import, og til da leses
  teksten som før. Endres `word-match.ts` eller tabellenes collation, må `fold()`
  følge med: `test/commentary-index.test.ts` prøver hvert bokstavpar mot basen.
- **#332 En side som ligger i cachen, svares aldri med et nei:** den utløpte
  serveres med en gang når det ikke er plass, avsenderen er over sitt, eller
  renderen gir 5xx. Samtidige spørsmål om samme side deler én render. Sider med
  query har en fjerdedel av cachen for seg selv og låner resten når den er ledig.
- **#332 De vanlige kapittelsidene ligger på disk** (`chapter-pages.ts`): 1 189
  kapitler × 8 språk, uten query, valgt utgave eller sesjon. En side som er laget,
  svares derfra uten renderplass. Pakket er den 21 kB, alle 9 512 ca. 194 MB, i
  containerens egen `/tmp`; minnet holder bare lista, så en ny prosess begynner på
  nytt. Siden gjelder for den `sync_version` den ble laget for. Andre sanger eller filmer på
  kapittelet, eller et døgn, gjør den moden for ny render, men den serveres til den
  er laget. **Får kapittelsiden en ny kilde som verken importen eller koden eier,
  hører den i `mediaOn()`** — ellers står den gamle siden i et døgn.
- **#332 Sidene lages i bakgrunnen** (`fillChapterPages()`, bare i produksjon): én om
  gangen, bare når ingen andre rendrer, med tre ganger så lang pause. Hvor mange som
  er laget: `page-cache/chapterPages` i `/api/minne` (9 512 er alle). Står tallet
  stille lavere, les loggen: `[chapter-pages]` er disken, resten er sidene selv.
- **#332 Det siden viser uansett oversettelse, ligger i `content-cache.ts`**
  (`remembered()`, zstd-pakket, `CONTENT_CACHE_MAX_BYTES` 32 MB), per kapittel og
  språk. Bare det IMPORTEN skriver hører hjemme der: den tømmes med sidecachen.
- **#64, #95, #96 Taket verner RENDEREN:** en sti med punktum (`NOT_A_PAGE`) går
  utenom; katalogmonteringene (`STATIC_MOUNTS`, med og uten skråstrek) svarer 404
  uten HTML og uten omvei. Ingen siderute får punktum i stien.
- **#60 En URL med query er en handling:** `relFor(path)` gir `nofollow`,
  og kapittelsiden lister aldri en adresse per vers eller per utgave: versnumrene
  og utgavevalget er knapper i GET-skjemaer (`ChoiceForm`, #332,
  `test/chapter-choices.test.ts`), robots.txt forbyr QUERYEN
  (`Disallow: /*?vers=`, aldri stien), `?q=` er bevisst utelatt, `noindex` på
  `/bidra?…`. robots.txt kommer fra `seoRoutes`.
- **#86, #150 `Crawl-delay` per navngitt aktør** (`CRAWL_DELAYS`: PerplexityBot,
  ClaudeBot) — en navngitt gruppe ERSTATTER `*`, så `group()` gjentar hvert
  forbud. Ingen blokkering; det neste håndtaket (Caddy) er Vegards valg.

### Minne og kapasitet — skill `minne`
- **#105 Mikrocachen lagrer kroppen som byte** (`Uint8Array`), så budsjettet er
  et minnebudsjett; `PAGE_CACHE_MAX_BYTES`/`…_ENTRY_BYTES` er env-styrte.
- **#106 Mappinglista bygges av KATALOGEN** uten å åpne filene (54 MB RSS spart).
- **#110 Live-settet står stille; det som vokser er allokator-høyvann.**
  `heapGulv` i `/api/minne` er tallet å følge. Gettere som leste hele tabeller
  sjekker råraden med `bookMentionTest()` før de parser, og `persons.ref_books` holder blobben
  tilbake (`IF(...)`, ikke `WHERE`, så språkvalget står).
- **#19 Profilér før du skrur på tak.** Mappingfiler går gjennom `mappingFile()`
  — **kall aldri `loadUkvnMapping` direkte**; per-vers-data hentes PER KAPITTEL.
- **#104 Et svar større enn heapen strømmes**, én fil om gangen, utenom fil-cachen.
- **Minnesonder kjøres i et EGET PROGRAM** (`bun test` deler prosess), med
  `await Bun.sleep(25)` mellom samlingene.
