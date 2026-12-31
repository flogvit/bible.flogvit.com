# Historiene på vandringen: hva som skal lages

Hvert stopp på `/tidslinje/vandring` kan folde seg ut til en historie. Her står alle
149 stoppene med hvor stor historien er, hva den handler om, og hva den som lager den må
passe på. Oppskriften er skill `vandringshistorie`, og hvordan en historie virker, står i
`vandring.md`.

**Laget er de som har en fil i `public/js/tales/`.** Det føres ikke her, så to kan lages
samtidig. `test/walk-tales.test.ts` sier fra når et nytt stopp mangler en linje.

En stor historie er 6–9 bilder og 45–70 sekunder, en kort er 3–5 bilder og 20–40 sekunder, og
et øyeblikk er ett eller to bilder som blir levende i 8–15 sekunder. Det er et tak. Teksten
avgjør. **Rekkefølgen, størrelsen og hva en historie handler om er Vegards å endre.**

**En historie vannes ikke ut.** Vegard har sagt det (31. desember 2026): det vonde skal være med
når teksten har det. Det vises i skygge, i mørke eller som et bilde på det som skjer, og aldri
med sår og blod: Kain løfter hakka, og så er alt svart. Mengden ved døra i Sodoma er en svart
mur med fakler. Unntaket er det som viser hvordan noen kan ta sitt eget liv, eller at noen
ønsker det. Det er ikke med i noe bilde.

## Rekkefølgen

**Alle de store er laget.** Igjen er de korte og øyeblikkene, og de lages slik de står på veien,
altså slik de står her. Det som hører sammen, lages i én jobb: Elia, paulusreisene. De seks mellom testamentene lages
uten vers.

## Det som kan lånes

Lån med `is: 'historie/tegning'`. Alle tegningene som bilder: `bun scripts/tale-pictures.ts drawings`.

