---
name: vandringshistorie
description: Hvordan ett stopp på vandringen gjennom tiden (/tidslinje/vandring) får historien det folder seg ut til, eller en lignelse eller et mirakel uten stopp blir til en historie som kan ses på siden om det, fra bibelteksten til ferdig PR. Les når Vegard sier «lag neste historie på vandringen» eller «lag historien om <stopp>», og før du endrer en historie som finnes.
---

# Ett stopp blir en historie

**Én jobb er ett stopp, én gren og én PR.** (Øyeblikk som hører sammen, kan tas i én.) To
jobber kan gå samtidig: en historie har bare sine egne filer, og det finnes ingen liste å
føre den inn i.

Les først `docs/claude/vandring.md` (hvordan en historie er skrevet, og ordene i den). Alle de
store er laget. Les den i `public/js/tales/` som er like stor som din: `rahab-spies` og
`burning-bush` er korte, og `plague-2-frogs` er et øyeblikk. Spill dem på siden, sammen med
`joseph-sold` og `paul-shipwreck`, så du vet hvor lista ligger.

## 1. Velg stoppet

Sier Vegard hvilket, ta det. Ellers: det første i rekkefølgen øverst i
`docs/claude/vandring-historier.md` som verken har en fil i `public/js/tales/` eller en
gren (`git ls-remote --heads origin 'feat/walk-*'`). Grenen heter `feat/walk-<stopp>`.

Linja der sier hvor stor historien er, hva den handler om, og hva du må passe på.
**Størrelsen er et tak, ikke et mål.** Fortell det teksten har, og stopp der.

| størrelse | bilder | sekunder |
|---|---|---|
| stor | 6–9 | 45–70 |
| kort | 3–5 | 20–40 |
| øyeblikk | 1–2 | 8–15 |

**En historie uten stopp** (en lignelse, et mirakel som ikke er på tidslinja) lages på samme måte. Fila
sier selv hvor den hører til: `export const beside = { story, verse, sky, land }`, se «A story beside the road»
i `docs/claude/vandring.md`. Står den i flere evangelier, har hvert bilde verset i hvert av dem. Linja
om den skrives nederst i `docs/claude/vandring-historier.md`.

**En salme** (`beside = { psalm, verse, sky, land }`) har ordene med: leserens egen utgave står under bildet. Les «A psalm» i
`docs/claude/vandring.md` først. Tabellen over gjelder ikke: alle versene er med, og teksten sier hvor lenge det varer.

## 2. Les teksten

Les hele avsnittet i `osnb`, og det som kommer før og etter. Skriv ned:

- **hva som kan sees.** Det som bare kan sies, er ikke med: historien har ingen ord.
- **vendepunktet**, og stillheten rett før det.
- **hva som kan fortelles INNE i historien**: et minne, en drøm, noe som skjer et annet
  sted samtidig. David husker løven og bjørnen og henter steinene mens kjempen venter.
  Den siste natten før Jeriko faller, er vi inne i huset med den røde snoren. Det er dette
  Vegard liker best, og det gjør en liste med hendelser til en historie.
- **én ting som går igjennom alt**: slyngen, den røde snoren, kappen til Josef, lysene i vinduene som
  slukner der Saulus går, streken på tavla for hver av de 276 om bord. Finn den før du tegner. Den gjør
  at leseren følger med uten ord, og det siste bildet kan svare på det første.

Hvert bilde får verset som sier det vi ser. Verset leses høyt for den som ikke ser.

## 3. Skriv bildene, én linje hver, før du tegner

For hvert bilde: hva vi ser, hvordan lyset er, hva som beveger seg, hvor kameraet er.

- Begynn i stoppets egen himmel, og slutt i den.
- Veksle: stort og lite, nær og langt borte, mange og én, dag og natt.
- **Skift sted med noe leseren ser**, så slipper du å klippe: inn i en boble, gjennom en dør
  (`pentecost`), et forheng som går for (`esther`), øyne som lukkes og åpnes (`saul-conversion`), eller
  ned under bakken (`joseph-sold`).
