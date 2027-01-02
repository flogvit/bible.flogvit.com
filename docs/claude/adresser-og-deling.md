# Manuskripter, publiserte adresser og delekortet

Detaljene bak «Adresser og deling» i `CLAUDE.md` (#316). Sakene står i skill `manuskripter`, skill `publiserte-adresser` og skill `delekort`.

## Manuskripter: deling og åpen katalog (#15) — skill `manuskripter`

Runbooken for review er `REVIEW.md`.
- **`/delt/<token>` er en capability-URL:** tokenet lages på serveren, ett levende
  per manuskript (ny lenke trekker tilbake den gamle), nøkkelen er sync-item-id-en.
  Ukjent, tilbaketrukket og slettet gir samme 404; siden er `NEVER_CACHED`,
  `private, no-store` og `noindex`. Å DELE er plus, å LESE er gratis.
- **Katalogen er manuelt reviewet**, og teksten FRYSES ved innsending; sletting
  virker likevel (alle spørringer JOIN-er levende `sync_items`). Adressen er
  tittel-slug + seks tilfeldige tegn. Rapporter skjuler ingenting av seg selv.
  Hele katalogen er `NEVER_CACHED`. `catalog.tsx` monteres FØR `user.tsx`.
- **What is out and what was sent in last are two tables (#658).** `published_texts` is the
  catalogue, and everything a reader sees comes from it: the pages, the searches, the open API, the
  reports. `devotional_publications` is what was sent in last, with its status. A new text of
  something that is out waits beside it, takes its place when it is approved, and leaves it there when
  it is turned down; `isOut` tells the author and the apps. `approved`/`rejected` are about what was
  sent in, `kept`/`removed` about what is out. The review shows what is changed (`text-changes.ts`).
  `smoke-notify.sh` in the server repository and `dashboard/` read both tables: change them too.
- **Katalogen har et åpent API (#433)** som appene leser: `/api/publications/catalog`
  og `/catalog/:slug`. Forfatteren er en tilfeldig nøkkel (`publication_authors`),
  aldri bruker-ID-en. Eieren godkjenner på `/manuskripter/gjennomgang`
  (`REVIEWER_EMAILS`), og en godkjenning gjelder teksten siden viste: er den
  sendt inn på nytt, svarer `/decide` 409. Appene stoler på at 404 med
  `not_found` betyr trukket tilbake; svar aldri det ved en feil.
- **The catalogue has two shelves (#571):** manuscripts, and reading plans under
  `/manuskripter/katalog/leseplaner`, below the same address so that `NEVER_CACHED` covers both.
  `data_type` says which. A plan is kept as the JSON of `sharedPlan()`
  and read with `planIn()`; the review API gives it in words (`planAsText`). The open API is
  manuscripts only. A copy of somebody else's plan cannot be published.
- **The catalogue opens in the language of the reader (#686).** `?sprak=en` is another, `?sprak=alle` all
  of them. Bokmål and Nynorsk are one (`readWith()`), a text that does not say its language is always with,
  and with nothing in the reader's language all of it is there. So each entry has a page that is indexed
  under its own language. A search says how many there are beyond the language, and leads there.
- **The catalogue can be searched (#647)**: `?q=&bok=&sprak=&side=`, never indexed. What an entry
  is found by (`language`, `books`, `words`) is worked out from the text by `foundBy()` in
  `src/lib/publication-search.ts` when it is approved; change that function ⇒ set `words = NULL` in
  `published_texts` in a migration, and `addFoundBy()` makes them again. The main search asks at every search and keeps
  nothing of it, and `clearPageCache()` runs when an entry is approved, taken down, withdrawn or
  deleted by its author (`sourceDeleted()` from the sync): what is gone is gone there too.
- **Et tak på en liste er en oppføring ingen finner (#75, #81):** katalogen
  pagineres på STI (`/side/N`, total sortering med `slug ASC`, 404 forbi siste
  side), review-køen på ARGUMENT (`kø 2`), og CLI-en skriver `total`. CLI-en er
  en egen søm og testes som underprosess; et feilkonfigurert token stopper høylytt.

## Publiserte adresser — skill `publiserte-adresser`
- **#80 `absoluteUrl()` (`src/lib/site-url.ts`) er eneste vei til en absolutt
  adresse** og prosentkoder den; `SITE` eksporteres ikke. Ikke kod i
  `toUrlSlug()` (dobbelkoding, #42).
- **#84 Kortstien er ASCII-ren** (`cardBookSlug()` translittererer), ruta tar
  imot begge formene, og under `/og/` svares det aldri som en side (`avkortet()`,
  catch-all SIST).
- **#118, #152 En adresse klienten har SKADET (mojibake latin-1/windows-1252, `?`)
  301-er til den publiserte** (`src/lib/skadet-adresse.ts`), bare ved EKSAKT treff;
  den gjetter aldri. Verifiseringen i prod er tidsavgrenset til utrullingen og
  krever at aktøren er sett etterpå — «umålt er ikke grønt».

## Delekortet — skill `delekort`
- **#65 Kortet står i SIDEMALEN** (`layout.tsx`, `src/lib/share-card.ts`):
  absolutt `og:image` med mål 1200x630, alt-tekst gjennom ordboka,
  `twitter:card` = `summary_large_image`. Kilden er `assets/og/card.html`
  (runbook `assets/og/README.md`).
- **#478 Vandringen har sitt eget kort**, ett per språk; se `vandring.md`. Stedene man går inn i
  (#621) har ett hver, uten ord i bildet, så det er det samme på alle språk.
- **#66, #87 Bildet til objektlagring** med `bun scripts/upload-og-card.ts`
  (`sjekk` måler den publiserte adressen; skriptet oppretter ALDRI bøtta).
  `DELEKORT` er én sannhet med prosjekt, bøtte, region og nøkkel; filnavnet
  byttes når MOTIVET endres. `OG_IMAGE_URL` er midlertidig.
- **#68 Kapittelkortet settes sammen per forespørsel** (`src/lib/og-card.ts`,
  ~10 ms, ingen Chrome i prod); renderen nekter framfor å tegne et halvt kort.
  `COPY assets/og/generated` i Dockerfilen er en del av det. `/og/` er ikke
  forbudt i robots.txt.

## In a search result (#502)

`src/lib/meta-text.ts` makes the title and the description a page has in a search
result and in a shared link. Use `metaText()` for every description made from a text
of ours: it takes out codes and markdown and cuts between words, never with `slice()`.

- A chapter's title is the name and the stories that begin there («Johannes 3: Jesus og
  Nikodemus»), or the main theme where no story begins. Only when the texts are written
  in the reader's own language; else the name alone.
- A theme's title is the question («Sorg: hva sier Bibelen?»), by the same rule.
- The themes, people and stories are in the sitemap under the languages they are written
  in (`studyPaths()`), not under those that show them in English.
- The guard is `test/search-presentation.test.ts`.