| Trenger du | så finnes det i |
|---|---|
| hav, skip og bølger | `jonah-nineveh` (`hull`, `sail`, `wave-1`, `deep`), `paul-shipwreck` (`ship`, som går i tre deler, og dekket sett om bord: `deck`, `rail`, `side`, `post`), `storm-calmed` (`boat`, `mast`, `billow`), `flood` (`water-1` til `water-3`, `swell`). Folk om bord følger skipet med `aboard()` i `walk-kit.js`, og på et dekk som ruller, slik `moves()` i `paul-shipwreck` gjør det |
| en gate, en by, hus med vinduer som tennes | `resurrection` (`street`, `town`, `hills`), `pentecost` (`square`, og `house` med en avsats å tale fra), `saul-conversion` (`damascus`, `lit-1`, som er ett tent vindu, og `wall` med port og vindu), `jesus-birth` (`town`, `street`, `inn-1`, `stable`), `jericho` og `walk-kit.js` (mur og hus), `good-samaritan/inn`, `prodigal-son/farm`, `jonah-nineveh/nineveh`, `fiery-furnace/city`, `magi-visit` (`roof` over Babylon, `house`, `bethlehem`), `esther/lane` |
| et palass | Egypt: `plague-2-frogs` (`palace`, `throne`, `bed`). Babylon: `daniel-lions` (`hall`, `chamber`). Persia: `esther` (`hall`, `dais`, `carpet`, `gate`). Herodes: `magi-visit/hall` |
| et rom å være i | `pentecost/room` med dør, bom og skodder, `saul-conversion` (`chamber`, `window`), `magi-visit/frame` med et vindu å se ut av |
| et forheng som går for og fra | `esther` (`drape-l`, `drape-r`, `rod`, `apron`), `magi-visit` (`drape-l`, `drape-r`) |
| et fangehull, en hule, en grav | `joseph-pharaoh-dreams` (`pit`, `roof`, `ladder`), `joseph-sold` (`mouth`, og `earth`, som er brønnen i snitt), `daniel-lions` (`den`, `stone`), `resurrection` (`cave`, `rock`, `bench`) |
| fjell, ørken, vei | `burning-bush` (`horeb`, `desert`), `saul-conversion` (`hermon`, `plain`), `magi-visit` (`pass-1` til `pass-3`), `elijah-baal` (`carmel`, `coast`, `sea`), `good-samaritan` (`descent`, `bend`), `red-sea` (`dunes`, `ridge`) |
| en hage, en elv, en åker | `fall` (`grove`, `meadow`, `hedge`, `tree`, `life`, og `waste`, `thorn-1` utenfor), `resurrection` (`garden`, `olive-1`, `cypress-1`, `bed-1`), `gideon` (`field`, `floor`, `brook`), `joseph-pharaoh-dreams` (`nile`, `field`, `reeds-1`, `wheat`), `joseph-sold` (`stubble`, `sheaf-1`) |
| ild og lys | `burning-bush` (`bush`, `blaze`, `holy`), `fiery-furnace` (`oven`, `flame-1`, `within`), `gideon` (`torch`, `jar`), `pentecost` (`flame-1`, `lamp`), `elijah-baal` (`altar`, `fire`, `steam`), `red-sea/pillar`, `jesus-birth` (`glow`, `star`), `joseph-sold` (`star-1`, `sun`, `moon`), `fall/light`, `saul-conversion/shaft`. Mørke med et hull som følger noen: `resurrection/dark`, `saul-conversion/dark` |
| en ny og grønn jord | `made()` og `living()` i `walk-kit.js`: øya, stranda, treet, dyrene og de to bak løvet. Tegningene er i `day-3` (`land`, `ground`, `tree`, `young-1`, `fruit`, `bloom-1` til `bloom-4`) og `day-6` (`bush`, `burrow-1`, `spark-1`) |
| himmel og hav | `day-4` (`sun`, `moon`), `day-2` (`cloud-1`, `cloud-2`, og `above` og `below`, som er vann som deler seg), `day-5` (`sea` og `surface`, som er havet sett innenfra, og `reef-1`), `day-1/dark` (en natt som går over) |
| dyr | `day-5` (fugler med vinger: `bird-1` til `bird-4`, fisk: `fish-1` til `fish-3`, `flier`, `turtle`), `day-6/rabbit-1`, `day-7/rabbit-1` (sover), `daniel-lions` (løver), `flood` (elefant, sjiraff, sebra, ape, due, ravn), `joseph-pharaoh-dreams` (kyr), `joseph-sold/camel-1` (med last), `magi-visit/train` (følget langt borte), `prodigal-son` (griser), `jesus-birth` (okse, esel, sau), `red-sea` (hval, krabbe), `fall` (`snake`, `crawl`) |
| svært mange på én gang | `pentecost/many` (tre tusen), `gideon` (`camp` med telt og bål, `flank-1` og `rear`, som er fakler i natten, `flee-1`) |
| vind | `pentecost` (`gust-1`, `gust-2`) |
| vogner | fra siden: `elijah-baal/car`. Mot leseren: `red-sea/chariot-1` |
| det noen sier eller tenker | `prodigal-son` (`say`, `thought`), `resurrection/tell`, `david-goliath/voice`, `pentecost` (`say-1` til `say-6`: seks språk er seks farger, med samme bilde i), `gideon` (`mighty`, `least`, `cake`), `magi-visit` (`asks`, `dream`), `paul-shipwreck` (`warn`, `mild`, `vision`), `babel` (`say-1` til `say-5`), `isaac-sacrifice/asks`. En tom boble: `joseph-revealed/thought` |
| brev, tavler og segl | `esther` (`decree`, `ring`, `moons`), `saul-conversion` (`order`, `letter-1`), `magi-visit/chart`, `paul-shipwreck/tally`, der hver strek er ett menneske |
| et alter, røyk, ved | `cain-abel` (`altar-1` med steiner, frukt og ild, og `plume`), `isaac-sacrifice/pyre`, `abraham-call` (`stone-1` til `stone-3`) |
| et telt | utenfra: `joseph-sold/tent`. Innenfra: `isaac-blessing` (`inside`, og `open`, som er døra med lys i). En teltduk å stå bak: `isaac-birth/flap` |
| noe som bygges | `noah-called` (`draft`, som er arken tegnet i lys, `hull`, `stage`), `babel` (`tower` i fem deler, `brick-1`, `veil`) |
| et stort tre, en brønn, en elv å gå over | `abraham-call/oak-1`, `rebekah-found` (`well-1`, `trough-1`, `field-1`), `jacob-wrestling/ford` |
| svært mange stjerner | `abraham-covenant` (`many-1` til `many-6`) |
| en trapp, en stein | `jacob-ladder` (`stairs` i atten trinn, `pillar` med olje, `pillow`) |
| en hær langt borte, en mengde i mørket | `jacob-wrestling/host-1`, `sodom-gomorrah/mob-1` (svart, med fakler) |
| en by som brenner | `sodom-gomorrah` (`city-1` med lys som slukner ett for ett, `column-1`, som er røyken, `brand-1`) |
| et egyptisk hus, og et i Gosen | `passover` (`house` med merket på stolpene, `room`, `shade-1`, som er mørket som går, `home-1`), `plague-9-darkness` (`thebes`, `goshen`) |
| en elv sett fra bredden | `moses-birth` (`river`, `ripple`, `sedge-1`, `croc`), `jordan-crossing` (`bed`, `flow`, `heap`, som er vannet som står), `water-from-rock/stream` |
| murere og en mur som vokser | `israel-oppressed` (`wall`, `clay`, `stack-1`) |
| et fjell med ild på, og to tavler | `sinai-law` (`crown`, `smoke`, `tables`, som får skrift linje for linje), `golden-calf/shards` |
| et langt utsyn | `moses-death` (`land` i seks lag, `ledge`), `spies-canaan/vale`, `deborah/tabor` (en høyde), `israel-oppressed/clay` |
| teltet i ørkenen | `tabernacle` (`mishkan`, som reiser seg planke for planke, `screen`, `fence`), `samuel-called/nave` (innenfra) |
| en grav, en steinhaug | `ruth/graves`, `jordan-crossing/stones`, `shechem-covenant/mound` |
| en by med port | `samson` (`gaza`, `gates`), `ruth/gate` |
| gjørme, og vogner som står fast | `deborah` (`mud`, `iron-1`) |
| en lampe på fot | `samuel-called/lamp-1` |
| Jesus | skrives som alle andre: `is: { stands: 'jesus.stand', calls: 'jesus.bless' }`. Barnet er `jesus-birth/child`. Lyset rundt ham (`jesus/light`) står i `vandring.md` |

