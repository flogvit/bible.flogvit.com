# Review av manuskripter og leseplaner til den åpne katalogen

Runbook for `/manuskripter/katalog` (GitHub #15, del 2) og leseplanene i
`/manuskripter/katalog/leseplaner` (#571). De står i samme kø, på samme side og i samme
skript, og alt under gjelder begge: en leseplan vises med dagene og tekstene utfoldet. Designbegrunnelsen —
hvorfor teksten fryses, hvorfor rapporter ikke skjuler noe — står i `CLAUDE.md`;
her står hvordan jobben gjøres.

Contrib har sin egen runbook (`../free-bible/contrib/README.md`) og er en ANNEN
flate: der er innsendingen data som havner i innholdstabellene. Dette er
brukerens egen tekst, og den blir aldri innholdsdata.

## På telefonen

`https://bible.flogvit.com/nb/manuskripter/gjennomgang`, innlogget med en konto
som står i `REVIEWER_EMAILS` (`server/bibel.env`; deploy-skriptet kopierer
`ADMIN_EMAILS` fra konto når linja mangler). Siden viser hele teksten i det som
venter og det som er rapportert, med «Godkjenn» og «Avvis». Lenken står også
nederst i katalogen når du er innlogget.

E-posten du får når noe er sendt inn eller rapportert (se «Hvordan du får vite at
noen venter»), lenker hit. Sender forfatteren ny tekst mens du har siden åpen,
nekter den å godkjenne teksten du ikke har lest: last den på nytt.

Resten av denne fila gjelder begge veiene; kommandoene er for terminalen.

## Legitimasjonen

For kommandoene er `REVIEW_TOKEN` hele adgangskontrollen. To endepunkter sjekker headeren `x-review-token` mot env-variabelen:

- `GET /api/publications/pending`
- `GET /api/publications/review/<slug>`
- `POST /api/publications/decide`

Uten variabelen i env **finnes ikke endepunktene** (404); feil verdi gir 403.
Verdien er den samme på VM-en (`server/bibel.env`) og hos den som reviewer
(`bibel/.env`, gitignorert). Roteres den, må begge settes samtidig — ellers
svarer prod 403 på hver kommando.

## Kommandoene

Kjøres fra `bibel/`. Tokenet leses fra `.env`, så det trenger ikke stå på linja.

```bash
bun scripts/publications-review.ts                  # køen + rapporterte, side 1
bun scripts/publications-review.ts kø 2             # neste side av begge køene
bun scripts/publications-review.ts vis <slug>       # hele teksten
bun scripts/publications-review.ts godkjenn <slug>
bun scripts/publications-review.ts avvis <slug> "begrunnelse"
bun scripts/publications-review.ts ta-ned <slug> "begrunnelse"   # teksten som står i katalogen
bun scripts/publications-review.ts la-stå <slug>                 # rapportert, men i orden
```

Mot en lokal server: `BIBLE_URL=http://localhost:8080 bun scripts/…`.

Køen viser to lister:

1. **Til vurdering** — venter på svar, eldste først.
2. **Rapportert, men fortsatt publisert** — allerede ute, og noen har reagert.
   Rapporter skjuler ingenting av seg selv, så denne lista er det eneste stedet
   de dukker opp. «Fortsatt publisert» er bokstavelig: har forfatteren slettet
   manuskriptet i mellomtiden, er oppføringen allerede borte for leseren, og da
   faller den ut av denne lista også — du skal ikke bruke tid på en tekst ingen
   kan se.

**Tallet i parentes er HELE køen**, ikke det siden viser. Er det flere enn én
side, står sidetallet i overskriften og skriptet skriver ut kommandoen for neste
side nederst — følg den til den ikke står der lenger, da har du sett alt. Én
side er 50 oppføringer, og begge listene blar med samme sidetall.

**Du trenger ikke se en oppføring i køen for å gjøre noe med den.** `vis`,
`godkjenn` og `avvis` slår opp slugen direkte, så en adresse du har fra
katalogen, fra tavla eller fra forfatteren virker uansett hvilken side den står
på. `vis` oppgir også statusen (til vurdering / publisert / avvist), så du ser
hva du har foran deg når slugen ikke kom fra køen.

Svarer en kommando med `404` eller `403` framfor en liste, er det `REVIEW_TOKEN`
det står på — se «Legitimasjonen» over. Skriptet stopper da høylytt med vilje:
en tom kø og en utilgjengelig kø ser ellers helt like ut.

## Hva du faktisk vurderer

Du leser **hele teksten** (`vis`), ikke utdraget i køen. Utdraget er 100 tegn og
sier ingenting om hva som står lenger nede — det er nettopp der en innsending
som vil noe annet, plasserer det.

Terskelen er lav, men ikke fraværende: dette er andakter og prekener, ikke en
kvalitetskonkurranse. Avvis når teksten er:

- **reklame eller lenkespam** — inkludert en ellers grei andakt som ender i en
  produktlenke;
- **ikke et manuskript** — testinnsendinger, tomme skall, noen få ord;
- **åpenbart kopiert** uten kildeangivelse (søk på en karakteristisk setning);
- **angrep på personer eller grupper.** Teologisk uenighet er ikke det — vi
  publiserer tekster vi selv ville formulert annerledes, det er hele poenget med
  en åpen katalog.

Den redaksjonelle linja er Vegards; lista over er et gulv, ikke en smaksdom.

**Begrunnelsen er obligatorisk ved avvisning** (skriptet nekter uten), fordi den
er det ENESTE svaret forfatteren får. Den vises på hans egen manuskriptside.
Skriv den til ham, ikke til arkivet: «For mye reklame for [x] til at den kan stå
i en åpen katalog» er nyttig; «avvist» er det ikke.

## Hva som skjer etterpå

| Handling | Katalogen | Forfatteren ser |
|---|---|---|
| `godkjenn` | ute umiddelbart (siden er ikke cachet) | «Publisert» + lenke |
| `avvis` | det som venter kommer ikke ut; var det en ny tekst av noe som er ute, blir den godkjente stående | «Ikke godtatt» + begrunnelsen din |
| `ta-ned` | borte umiddelbart, også når en ny tekst venter | begrunnelsen din |
| `la-stå` | uendret, og rapportene er nullstilt | ingenting |
| forfatteren redigerer og publiserer på nytt | den godkjente teksten står til den nye er godkjent | «Til vurdering», og at den forrige står |
| forfatteren trekker | borte umiddelbart, adressen 404-er | ingen oppføring |
| forfatteren sletter manuskriptet | borte, selv om teksten ligger frosset i tabellen — og ut av begge køene dine | — |

Merk raden i midten: **du godkjenner en tekst, ikke en person.** En redigering
går i kø som en ny tekst, og det er med vilje — ellers ville godkjenningen vært en
vaskeritjeneste for hva som helst. Øverst ser du hva som er endret siden teksten som
står i katalogen (`vis` viser det med `-` og `+`), og under står hele den nye.

`avvis` gjelder alltid det som sist ble sendt inn. Er ingenting nytt sendt inn, er det
teksten som er ute, og da tas den ned.

En ny avgjørelse nullstiller rapport-telleren: den gjaldt teksten du nettopp så
på.

## Hvordan du får vite at noen venter

**Du får en e-post** innen et kvarter når noen sender inn et manuskript, med teksten og
lenken til godkjenning i, eller en leseplan, med beskrivelsen og lenken. Sendes det inn på nytt med ny tekst, kommer det en ny, og det
kommer én når en leser rapporterer noe som er publisert. Den sendes av
`smoke-notify.sh` på VM-en (flogvit-com-server#606).

**Tavla teller køen** (`dashboard/`): «venter på deg» på forsiden, og et funn på
`/helse` med antall, alder og en peker hit. Tallet kommer fra prod i samme
ssh-runde som resten av prod-panelet, og oppdateres av `bun run sync`.

Alvoret følger ALDEREN, ikke antallet — én innsending som har ligget i to uker er
verre for den som sendte den inn enn ti fra i går. Etter 14 døgn går funnet fra
notis til advarsel.

Vakt-varslene brukes bevisst IKKE: de har terskelen «varsle bare når noe hos oss
er eksponert», og en rutinekø der ville gjort kanalen verdiløs.

Rapporterte manuskripter som fortsatt står ute telles for seg, som sin egen kø —
de er allerede publisert, så de haster på en annen måte enn de som venter.
