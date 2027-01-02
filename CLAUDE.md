# Bibel — Bun + Hono (main)

Full omskriving av bibel-appen: Bun + Hono + hono/jsx SSR + vanilla JS-øyer, Bun.sql
(mysql-adapter) mot MySQL. FLOGVITs egen instans kjører på **bible.flogvit.com**.

> Dette repoet inneholder APPEN, ikke hvordan FLOGVIT deployer den. Miljøspesifikke
> skript (VM, registry, env-filer) bor i driftsrepoet vårt og er bevisst holdt utenfor.

## Hvor reglene står

Denne fila bærer REGLENE, kort. Detaljene for ett område står i
`docs/claude/<emne>.md`, pekt på under hvert avsnitt; hele saken bak hver regel —
tallene, vaktenes halvdeler, mutasjonene, hva som ble vraket — står ordrett i en
prosjektskill (`.claude/skills/<navn>/SKILL.md`), nevnt i overskriften. **Les
detaljfila og skillen før du endrer noe på det området.** Testreglene står i
`test/CLAUDE.md`, layout- og CSS-reglene i `public/CLAUDE.md`; begge lastes når
du jobber i katalogen. Fila holdes under 20 000 tegn av
`test/claude-md-storrelse.test.ts` (#164, #316): ny detalj hører i
`docs/claude/`, ny historie i en skill, aldri med `@`-import.

## Endringslogg — `RELEASE.md`

`RELEASE.md` er en lesbar logg over hva som faktisk kom ut til brukerne, på
**engelsk**, med fire kategorier: `New features`, `Polish`, `Bug fixes`,
`Behind the scenes`. Nyeste post øverst, datert — ingen versjonsnummer.

**Den skrives som en del av deploy, aldri etterpå.** Rangen er
`git log $(git describe --tags --abbrev=0)..HEAD` — deploy-taggen er ankeret.
Kuratér: les diffene og skriv hva brukeren *ser*, ikke commit-emnene. De fleste
commitene i en runde hører hjemme i én ærlig linje under `Behind the scenes`.

Hele sekvensen (rekkefølge, tagging, hva som skjer ved feilet deploy) står under
«deploy <navn>» i driftsrepoets README.

## Kommandoer
```bash
bun run oppsett        # fersk klone/arbeidstre: stager kvn + bun install
bun run dev            # utviklingsserver (--watch)
bun test               # tester
bun run typecheck      # tsc --noEmit
bun scripts/init-db.ts        # opprett skjema
bun scripts/import-bible.ts   # importer innhold fra ../free-bible/generate/ (inkrementell, --full for alt)
bun scripts/generate-verse-counts.ts  # regenerer src/lib/verse-counts.ts fra DB
bun scripts/enrich-story-references.ts # berik historier i free-bible med evangelieparalleller
```

## Oppsett — skill `kvn-staging`
- **`bun run oppsett`** i en fersk klone eller et nytt arbeidstre; `bun install`
  ALENE er ikke nok (`@free-bible/kvn` stages fra `../free-bible/kvn` av
  `scripts/kvn-staging.ts`, som eier hvitlista og stripper pakkas
  devDependencies, #62, #112). Eneste runtime-avhengighet er `hono` + kvn.
- `.env` (gitignort) med `DB_PORT=3326`: lokal DBngin «generic», delt av alle
  produkter. Prod: `DB_HOST`/`DB_PORT`/`DB_USER`/`DB_PASSWORD`/`DB_NAME`.
- Lokal innlogging uten DB: konto med in-memory store på port 3020.

Les `docs/claude/oppsett.md` før du endrer stagingen, `bun.lock` eller oppsettet.

## Innholdsoppdatering — skill `importert-innhold`, skill `personadresser`
Bibeldata er DERIVERT: `bun scripts/init-db.ts` og `bun scripts/import-bible.ts`
mot basen, aldri i imaget, og bare import-eide tabeller røres. **Sett
`FREE_BIBLE_DIR` eksplisitt** fra et arbeidstre. Ryddingen kjører fra
`ensureSchema()` (hver deploy) og fra importen, løfter sync-versjonen og
rapporterer det den kaster. **Kast aldri innhold vi HAR for å bli kvitt en
adresse vi ikke har.** Ingen rad peker på et vers eller en person som ikke finnes
(#46, #61); en adresse rettes bare ved EKSAKT treff, den gjetter aldri. En
offentlig URL bærer aldri en auto_increment-id (#40), og API-et deler ut
adressen som `id`. Bibel-ID-ene er `osnb`/`osnn`; gamle ID-er utenfra går gjennom
`normalizeBibleId()`, og ved utrulling går kode FØR data. **`bibel.flogvit.no` er
frosset på branch `bibel-no`**: lukk aldri en .no-sak fra `main` (#98).

Les `docs/claude/importert-innhold.md` før du endrer importen, `schema.ts`,
verse-refs/person-refs, bibel-ID-ene eller kilden.

## Språkdimensjon — skill `sprakakse`
Innholdet har en `language`-kolonne i unik-nøkkelen; et nytt språk er bare en ny
katalog i `free-bible/generate/<type>/<språk>/`. UI-locale og innholdsspråk er to
akser (`localeToContentLanguage()`). Et valgt språk går foran adressen (#452,
`docs/claude/innstillinger.md`). Fallback er `contentLanguageChain()`, med
engelsk som terminalt ledd (#26). **Enhver spørring mot en språk-scopet tabell
MÅ filtrere på språk** — bruk getterne i `bible.ts`, aldri rå SQL i en rute.
Skjemaendringer på eksisterende tabeller går i `runMigrations()`. En side som
ikke finnes på et språk annonseres ikke der (#45, #76, #77).

Les `docs/claude/sprak.md` før du rører språk, en getter, hreflang eller sitemapen.

## Funksjoner — skill `funksjoner`, skill `kommentarer`
Contrib (`/bidra`, runbook `../free-bible/contrib/README.md`; kvnFrom/kvnTo fylles
av pipelinen, ALDRI `ukvnEncode`), sanger fra FLOGVIT.music (#188, sjekk med
`bun scripts/check-song-tags.ts`), utgavevalget (#182: leserens valg slår
språket), importløypa for utgaver (#200, #170: lisens og KVN bekreftet, ellers
exit 1), Strong's (#202), lesesporing (#16), sync-singletons (#132: fravær er
aldri en sletting), offline (#14, #136), «Ny versjon» (#161), verslister (#133),
kommentarer (#269) og API-dokumentasjonen (#114: ny rute ⇒ dokumentert eller rød).

Les `docs/claude/funksjoner.md` før du endrer noen av dem, og
`docs/claude/vandring.md` før du endrer vandringen gjennom tiden (`/tidslinje/vandring`)
eller «Se historien» på historiesidene og i kapitlene,
skill `vandringshistorie` og `docs/claude/vandring-historier.md` når et stopp der skal få en historie,
eller en lignelse eller et mirakel skal kunne ses,
`docs/claude/holy-week.md` før du endrer påskeuka (`/paaskeuka`),
`docs/claude/go-inside.md` før du endrer stedene leseren går inn i (`/rom-for-rom`),
`docs/claude/jerusalem.md` før du endrer Jerusalem gjennom tidene (`/jerusalem`),
`docs/claude/book-road.md` før du endrer «Slik kom boka til deg» (`/boka-til-deg`, #623: alt som sies, har en kilde leseren kan åpne),
og `docs/claude/samtidige.md` før du endrer `/tidslinje/samtidige`,
`docs/claude/manuskript-editor.md` før du endrer editoren for manuskripter (#581),
`docs/claude/manuskriptsamlinger.md` før du endrer bøker og serier av manuskripter eller synken av dem (#688),
`docs/claude/ordartikler.md` før du endrer ordartiklene (`/viktige-ord`, #614),
`docs/claude/bekjennelser.md` før du endrer bekjennelsesskriftene (`/bekjennelser`, #668),
og `docs/claude/hvordan-har-du-det.md` før du endrer «Hvordan har du det?» (#523: det leseren velger, sendes aldri).

Innholdspakkene til appene (`flogvit-com-bibel-app`, #406) bygges av
`scripts/build-packs.ts`: ny innholdstabell ⇒ i en pakke eller i `NOT_IN_PACKS`.
Les `docs/claude/app-pakker.md` før du endrer `packs.ts`, `search-fold.ts` eller
en innholdstabell.

## Adresser og deling — skill `manuskripter`, skill `publiserte-adresser`, skill `delekort`
`/delt/<token>` er en capability-URL og katalogen er manuelt reviewet (#15,
runbook `REVIEW.md`); et tak på en liste er en oppføring ingen finner (#75, #81).
**`absoluteUrl()` er eneste vei til en absolutt adresse** (#80); kortstien er
ASCII-ren (#84); en skadet adresse 301-er bare ved eksakt treff (#118, #152).
Delekortet står i sidemalen (#65), bildet i objektlagring (#66, #87), og
kapittelkortet settes sammen per forespørsel (#68).

Les `docs/claude/adresser-og-deling.md` før du endrer `/delt`, katalogen,
`site-url.ts`, `og:`-taggene eller kortene.

## Innstillingene — `docs/claude/innstillinger.md`
Hvert valg vises i prøven eller i den ekte siden ved siden av før leseren går
derfra, og ingen leser i den rammen. Les fila før du legger til et valg.

## Drift — skill `db-avbrudd`, skill `lastvern`, skill `minne`
Retry-budsjettet er forespørselens (#107); et DB-avbrudd er 503 + `Retry-After`,
en defekt 500 (#108); ruter som fanger eget kast bruker `loggFeil()`/`internFeil()`
(#109, #123). `src/lib/page-cache.ts` er mikrocache OG lastavvisning for anonyme
sider (#4, #14): **taket beskytter responstiden** (#19), køen er like lang som
taket, én avsender får høyst halve (#126), en leser går foran en skraper og en
side i cachen svares aldri med et nei (#332), søkene har egne plasser (#382), de
vanlige kapittelsidene ligger på disk og lages i bakgrunnen (#332), stier med punktum går utenom
(#64, #95, #96), en URL med query er en handling (#60), og `Crawl-delay` settes
per aktør (#86, #150). Profilér før du skrur på tak; kall aldri
`loadUkvnMapping` direkte (#19), og minnebudsjettet er i byte
(#104, #105, #106, #110).

Les `docs/claude/drift.md` før du endrer `page-cache.ts`, retry, robots.txt,
minnebudsjettet eller gettere som leser hele tabeller.

## MCP-serveren — `mcp/` (#127)
`mcp.bible.flogvit.com/mcp`: egen pakke og eget image, men leser basen gjennom
getterne i `src/lib/`. **Endrer du en getter, kjør `cd mcp && bun run test`
også.** Egen db-bruker med SELECT på `CONTENT_TABLES`; en ny innholdstabell krever
nye grants i prod. Nytt verktøy ⇒ ny rad i `TOOL_ROWS`. CLI-en `flogvit-bible`
(#129) er en tynn klient av serveren.

Les `docs/claude/mcp.md` før du endrer `mcp/`, `cli/` eller en getter MCP bruker.

## Tilgjengelighet (#163) — runbook i `test/CLAUDE.md`

`/<lang>/tilgjengelighet` er FLOGVITs felles erklæring (`portal/TILGJENGELIGHET.md`).
`src/lib/tilgjengelighet.ts` og `test/tilgjengelighet-sjekk.ts` er KOPIER av
portalen — rediger dem aldri her. Bibels data: `src/lib/tilgjengelighet-erklaering.ts`.
Porten er `test/tilgjengelighet.test.ts`; hva rødt betyr og hva du gjør med det
står i `test/CLAUDE.md` → «Tilgjengelighet».

## Testene

Kjør `bun test` og `bun run typecheck` før du ruller ut. FLOGVITs eget
deploy-skript gjør dette automatisk og avbryter ved rødt. Fire nivåer: ren
logikk, sidekontrakten (`page-contract.test.ts`, en sveip over `PAGES` i
`test/pages.ts` — **ny side ⇒ legg den i `PAGES`**), klient-øyene i happy-dom, og
layout i ekte Chrome. **Verifiser nye vakter ved å gjeninnføre feilen de skal
fange.** Resten — DB-tester, tidsavbrudd, lastvern i tester, Chrome-sandkassen
(#85, #74, #72) — står i `test/CLAUDE.md`.

## Layout — `public/CLAUDE.md`

Leseren bruker 133–150 % tekst fra telefonens tilgjengelighetsinnstillinger;
sidezoom er ikke det samme. Reglene står i `public/CLAUDE.md`:
**#50** ingen side bredere enn skjermen (`min-width: 0`, gulv i `rem`, `nowrap`
bare på atomære verdier); **#70** mål på det språket som er mest utsatt;
**#55** toppen av skjermen har ÉN eier på mobil; **#78** en layout får headerens
bredde (`wide`); **#90** lag får eksplisitt `z-index`; **#340** forsidens bøker er `<details>`;
**#91** adressen bærer versrekka (`public/js/verse-hash.js`); **#93** en brekket
linje eier ikke høyrekanten; **#94** studiepanelet er en kolonne eller ett trykk unna, ved
samme brekkpunkt; **#390** hver side har fargen til en bok (`docs/claude/farge-og-omslag.md`).

En ny historie, kirkedag, hendelse, profeti, parallell eller ordartikkel får bilde med én linje: les
`docs/claude/historiebilder.md`.

## Lenker og tekst — skill `i18n-vakter`
- **Alle interne lenker bruker `lhref(path)`** (#18), i øyene `localeHref(path)`;
  unntak `/js/`, `/css/`, `/api/` og statiske filer.
- **Tekst som skal oversettes, går gjennom ordboka** (`t()`, `tCtx()`, `tEnum()`);
  øyene får strengene via `islandStrings()`/`readStrings()` og
  `CHROME_ISLAND_KEYS`/`PAGE_ISLAND_KEYS` (#33).
- **Ingen norsk tekst på en ikke-norsk side** (#23, #43); unntak bare `lang="nb"`/
  `lang="nn"` og `data-proper-names`. Boknavn vises med `bookName()` (#69).
- Vaktene er strukturelle, ikke språklige: `page-contract.test.ts`,
  `island-strings.test.ts`, `island-links.test.ts`.

Les `docs/claude/i18n.md` før du endrer lenker, ordbøkene, øyene eller språkvaktene.

## Regler
- Minimal deps: innebygd/web-standard fremfor npm-pakker. Aldri React/Express/ORM-er.
- Bibeldata er derivert og regenererbar — aldri inn i Docker-imaget; import kjøres separat mot DB-en.
- **Issues spores KUN på GitHub** (`flogvit/bible.flogvit.com`; main er .com-appen). Som i resten av flogvit.com-produktene. Omskrivingens
  historikk (#1–#18) lå i ISSUES.md — slettet 2026-07-22, se git-historikken ved behov.