## Skapelsen

- **day-1** · øyeblikk · Mørke, vind over vannet. Så lyset, og mørket som viker.
- **day-2** · øyeblikk · Vannet deler seg i to, og himmelen åpner seg imellom.
- **day-3** · øyeblikk · Land stiger opp av havet. Gress og trær spretter fram, hvert med sitt frø.
- **day-4** · øyeblikk · Sol, måne og stjerner henges opp, og dag og natt går én gang rundt.
- **day-5** · øyeblikk · Havet fylles av fisk og de store sjødyrene, himmelen av fugler.
- **day-6** · kort · Dyrene kommer fram, slag for slag. Så to mennesker, og alt er veldig godt. *Pass på:* De to står bak løv.
- **day-7** · øyeblikk · Alt er ferdig og stille, og lyset hviler over det.
- **fall** · stor · De to trærne, slangen, frukten som går fra hånd til hånd. De gjemmer seg, og lyset leter: «Hvor er du?» Klærne han lager til dem, og porten som lukkes. *Pass på:* De står bak løv til de får klær.
- **cain-abel** · kort · To brødre, to altere, to røyksøyler. Marka, og en stav som ligger igjen. Kain går bort med et merke som verner ham. *Pass på:* Det som lurer ved døra (4,7), er et dyr som vokser ut av hans egen skygge. Hakka løftes, og så er alt svart. Ikke noe blod.
- **noah-called** · kort · Noah bygger midt på tørt land, planke for planke, mens livet går sin gang rundt ham.
- **flood** · stor · Dyrene går inn to og to, døra lukkes, regnet kommer, og arken er alene på havet. Ravnen, duen, duen med et blad. Inne i arken: lampen, dyrene, ventetiden. *Pass på:* Ingen som drukner. Regnbuen hører til neste stopp.
- **rainbow-covenant** · øyeblikk · Dyrene sprer seg ut over den nye jorda, og buen spennes over dem.
- **babel** · kort · Stein på stein, opp gjennom skyene. Ordene mellom dem skifter farge til ingen forstår hverandre, og de går hver sin vei fra et halvferdig tårn. *Pass på:* Språkene er farger og former, ikke bokstaver.

## Fedrene