- Det skjer noe nytt hvert sekund eller to, og så er det en pause der leseren skjønner det.
- Lyset forteller hva som står på spill. Bytt himmel når stemningen skifter.
- Det siste bildet er et sted å være: noe er blitt helt, eller noen er kommet hjem.

## 4. Finn figurene

I `cast` sier `is` hva hver figur er laget av. Se etter i denne rekkefølgen:

1. **Biblioteket til historiebildene.** `bun scripts/story-picture-sheet.ts parts`
   viser alle, og `src/lib/story-pictures.json` har en linje for historien fra før: der er
   personene og stedet alt valgt. Personer med navn har sine egne klær. Skal en av dem se
   annerledes ut, sier du det etter kolonet, farger først: `josef-gt.sit:wool/brown,beard` er
   Josef i fengselet, og `josef-gt.stand:linen/saffron,royal` er han som farao setter over landet.
2. **Det andre historier har**: tabellen øverst i `docs/claude/vandring-historier.md`, og
   `bun scripts/tale-pictures.ts drawings` for å se alt. Lån med `is: 'jericho/house'`. Hele
   byen med mur og hus ligger i `walk-kit.js`. Skriv folk med `acts('peter', 'stands walks begs')` derfra framfor å
   føre opp hver stilling.
3. **Tegn selv**, i `assets/tales/<stopp>.svg`, bare det historien handler om: muren,
   fisken, kjempen. Det er der den blir sin egen.

Slik er en egen tegning: flate former uten strek rundt, to eller tre toner av samme farge,
mørkere mot høyre, ingen ansiktstrekk. `0 0` er foten på bakken, 200 er halve bildets
bredde, en voksen mann er 156 høy. Det som skal bevege seg for seg selv, er et lem:
`<g data-part="door" data-at="12 0">`, der `data-at` er punktet det dreier om.

`bun scripts/tale-drawings.ts <stopp>` setter alt sammen. Kjør det igjen når `cast` eller
de egne tegningene er endret.

## 5. Skriv det som skjer

`beats` i `public/js/tales/<stopp>.js`. Se ordene i `docs/claude/vandring.md`.

- Posisjoner på telefon og bred skjerm er ikke de samme: `x` følger skjermen, `dx` gjør det
  ikke. Det som skal henge sammen (en mur, et følge), står med `dx`.
- La ting begynne litt etter hverandre (det siste tallet i en linje). Ingenting reiser seg
  samtidig.
- `moves()` er for det som går hele tiden og det som er for raskt for en liste.
- **Det noen sier, er en boble med to–tre små tegninger i.** Den tegnes ikke: skriv den i `cast`, som
  `says: '#bread > !#bread'` (se `docs/claude/vandring.md`), og åpne den med `says()` fra `walk-kit.js`. Husker noen noe, går kameraet inn i bobla, og så er vi der.
- **Tid som går, må synes**: sola går én gang over himmelen for hvert år (`joseph-pharaoh-dreams`),
  og dagen blir kveld mens de roper (`elijah-baal`).
- Sier teksten sju, så tegn sju, og la dem kunne telles. Er det for mange til det, så la det synes at de
  er mange, og at ingen mangler: 32 menn blir ti og så tre i `gideon`, og 276 streker blir til gull én
  rad om gangen i `paul-shipwreck`.
- `puff()` setter `x`. Skal støvet være der noe står med `dx`, så si det i en linje etter.
- En ny fil i `public/js/tales/` synes først når serveren er startet på nytt.

## 6. Se på den. Dette er mesteparten av arbeidet

```bash
bun scripts/tale-pictures.ts <stopp>                # hele historien: telefon, bred, og telefon på siden
bun scripts/tale-pictures.ts <stopp> 4+0.8 4+1.6    # øyeblikk i stort, også på en liten telefon: bilde 4 (det første er 0), 0,8 s inn
```

