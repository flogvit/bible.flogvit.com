# Manuskripter i kapitler (#688)

En bok, en prekenserie eller bibeltimer over flere dager. Hver del er et vanlig manuskript, med egne
versjoner og egen liste over når den er holdt. En samling holder dem bare i rekkefølge.

## Det som lagres, og som appene deler

Synktype `collections`, i nettleseren `bible-collections`:

    { id: 'col-…', kind: 'book' | 'series' | 'study', name, description, parts: [<id på manuskript>], createdAt, updatedAt }

- `id` begynner med `col-`. Ruta `/manuskripter/samling/<id>` krever det, så et manuskript aldri kan ta adressen.
- En del som ikke er her (ikke synket, eller slettet), hoppes over, men blir stående i `parts`. Flytting bevarer plassen dens.
- Et manuskript kan stå i flere samlinger. Da sier `?samling=<id>` hvilken det leses i.
- Hvor leseren er, ligger bare på enheten: `bible-collection-places`.

## Filene

- `public/js/collections.js`: samlingen. `divide-text.js`: en innlimt bok blir til deler (rene funksjoner).
- `collection.js` (siden), `collection-editor.js` (lage og endre), `collection-views.js` (linja over en del, og forrige/neste).
- `src/lib/shared-collection.ts` og `src/views/shared-collection.tsx`: det andre ser, for en lenke og i katalogen.

## Synken

Hele tekster (`large` i `public/js/sync.js`) sendes én og én: bare de med en ny `updatedAt`. Ved full
synk sier nettleseren hva den har (`have`), og serveren svarer `same: true` uten `data`. Derfor må
**hver endring av et manuskript flytte `updatedAt`**, ellers blir den aldri sendt.

## Deling og katalog

- `/delt/<token>` viser innholdet, `/delt/<token>/<n>` del nummer n. Alltid slik det er nå, og bare eierens egne manuskripter.
- I katalogen er en samling én oppføring på samme hylle som manuskriptene (`ON_SHELF` i `publications.ts`). Den fryses ved innsending, som JSON med alle tekstene.
- Et søk går til delen som har ordene (`foundIn()`).
- API-et gir `collection` og `parts`. `content` er alt som én tekst, for en app som ikke kjenner samlinger.
- E-posten om en ny innsending lages i driftsrepoet (`smoke-notify.sh`), som kjenner typen.

## Testene

`test/collections.test.ts` (reglene og oppdelingen) og `test/collection-pages.test.ts` (sidene i Chrome, deling, katalog, synk).