- **abraham-call** · kort · Et lys, og en gammel mann som pakker alt han har. Veien, og alteret under eika.
- **abraham-covenant** · kort · Teltet om natten. Han føres ut, og himmelen er full av stjerner han skal telle. Ildfakkelen som går forbi i mørket. *Pass på:* De delte dyrene er mørke hauger på hver side.
- **sodom-gomorrah** · kort · To gjester tar dem i hånden og drar dem ut. Ild over byen langt bak dem, og en søyle av salt på veien. *Pass på:* Mengden ved døra (19,4–11) er en svart mur med fakler, og Lot står alene foran den. Ingen i ilden.
- **isaac-birth** · kort · Tre gjester under eika, og en gammel kvinne som ler bak teltduken. Året etter ler alle.
- **isaac-sacrifice** · kort · Tre dagers vei. Gutten bærer veden og spør hvor lammet er. Stemmen, og væren i krattet. *Pass på:* Kniven løftes, som i teksten, og stemmen stanser ham. Gutten er ikke bundet i bildet.
- **rebekah-found** · kort · Ti kameler ved en brønn, og en jente som henter vann til alle ti. Hun rir av sted, og ser ham komme over marka i kveldslyset.
- **isaac-blessing** · kort · En gammel mann som ikke ser, lukten av mat, og feil sønn med skinn på hendene. Så kommer den andre inn av døra.
- **jacob-ladder** · kort · På flukt, med en stein til pute. Stigen, englene som går opp og ned, lyset øverst. Om morgenen reiser han steinen.
- **jacob-wrestling** · kort · Han sender alle over elva og er alene. Brytningen med en av lys, helt til det gryr. Han halter mot broren sin, som løper og omfavner ham.
- **joseph-sold** · stor · Kappen. Drømmene, fortalt inne i historien: kornbånd og stjerner som bøyer seg. Brønnen, karavanen, og kappen som kommer hjem uten ham. *Pass på:* Ingen slag. Blodet på kappen vises ikke.
- **joseph-pharaoh-dreams** · stor · Fra fengselet og opp. Drømmen: sju fete og sju magre kyr, sju fulle aks og sju tomme. Kornlagrene som fylles.
- **joseph-revealed** · kort · Brødrene bøyer seg, og et øyeblikk er de kornbåndene fra drømmen. Begeret i sekken. Så sier han hvem han er.
- **jacob-egypt** · kort · Vognene kommer, og den gamle mannen tror det ikke før han ser dem. Møtet på veien.

## Utgangen fra Egypt

- **israel-oppressed** · kort · Murstein på murstein, og svepa. Jo hardere de blir presset, jo flere blir de. Så faraos bud: ei vugge er tom, og nede på elva driver en kurv.
- **moses-birth** · kort · Kurven som blir tettet, sivet, krokodilla, storesøsteren som passer på. Prinsessen, og moren som får ham i armene igjen.
- **burning-bush** · kort · En busk som brenner og ikke brenner opp. Sandalene av. Staven som blir en slange og en stav igjen.
- **plague-2-frogs** · øyeblikk · Én frosk. Ti. Tusen: i senga, i ovnen, i deigtrauet, og på farao selv. Den skal være morsom.
- **plague-9-darkness** · øyeblikk · Lyset slukner hus for hus, og der Israel bor, er det lyst.
- **passover** · kort · Gutten har fått et lam, og det blir leid bort. Merket på dørstolpene, måltidet med stav i hånd og sko på føttene, og mørket som går forbi. I Egypt går det inn: farao sitter med gutten sin. Så reiser alle seg. *Pass på:* Lammet dør utenfor bildet, og det som er på dørstolpene, er bare et merke. Faraos sønn ligger stille, uten sår.
- **pillar-cloud-fire** · øyeblikk · En skysøyle foran dem om dagen, og den blir ild når natten kommer.
- **red-sea** · stor · Havet foran, hæren bak, og søylen som flytter seg imellom. Staven, vinden hele natten, vannet som en mur på begge sider. De går over med barn og dyr, og Mirjam danser på den andre siden. *Pass på:* Havet lukker seg. Ingen drukner i bildet.
- **manna-quail** · kort · Tomme gryter. Vaktler om kvelden, og noe hvitt på bakken om morgenen. Alle får nok.
- **water-from-rock** · øyeblikk · Tørst, en stav, og fjellet som åpner seg.
- **sinai-law** · kort · Fjellet i røyk og torden, hornet som blir sterkere, og én mann som går opp i skyen. Han kommer ned med to tavler.
- **golden-calf** · kort · Han er borte lenge. Øreringene i ilden, dansen, og tavlene som knuses. To nye tavler, og ansiktet som lyser (34,29). *Pass på:* 32,27–28 er ikke med.
- **tabernacle** · kort · Alle kommer med det de har. Teltet reises, stang for stang, og skyen fyller det.
- **spies-canaan** · kort · Tolv drar ut og kommer tilbake med druer på en stang. Ti ser kjemper, to ser landet.
- **bronze-serpent** · øyeblikk · Slangene kommer, og de som blir bitt, legger seg ned. Den som ser opp, lever.
- **moses-death** · kort · Opp på fjellet, og hele landet ligger der. Staven går videre til Josva. Han er alene med lyset.

