# Layout og CSS i bibel

<!-- Flyttet ordrett fra rotas CLAUDE.md (#164). Lastes når en økt jobber i public/. Reglene gjelder også markup i src/views. Sakene bak dem står ordrett i docs/claude/ (#372). -->

## Ingen side skal være bredere enn skjermen (#50)

Leseren skrur opp tekststørrelsen i TELEFONENS tilgjengelighetsinnstillinger
(Android: «Tekstskalering», 133–150 %). Det er ikke sidezoom: sidezoom
forstørrer alt proporsjonalt og går alltid bra, mens tekstskalering
multipliserer BARE skriftstørrelsen. Bokser, `min-width`, `padding` og
grid-spor står stille i px, og innholdet vokser ut av kassa. Ti av ti målte
sider ble bredere enn skjermen, verst kapittelsiden med +26 %; `/innstillinger`
var 503 px på en 390 px-skjerm allerede ved 100 %.

- **`min-width: 0` på alt** (`styles.css`, helt øverst). Grid- og flex-barn har
  `min-width: auto` — «aldri smalere enn min-content» — og det gulvet vokser med
  teksten. Det er hovedmekanismen: den ene regelen tok lesesiden fra 493 til
  404 px. `<fieldset>` er dekket av samme regel: den arver `min-width:
  min-content` fra nettleserens EGEN standardstil, og det var hele forklaringen
  på /innstillinger.
- **Gulv i `rem`, aldri i px.** `minmax(min(7.5rem, 100%), 1fr)`, ikke
  `minmax(120px, 1fr)`. `min(…, 100%)` hindrer at gulvet er bredere enn sporet;
  `rem` gjør at gulvet FØLGER teksten, så rutenettet går til én kolonne når det
  må. Alle tolv rutenettene i CSS-en er lagt om.
- **`nowrap` bare på ATOMÆRE verdier** — et årstall, en dato. En kategori er en
  frase: «The Resurrection and Exaltation of the Messiah» er 252 px alene, og da
  hjelper ingen radbryting. Norsk skjulte dette; vakta kjører basespråket
  engelsk og avslørte det.
- **Rader med tittel + meta bryter** (`flex-wrap: wrap`), også chrome-headeren.
  Wordmark og konto-chip SKAL være `nowrap` og `flex-shrink: 0` — en avkortet
  merkevare hjelper ingen — så det er rada som må gi etter. WCAG 1.4.10 sier
  nettopp at innhold skal flyte om framfor å scrolles sidelengs.
- **Ingen magisk høyde.** Mobilpanelet lå på `position: fixed; top: 3.25rem`,
  altså headerens høyde ved 100 % tekst. Det tallet er feil i samme øyeblikk
  rada brytes — altså nøyaktig i tilfellet dette handler om. Panelet er nå
  forankret til headeren med `position: absolute; top: 100%`.
- **En tabell scroller SELV** framfor å gjøre siden bred: pakk den i en
  `overflow-x: auto`-wrapper, slik `.stat-table-wrap` alltid har gjort.
- **Lange ord brytes** (`overflow-wrap`) i brødtekst. En URL i en `<p>` på /om
  satte gulvet for hele siden.

**Vakta er `test/mobile-layout.test.ts`**, og den måler i ekte Chrome fordi
bredde er en egenskap ved rendringen. Invarianten er én linje —
`scrollWidth <= clientWidth` — sjekket for hver side i `PAGES` på 320 og 390 px,
ved 100 % og 150 % tekst. 320 px dekker både iPhone SE og iOS' «Display Zoom»,
som krymper det logiske viewportet i stedet for å skalere skrift.
Feilmeldingen navngir det bredeste elementet OG lange tekstnoder, og hopper over
alt som ligger i en egen scroll-boks — ellers peker vakta på det som skyves
framfor på det som skyver.

### En vakt som bare måler basespråket, måler de KORTESTE strengene (#70)

Engelsk gir de korteste strengene vi har. Mål en ny eller endret flate på det
språket som er mest utsatt; `test/mobile-layout.test.ts` velger de tre mest
utsatte sidene per språk ut fra dataene. `overflow-wrap` ARVES fra `body`: før
aldri opp enkelttagger, og bruk `white-space: nowrap` på chrome som må stå i ett
stykke.

Les `docs/claude/layout.md` før du endrer `overflow-wrap`, utvalget eller
kjøretiden i `test/mobile-layout.test.ts`.

### Toppen av skjermen har ÉN eier på mobil (#55)

- **Under 768 px er toppinnrykket `.site-main` sitt**; sidecontainerne nulles i
  ÉN blokk i `styles.css`, med selektorer kvalifisert med `.site-main` (sidenes
  egne stilark lastes etterpå).
- **En wrapper uten egen flate eier ikke luft**: ingen `padding-top`/`margin-top`.
  Et KORT (ramme, radius, skygge) er unntaket.
- Inline `style` slår enhver regel, så padding og bredde hører i stilarket.
- Lesemodus beholder sine 80 px med vilje.

Les `docs/claude/layout.md` før du endrer toppinnrykket, en sidecontainer eller
vakta for det i `test/mobile-layout.test.ts`.

### En LAYOUT er ikke en spalte — den får headerens bredde (#78)

`--maxw` (1120 px) er en LESEBREDDE for én spalte. Deler sida bredden på flere
deler, får `Layout` `wide` (`.site-main-wide`): headerens egen boks OG innrykk,
`--maxw-wide` og `--chrome-pad`, aldri egne tall. Mobil beholder sine 20 px.

Les `docs/claude/layout.md` før du endrer bredden på en side eller headeren, eller
`test/reading-width.test.ts`.

### BØKENE står på første skjerm, og kapitlene åpner seg der boka står (#340)

Forsidens bøker er `<details name="home-book">` og virker uten JavaScript. Dekor
og lag får alltid en eksplisitt `z-index` (#90).

Les `docs/claude/forside-og-leseside.md` før du endrer forsiden eller
`test/front-page.test.ts`.

### ADRESSEN bærer rekka — ellers kan sida ikke markere den (#91)

En lenke med etiketten «12:14-15» adresserer hele rekka. `public/js/verse-hash.js`
eier FORMEN, for både serveren og lesesida: bygg og les aldri en vershash et annet
sted. Den gamle formen (`#v14`) leses fortsatt.

Les `docs/claude/forside-og-leseside.md` før du endrer vershashen, en lenke til et
vers, merket i teksten eller `test/verse-jump-marker.test.ts`.

### EN BREKKET linje eier ikke lenger høyrekanten (#93)

`margin-left: auto` skyver en post helt til høyre også når den er alene på linja.
Grupper heller det som hører sammen, og bruk `justify-content: space-between`, som
fordeler per linje. Hverken et `@media`-brekkpunkt i px eller `nowrap` er fiksen:
raden brekkes tidligere når teksten forstørres (#50).

Les `docs/claude/layout.md` før du endrer footerens legal-rad eller
`test/footer-legal-wrap.test.ts`.

### HJELPEMIDLENE ER ENTEN EN KOLONNE ELLER ÉTT TRYKK UNNA (#94, #337)

Studiepanelet, versarket og bokvelgeren er ETT element hver (`.rd-panel`):
kolonner fra `68.75em`, `popover`-ark under. Tallet står to steder, `chapter.css`
og `WIDE` i `public/js/dom.js`, og skal være likt. Legg ikke noe per vers inn i
kapittelsida: taket er 100 kB komprimert.

Les `docs/claude/forside-og-leseside.md` før du endrer kapittelsida, et panel
eller ark, `test/study-panel-mobile.test.ts` eller `test/reading-page.test.ts`.

### HVER SIDE HAR FARGEN TIL EN BOK (#390)

Omslagene (`public/img/covers.svg`) er de eneste bildene, og fargene står i
`public/css/covers.css`. En ny side får en bok (`banded()` i `src/views/cover.tsx`)
eller en grunn til å stå på papiret i `test/page-colour.test.ts`.

Les `docs/claude/farge-og-omslag.md` før du endrer `covers.css`, `cover.tsx`, en
tegning, båndet eller kirkeårets hjul.

### ALT SOM KAN TRYKKES, SVARER UNDER MUSA (#549)

`public/css/states.css` lastes sist og eier det for alle sider: hva som skjer under
musa (`--hover`), fokusringen og rammen rundt felt (`--field-line`). Ny knapp eller
rad: legg klassen i gruppen den hører til der, ikke en egen `:hover` i sidens CSS.
Sett aldri `color` på `a:hover`; tekst på et omslag skal beholde fargen sin.
Ord oppå en tegning får stoffets farge bak seg (`var(--a)`).

`test/hover-focus.test.ts` ser på pikslene, i lys og mørk: hver slags kontroll på hver
side i `PAGES`, fokuset, feltene, og ordene på alle 66 omslag og på himmelen. Feilen
sier side, kontroll og hva som mangler.