Åpne bildene og se på dem, telefonen først. Første utkast er aldri godt nok: gå minst tre
runder, og se i stort på alt som faller, åpner seg eller bytter sted.

- Skjønner du hva som skjer uten å lese verset?
- Synes den det gjelder, eller står det noen foran? Er noen kuttet av kanten som ikke skal det?
- Er det plass til å se, eller er det for mange?
- Er lyset riktig: tente vinduer om natten, ingen blendende flater etter mørke?
- Står noe i lufta, stikker noe gjennom noe annet, er noe altfor stort?
- **Ligner noe på noe det ikke er?** Se bare på omrisset. Hårlokker ble til biller, et bart tre
  bak et hode ble til gevir, rød vin i et sår ble til blod, og et tau som skulle hjelpe Josef opp,
  ble en løkke rundt halsen hans.
- Når bakken helt ned til knappene på en telefon? `ridge` og `groves` fra `prodigal-son` gjør ikke
  det alene: ta med `track` (`z: 0.66`), og løft og legg ned alle tre sammen.
- Er bakken bred nok når telefonen ligger på siden? Der ser leseren mest til hver kant. Verktøyet sier
  fra om det meste, men ikke om en bakke som er smalere enn husene i samme tegning. Se på høyre kant.
- Ligger noe viktig under knappen med navnet på perioden, øverst til venstre? Se på den lille telefonen.
- Er det noe som er morsomt, vakkert eller overraskende her? Hvis ikke, mangler det noe.

Verktøyet sier også hvor mye bildeminne en telefon bruker på det tyngste. **Hold det under
130 MB.** Jeriko er på 115 med hele byen og alt folket, og de fleste er under 100. De som
bare går forbi, får `limbs: false`, og det som ikke synes lenger, legges ned.

Spill den så i nettleseren fra begynnelse til slutt, uten å stoppe den.

## 7. Dette vises aldri

- Ansikter. Gud er lys og aldri en person, og Den hellige ånd er en due. Jesus er et menneske blant
  de andre, med et svakt lys rundt seg (`docs/claude/historiebilder.md`). Korset er tomt.
- Noen som blir skadet eller dør. Gå utenom: David feller Goliat med et lys, vaktene er
  borte før muren faller, og røverne på veien til Jeriko er skygger på fjellveggen. Slakt,
  vold og overgrep er utelatt.
- Noe som viser eller minner om at noen tar sitt eget liv, eller ønsker det. Derfor aldri en løkke
  på et tau der det er folk: Josef går opp av fangehullet på en stige.
- Blink: himmelen skifter høyst to ganger i sekundet, og ingenting lyser opp hele skjermen
  brått.
- Noe teksten ikke sier. Er det et valg teksten lar stå åpent, ta det forsiktigste, og si fra
  i PR-en.
- Ord, tall og skilt i bildet.

## 8. Lever

```bash
bun test test/walk-tales.test.ts test/walk.test.ts && bun run typecheck
```

Testen finner historien selv: hver figur, hvert lem, hver himmel og hvert vers må finnes,
tegningene må være laget av `cast` slik den er nå, og den varer høyst 75 sekunder.

PR-en heter `<English title> unfolds into its story on the walk`. I teksten: bildene fra
punkt 3, hva som er egne tegninger, valg du er i tvil om, og adressen den kan spilles på
(`/nb/tidslinje/vandring#<stopp>`). Du godkjenner den selv når du har sett den
bilde for bilde på telefon, bred skjerm og telefon på siden, og så legges den ut; Vegard retter i
ettertid (2027-01-01). Kjør `scripts/export-graphics.ts` etter den siste endringen, og få tegningene
inn i free-bible før utrullingen: testen der ser om de er like.

Lærte du noe neste historie trenger, så rett oppskriften i samme PR. Laget du noe andre kan
bruke, så legg det i `public/js/walk-kit.js` eller si fra hva tegningen heter.