## Landnåm og dommertid

- **rahab-spies** · kort · To menn, en kvinne som gjemmer dem under linet, soldater på døra. Tauet ned fra vinduet i natten, og den røde snoren.
- **jordan-crossing** · kort · Prestene setter foten i elva, og vannet stanser. Arken midt i, folket forbi, og tolv steiner. «Hva betyr de?» spør et barn.
- **jericho** · stor · En stengt by, et folk som går rundt den uten et ord, og ett hus som står når muren faller.
- **shechem-covenant** · øyeblikk · Josva, et helt folk, og steinen under eika.
- **deborah** · kort · Hun sitter under palmen, og alle kommer til henne. Regnet, og vognene som står fast i gjørma. Sisera i teltet til Jael, som har plugg og hammer. Så sangen. *Pass på:* Lampen slukner før slaget. Det høres, og det ses ikke.
- **gideon** · stor · Han gjemmer seg i vinpressen. Skinnet som er vått, og skinnet som er tørt. Altfor mange blir tre hundre. Krukker, fakler og horn i natten. *Pass på:* Leiren flykter. Ingen kjemper.
- **ruth** · kort · Tre kvinner på en vei, og én som ikke snur. Markene, kornet han lar ligge igjen, og barnet på Noomis fang.
- **samuel-called** · kort · Lampen brenner lavt. Gutten løper til Eli én gang, to ganger, tre. Så blir han liggende og svarer.
- **samson** · kort · Løven, byporten på skuldrene, tauene som ryker, og håret som faller mens han sover. Kverna i mørket. Så begynner det å vokse igjen. *Pass på:* Slutt i 16,22, der håret vokser. Øynene blir til et mørke som lukker seg. Søylene er ikke med, for der ønsker han å dø.

## Det samlede kongeriket

- **saul-king** · kort · Han leter etter noen esler og finner et kongerike. Når de skal krone ham, har han gjemt seg i bagasjen.
- **david-anointed** · kort · Sju brødre går forbi, én etter én. «Er det alle?» Den minste er ute hos sauene. *Pass på:* David er tegnet til David og Goliat.
- **david-goliath** · stor · En gutt, en kjempe og fem glatte steiner.
- **david-jonathan** · øyeblikk · Kappen, buen og beltet går fra den ene til den andre.
- **david-spares-saul-1** · kort · En mørk hule, og kongen som går inn alene. En flik av kappen, holdt opp i dagslyset etterpå.
- **jerusalem-capital** · øyeblikk · Byen på høyden, og veien inn gjennom vannsjakten.
- **ark-jerusalem** · kort · Harper, trommer og en konge som danser. Én ser på fra vinduet. *Pass på:* Ussa er ikke med.
- **davidic-covenant** · øyeblikk · Kongen bor i sedertre, arken i et telt. Om natten kommer et ord om et lys som går videre fra slekt til slekt.
- **nathan-confronts** · kort · Natans fortelling, fortalt inne i historien: den fattige mannen og det ene lammet. Kongen reiser seg i sinne, og så peker fingeren på ham. *Pass på:* Batseba og Uria vises ikke, og ikke at lammet blir tatt av dage.
- **solomon-wisdom** · kort · En drøm om natten, og hva han ber om. To kvinner, ett barn, og hun som gir slipp. *Pass på:* Sverdet kommer aldri nær barnet.
- **temple-dedication** · kort · Huset bygges uten at en hammer høres. Arken bæres inn, og skyen fyller det.
- **queen-sheba** · kort · Kameler med gull og krydder, og en dronning med spørsmål. Knute etter knute løses.

## Det delte kongeriket

