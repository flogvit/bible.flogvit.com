# Forsiden, versadressen og studiepanelet

Detaljene bak `public/CLAUDE.md` (#372), flyttet ordrett: hva som gikk galt, og
hva hver vakt måler.

## BØKENE står på første skjerm, og kapitlene åpner seg der boka står (#340)

Forsiden er `<details name="home-book">` per bok, så alt virker uten JavaScript.
På telefon er bøkene en hylle (#409): hver rygg er så bred som navnet
(`bookSpine()`, korte navn i `BOOK_SPINES`), og nettleseren bryter radene.
`home.js` setter `order`, så kapitlene ligger under raden boka står i og ingen
bok flytter seg. En nettleser uten `::details-content` gir den åpne boka en egen
rad. Fra `68.75em` er bøkene
kolonner, og kapitlene ligger over sida (`z-index` satt, se #90: dekor og lag får
alltid en eksplisitt rekkefølge). Vakta er `test/front-page.test.ts`.

## ADRESSEN bærer rekka — ellers kan sida ikke markere den (#91)

«Romerne 12:14-15» i Dagens vers pekte på `/nb/rom/12#v14`. Leseren ble scrollet
ned midt i kapittelet og satt igjen uten noe som sa hvilke vers referansen
gjaldt — verset man kom for er ett av tretti like linjer. Feilen lå ikke i
lesesida: etiketten lovte to vers, og hashen kunne bare uttrykke ett.

- **`public/js/verse-hash.js` eier FORMEN**, delt av serveren (link-byggerne) og
  lesesida — samme grep som `reading-progress.js`. Bygger og leser i hver sin
  fil ville vært to representasjoner av samme adresse, altså to steder å drive
  fra hverandre.
- **Sluttverset utelates når det ikke legger til noe.** En adresse skal ikke
  påstå en rekke den ikke har, og byggere som bare HAR ett vers (personchips,
  søketreff) arver dermed regelen uten en egen gren.
- **Den gamle formen (`#v14`) leses fortsatt.** Den ligger i delte lenker,
  bokmerker og søkeindekser, og en delt lenke lever lenger enn en deploy.
- **Merket er subtilt med vilje** — gyllen tone og en tynn kantlinje, ikke en
  overstreking leseren selv har laget. Det negative venstremarget spiser
  kantlinja + innrykket, så merkede og umerkede vers står på samme grunnlinje;
  uten det ville halve kapittelet flyttet seg 12 px når man kom fra en lenke.
- **Vakta er `test/verse-jump-marker.test.ts`**, og den følger kjeden i tre
  trinn. REGELEN (ren logikk: bygg og les er hverandres motstykke, og en hash vi
  ikke kjenner gir null framfor et halvt svar). LENKENE er en SVEIP over rendret
  HTML, ikke en liste over kallsteder: hver etikett som viser `<kap>:<fra>-<til>`
  for kapittelet lenka peker på, må adressere nøyaktig den rekka — så en ny
  referanseblokk måles uten at noen fører den opp, og en sveip uten treff er
  rød. FLATA måler i ekte Chrome at merket VIRKER (#55-fella: en klasse
  stilarket ikke honorerer): hele rekka merkes og ingenting utenfor, merket er
  synlig mot et umerket vers, den gamle formen merker fortsatt ett vers, uten
  hash er ingenting merket, og merket gjør ikke sida bredere enn skjermen på
  320 px — `mobile-layout.test.ts` måler uten hash og ser aldri merkede vers.
  Sju mutasjoner kjørt.

## HJELPEMIDLENE ER ENTEN EN KOLONNE ELLER ÉTT TRYKK UNNA (#94, #337)

Studiepanelet, versarket og bokvelgeren er ETT element hver (`.rd-panel`), i
`chapter.css`: kolonner fra 1100 px, ark fra bunnlinja under. Før #94 lå panelet
under hele kapittelet på en telefon, og overlegget som viste det lå bak headeren
og lot seg ikke lukke.

- **Brekkpunktet er `68.75em`, ett tall to steder:** `chapter.css` og `WIDE` i
  `public/js/dom.js`. Kolonnene, bunnlinja og JS-en skifter ved samme bredde;
  ellers finnes verken kolonnen eller knappen et sted imellom.
- **Arkene er `popover`**, altså i nettleserens topplag: ingen `z-index` mot
  headeren, og de åpnes uten JavaScript.
- **En åpen rad er alene i lista** (`.fl-drills:has(> .fl-drill[open])` i
  `felles.css`), og raden selv er veien tilbake.
- **Det om ett vers og kommentarteksten hentes når de åpnes** (`/vers/<ref>`,
  `/<bok>/<kap>/kommentar`), og er egne sider uten JavaScript. Legg ikke noe per
  vers inn i kapittelsida: taket er 100 kB komprimert.
- **Vaktene er `test/study-panel-mobile.test.ts` og `test/reading-page.test.ts`**,
  i ekte Chrome, med treffprøve på det fingeren faktisk trykker på.