- **kingdom-divided** · øyeblikk · En kappe revet i tolv, og en vei som deler seg.
- **elijah-drought** · kort · Ravnene med brød, bekken som tørker, og enken med krukken som aldri blir tom.
- **elijah-baal** · stor · To altere. De roper hele dagen, og det er stille. Så tre ganger vann over veden, og ild fra himmelen. En sky så liten som en hånd, og regnet. *Pass på:* Det som skjer i 18,40, er ikke med.
- **elijah-horeb** · kort · En engel med brød og vann. Vinden, jordskjelvet, ilden, og så noe nesten uten lyd. *Pass på:* Han sover under busken og får mat. At han ønsker å dø (19,4), er ikke med.
- **elijah-taken** · kort · Kappen deler elva, vognen av ild, og kappen som daler ned til den som er igjen.
- **naaman-healed** · kort · En liten jente vet råd. Hester og vogner foran et lite hus, og en general som må bade sju ganger.
- **jonah-nineveh** · stor · Feil vei, med båt. Stormen, og fisken. Inne i fisken: mørke, en bønn, et lys. Så byen, som hører etter, og en sur profet under en plante. *Pass på:* Han blir løftet over ripa og er i fisken med en gang.
- **amos-prophet** · øyeblikk · En gjeter på torget, og retten som fosser fram som vann.
- **isaiah-called** · kort · Helligdommen fylles av lys og røyk og vinger. Kullet fra alteret. «Her er jeg.»
- **ahaz-judah** · øyeblikk · En konge som skjelver som trærne i vinden, og et tegn: et barn.
- **israel-falls** · øyeblikk · Lange rekker går bort. Tomme hus, og en dør som slår i vinden.
- **hezekiah-deliverance** · kort · Hæren rundt byen, og brevet kongen brer ut foran Gud. Én natt. Om morgenen er leiren tom. *Pass på:* Leiren er tom. Ingen døde.
- **jeremiah-called** · øyeblikk · En gutt som sier han er for ung, og en mandelgren som blomstrer.
- **josiah-reform** · kort · De setter huset i stand og finner en bokrull. Kongen hører den for første gang, og så alle.
- **second-deportation** · øyeblikk · Karene bæres ut av tempelet, og folket går etter.

## Eksilet

- **jerusalem-falls** · kort · Muren, ilden, og det som blir båret bort. Så stillheten. *Pass på:* Ingen blir skadet. 25,7 er ikke med.
- **lamentations** · øyeblikk · Én som sitter i ruinene en hel natt, og så blir det morgen.
- **ezekiel-dry-bones** · kort · En dal med tørre bein. En lyd, og de finner hverandre. Vinden fra fire kanter, og et helt folk som står der. *Pass på:* Rolig og undrende, ikke skummelt.
- **fiery-furnace** · stor · Støtten av gull, hornene, og alle som bøyer seg, unntatt tre. Ovnen. Kongen teller: tre gikk inn, og fire går omkring. *Pass på:* Mennene ved ovnen (3,22) er ikke med.
- **belshazzar-feast** · kort · Begrene fra tempelet på et festbord. En hånd av lys skriver på veggen, og musikken stopper. *Pass på:* Skriften er tegn, ikke lesbare ord.
- **daniel-lions** · stor · Det åpne vinduet, tre ganger om dagen, og de som spionerer. Steinen, seglet. Natten med løvene og engelen, og en konge som ikke får sove. *Pass på:* 6,25 er ikke med.

## Hjemkomsten

- **cyrus-decree** · øyeblikk · Et brev går ut til alle kanter, og karene bæres hjem.
- **temple-foundation** · øyeblikk · De unge jubler og de gamle gråter, og ingen kan høre forskjell.
- **haggai-zechariah** · øyeblikk · Lysestaken, de to oliventrærne, og oljen som renner av seg selv.
- **second-temple** · øyeblikk · Huset står igjen.
- **esther** · stor · En foreldreløs jente blir dronning. Loddet, brevet, og et valg. Hun går inn uten å være kalt, og septeret løftes. *Pass på:* Galgen og kampene er ikke med. Slutt med festen i 8,16–17.
- **nehemiah-walls** · kort · En rytter rundt ruinene om natten. Så bygger hver familie foran sitt eget hus, med murskje i den ene hånden.
- **law-read** · kort · Fra det blir lyst til midt på dagen leses det høyt. De gråter, og får beskjed om å gå hjem og feste. Løvhytter på alle tak.
- **malachi** · øyeblikk · En sol som går opp med legedom under vingene, og kalver som hopper ut av fjøset.

## Mellom testamentene

- **alexander-conquers** · øyeblikk · Rytteren og hæren som ikke stanser, og et kart som blir fylt. *Uten vers.*
- **septuagint** · øyeblikk · Lærde ved lamper, og bokstaver som skifter fra hebraisk til gresk mens de skriver. *Uten vers.*
- **temple-rededication** · øyeblikk · Et tempel som er skjendet, blir ryddet, og lysene tennes ett for ett. *Uten vers.* Joh 10,22 nevner festen.
- **pompey-jerusalem** · øyeblikk · Legionene rundt byen, og en hærfører som går rett inn bak forhenget og finner et tomt rom. *Uten vers.*
- **herod-king** · øyeblikk · En konge som får krona av Roma, og som bygger. *Uten vers.*
- **roman-roads** · øyeblikk · Stein for stein ut fra Roma, til veiene når helt fram. *Uten vers.*

## Jesus

- **annunciation** · kort · Et vanlig rom, et lys som ikke er vanlig, og en jente som svarer ja.
- **jesus-birth** · stor · Keiserens bud, veien, og hus etter hus uten plass. Stallen. Så ligger han i krybben, og alle bøyer seg inn i lyset rundt ham. *Pass på:* Han er et barn som alle andre, og lyset er svakt. Slik er det i alle stoppene etter.
- **shepherds-visit** · kort · Nattevakt. Ett lys, og så er hele himmelen full. De løper til de finner stallen, og forteller det til alle de møter.
- **magi-visit** · stor · En stjerne ingen har sett før. Kamelene, ørkenen, Herodes i palasset. Stjernen stanser over et lite hus. De drar hjem en annen vei. *Pass på:* Barnemordet er ikke med.
- **jesus-baptism** · kort · Elva, køen, og han som går ned i vannet med de andre. Himmelen åpner seg, og duen kommer.
- **jesus-temptation** · kort · Førti dager. Steiner som ligner brød, og alle verdens riker fra et fjell. Han blir stående, og englene kommer. *Pass på:* Tempelmuren (4,5–7) er ikke med.
- **water-wine** · kort · Festen, og de tomme karene. Vann helles i, og fargen skifter på vei opp av øsa.
- **nicodemus** · øyeblikk · En lampe gjennom gatene om natten, og vinden ingen vet hvor kommer fra.
- **samaritan-woman** · kort · Hun kommer når ingen andre er der. Krukka blir stående igjen, og hele byen kommer.
- **disciples-called** · kort · Garn, båter, en far. Garnet slippes, og fotsporene fortsetter langs vannet.
- **sermon-mount** · kort · Fuglene, liljene, lampen på staken. Huset på fjell og huset på sand, fortalt inne i historien, når regnet kommer.
- **storm-calmed** · stor · Kveld, og de legger ut. Bølgene blir høyere enn båten, og han sover i akterenden. Så reiser han seg, og havet blir et speil med stjerner i.
- **feeding-5000** · kort · Fem tusen, og en gutt med matpakke. Kurvene går rad for rad og blir ikke tomme.
- **walking-water** · kort · Mørke og motvind, og en som kommer gående på vannet. Peter går ut, ser bølgene, og en hånd griper ham.
- **peter-confession** · øyeblikk · Hva sier folk? Og så: hva sier du?
- **transfiguration** · øyeblikk · Opp på fjellet, og lyset blir så sterkt at skyggene forsvinner. To til står i det.
- **good-samaritan** · stor · Veien ned. Én ligger igjen. Prest og levitt går i en bue. Så olje, forbinding, esel, vertshus og to denarer. *Pass på:* Overfallet er skygger som løper bort.
- **good-shepherd** · kort · Døra i kveen, ulven i mørket, den leide som løper, og gjeteren som blir.
- **prodigal-son** · stor · Halvparten av alt i en sekk. Festen, regningen, grisene. Han øver på hva han skal si hele veien hjem, og faren løper. Den eldste står utenfor.
- **lazarus-raised** · kort · To søstre på veien, og alle gråter. Steinen rulles bort, og han kommer ut. *Pass på:* Vi ser ham først når han går.
- **zacchaeus** · kort · For kort til å se noe. Treet, løvet, og han som stanser rett under og ser opp. Middag. Halvparten av alt går ut igjen av døra.
- **triumphal-entry** · kort · Et esel med føll, kapper på veien, greiner fra trærne, og barna som ikke vil være stille.
- **last-supper** · kort · Rommet ovenpå, brødet, begeret. Én reiser seg og går ut, og det er natt.
- **foot-washing** · kort · Skitne føtter, et håndkle, et fat. Peter trekker føttene til seg.
- **gethsemane** · kort · Oliventrærne, tre som sover, og han på kne. Faklene kommer mellom stammene.
- **crucifixion** · kort · Slik den står i evangeliene, og Jesus henger på korset. Midt på dagen blir det mørkt. De som står der. Forhenget revner fra øverst til nederst. *Pass på:* Ingen sår å se. Vegard justerer den etterpå.
- **jesus-burial** · øyeblikk · En hage, en stein som rulles, og kvinner som ser hvor.
- **resurrection** · stor · Før det lysner, med velluktende salver. Hvem skal rulle steinen bort? Tomt, og kledet lagt sammen. Maria i hagen, og navnet hennes.
- **emmaus-road** · kort · To på vei bort, og en tredje går sammen med dem. Kveld, et bord, et brød som brytes. De løper hele veien tilbake.
- **peter-restored** · kort · En hel natt uten fisk, så 153. Et bål på stranda. Tre spørsmål, og sauer.
- **great-commission** · øyeblikk · Elleve på et fjell, og veier ut til alle kanter.
- **ascension** · øyeblikk · Skyen, og alle som står og ser opp litt for lenge.

## De første kristne

- **pentecost** · stor · Et stengt rom. Vinden, og en liten flamme over hver av dem. Dørene opp, og hver på torget hører sitt eget språk. *Pass på:* Språkene er farger, ikke bokstaver.
- **early-church-life** · øyeblikk · Et bord som blir lengre og lengre.
- **stephen-martyred** · øyeblikk · Han ser opp, og himmelen er åpen. Kapper ved føttene til en ung mann. *Pass på:* Steiningen vises ikke.
- **ethiopian-eunuch** · kort · En vogn i ørkenen, en bokrull, og en mann som løper ved siden av. Vann ved veien, og han reiser videre glad.
- **saul-conversion** · stor · Brevene, veien, lyset. Han ledes ved hånden inn i byen, og i tre dager er bildet mørkt. Ananias. Ut over muren i en kurv. *Pass på:* Muren og vinduet kan lånes fra Jeriko.
- **peter-vision** · kort · Sulten på et tak. Duken med alle dyrene kommer ned tre ganger, og så banker det på.
- **peter-prison-escape** · kort · Lenker, vakter, porter som går opp av seg selv. Rode blir så glad at hun glemmer å lukke opp.
- **paul-journey-1** · kort · Et skip, en øy, og en vei fra by til by.
- **macedonian-call** · øyeblikk · En mann på den andre siden av havet, i en drøm.
- **philippi-prison** · kort · Sang ved midnatt. Jordskjelvet, lenkene og dørene. Et måltid hjemme hos fangevokteren. *Pass på:* Fangevokterens sverd (16,27) er ikke med.
- **paul-athens** · kort · En by full av statuer, og ett alter uten navn. Noen ler, og noen vil høre mer.
- **corinthians-written** · øyeblikk · Et brev som blir til en kropp med mange lemmer.
- **romans-written** · øyeblikk · Et brev i en veske, over havet.
- **paul-shipwreck** · stor · Fjorten døgn uten sol og stjerner. Lasten over bord, engelen, brødet han bryter. Skipet går i stykker, og alle 276 kommer i land på planker. *Pass på:* Alle kommer i land. Det er hele poenget.
- **paul-rome** · øyeblikk · Et leid hus med åpen dør.
- **jerusalem-destroyed** · øyeblikk · Jesus ser ut over byen og gråter. *Pass på:* Byen står. Det som kommer, vises ikke.
- **john-patmos** · øyeblikk · En øy, en søndag, og en stemme bak ham som en basun.
- **revelation-written** · kort · Byen kommer ned fra himmelen med tolv porter som aldri stenges.
- **river-of-life** · øyeblikk · Elva, trærne og bladene som gir legedom.
