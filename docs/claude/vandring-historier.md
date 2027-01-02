# Historiene på vandringen: hva som skal lages

Hvert stopp på `/tidslinje/vandring` kan folde seg ut til en historie. Her står alle
149 stoppene med hvor stor historien er, hva den handler om, og hva den som lager den må
passe på. Til slutt står historiene **ved siden av veien**: det som ikke har noe stopp, og som
fortelles på siden om det (`beside`, se `vandring.md`), og salmene, som leses mens de vises. Oppskriften er skill `vandringshistorie`, og hvordan en historie virker, står i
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
altså slik de står her. Det som hører sammen, lages i én jobb: Elia, paulusreisene. De seks mellom testamentene er laget
uten vers: et bilde uten `verse` har ingen lenke under seg, og den som ikke ser bildene, får høre det tidslinja sier om stoppet.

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
| en lampe på fot | `samuel-called/lamp-1`. Et lys som går fra hånd til hånd: `davidic-covenant/lamp-f` |
| en trone, en kongssal | `solomon-wisdom` (`hall`, og `steps`, som er trinnene med løvene), `davidic-covenant/cedar` (sedertre, med en bue å se ut av), `queen-sheba/board` (et dekket bord) |
| tempelet | innenfra: `temple-dedication` (`holy` med kjerubene, `veil-l` og `veil-r`, som er forhenget i to, `mist`, som er skyen). Huset som reiser seg: `house`. Hallen: `isaiah-called/nave`. Rommet som faller fra hverandre og blir satt i stand: `josiah-reform/ruin` |
| fjell som er hult | `david-spares-saul-1/hollow` (hulen innenfra), `jerusalem-capital/zion` (høyden skåret opp, med sjakten), `elijah-horeb/gash` (en kløft som åpner seg) |
| et hus i snitt | `elijah-drought/loft` (to rom og en trapp), `naaman-healed/cottage` (en stue med dør), `israel-falls/left` (et rom ingen bor i, med en dør som slår) |
| folk på vei bort | `israel-falls/exiles` (rekker som går, i to lag) |
| en by som er beleiret | `israel-falls` (`samaria`, `siege`), `hezekiah-deliverance` (`camp`, `fires`, `ramparts`, som er brystvernet sett innenfra), `nathan-confronts/rabbah` (en mur med skyttere) |
| noe som går i stykker | `kingdom-divided/mantle` (en kappe i tolv), `second-deportation/bits`, `josiah-reform/rag` (klær som blir revet) |
| en bokrull | `hezekiah-deliverance/scroll` (bredt ut på gulvet), `josiah-reform` (`book`, og `unrolled`, som blir så bred at alle ser den) |
| det sterkeste lyset, og det svakeste | `elijah-horeb` (`wildfire`, og `hush`, som er lyden av nesten ingenting), `isaiah-called` (`hem`, `seraph-1`, `smoke-1`, `coal`) |
| Guds hånd eller ord | alltid lys: `jeremiah-called/touch`, `hezekiah-deliverance/passes` (en engel som går gjennom natten) |
| ruiner, og aske | `jerusalem-falls` (`wreck`, og `reek`, som er røyk). Aske er `air: { manna: 0.5 }`. Gress over ruinene: `temple-foundation/tufts` |
| høyden der tempelet sto | `temple-foundation/mound` (med mur foran, og flatt på toppen: sett huset på `y: -142` ved `z: 0.9`) |
| bymuren | sett innenfra: `jerusalem-falls/bulwark` (med hullet i `hole`). Stykke for stykke: `nehemiah-walls/rampart` (`s1` til `s8`, `ends`, `rubble`) med `port` (`burnt`, `door-l`, `door-r`, `bar`) |
| øyne som lukkes | `jerusalem-falls/lids` (`top` og `bottom`), foran alt |
| hus som brenner og blir svarte | `jerusalem-falls` (`quarter` med `homes`, `char` og ild, og `pyre`) |
| folk av lys, som er borte | `like` med lyse `tones` og `lit: true` (`lamentations`) |
| graver som åpner seg | `ezekiel-dry-bones/tomb-1` (`lid`, `light`) |
| en hånd som skriver | `belshazzar-feast/hand`. Fingertuppen er i 0 0, så den settes der streken er |
| vekt, dager som slukner, noe som deles | `belshazzar-feast` (`weighed`, `counted`, `divided`) |
| lysestaken fra tempelet | `haggai-zechariah` (`candle`, og `light-1` til `light-7`, som tennes hver for seg) |
| streker som teller dager | `nehemiah-walls/marks` (sju og sju) |
| det noen forklarer | `law-read/means-1` til `means-3` (et tegn som blir et bilde) |
| en rull som brenner, blir skåret opp, blir hel igjen | `scroll-burned` (`strip-1`, `rod-r`, `brazier`, `knife`) |
| en rull og en bok med linjer som lyser én for én | `one-line-missing` (`old`, `new`), `stone-in-the-cave` (`sheet-1`, `codex`), `sheets-bound` (`long`, `sheet-1`, `bound`, `shut`) |
| en hule med krukker, sett innenfra | `into-the-cave` (`cave`, `shaft`, `jar-1` med lokk og lys, `shards`, `settle`, `moab`). Utenfra: `stone-in-the-cave/cliff` |
| en skrivestue, ei stor bok, et kloster | `monks` (`scriptorium`, `frame-1`, `great-1`, `leaf-1`, `abbey`), `jerome` (`rolls`, `books`, `nave`) |
| et verksted med trykkpresse | `press` (`workshop`, `press-1`, `types`, `ball-1`, `pile`, `rope`) |
| en borg om natten, et vindu med lys | `wartburg` (`castle`, `candle-1`, `house`, `panes`, `unlit`) |
| år som går mens noen sparer | `barefoot` (`year`, `savings`, `cot`) |
| løvhytter, hus med noe på taket | `law-read` (`arbor-1`, `roofs`) |
| kalver, og et fjøs | `malachi` (`calf-1` til `calf-3`, `stall`) |
| **kartet over Middelhavet** | `alexander-conquers/chart` (landene er `f1` til `f6`), og veiene over det: `roman-roads/net`. Et sted ligger i `x = -210 + (lengde + 10) * 6` og `y = -120 + (50 - bredde) * 9`: Roma er -75, -47 og Jerusalem 61, 44 |
| en hær som kommer mot deg | makedonere: `alexander-conquers/phalanx`. Romere: `pompey-jerusalem/legion`, med ørnen i `aquila` |
| tempelet slik det er i evangeliene | `herod-king/temple` (`wings`, `front`, `steps`, `glow`), med søylegangen `porch` |
| et tomt rom av stein med lys i | `pompey-jerusalem/bare` (`shaft`) |
| et vanlig rom, med en stripe sol | `annunciation/room` (`beam`), og kverna `annunciation/quern` |
| himmelen full av engler | `shepherds-visit` (`host-1`, og `glory`, som er strålene rundt én engel) |
| Betlehem på et høydedrag, med lys i en hule | `shepherds-visit/town` (`open`) |
| ei elv folk står i til livet | `jesus-baptism` (`river` bak dem, `stream` foran), med `drops` og siv (`reeds`) |
| himmelen som åpner seg | `jesus-baptism/rift` (`open`, `rays`), og duen `jesus-baptism/dove` (`wing-l`, `wing-r`) |
| fristeren | `jesus-temptation` (`shade` med `arm`, og `shade-low` på bakken) |
| stein som ligner brød | `jesus-temptation` (`forty` med `s1` til `s5` og `b1` til `b5`, og `loaf-1` i stort) |
| toppen av et fjell | `jesus-temptation/peak` og `transfiguration/summit` |
| et bord med begre, steinkar, ei øse | `water-wine` (`cups`, `kar-1` med `water` og `wine`, `ladle`), og blomster på snor (`garland`) |
| et flatt tak, og klesvask i vinden | `nicodemus` (`rooftop`, `wash`), og løv som blåser forbi (`blown-1`) |
| **jorda sett utenfra** | `nicodemus/earth` (`l1` til `l4` er lys over landene) |
| en kilde som springer opp | `samaritan-woman/springs` (`s1` til `s3`) |
| en bymur med åpen port, en hvit åker | `samaritan-woman` (`gate`, `harvest`) |
| stranda ved Galileasjøen | `disciples-called/shore` (`sea`, `foam`, `sand`), fotspor (`steps-1`) og garn (`net-1`, `mending`) |
| en grønn høyde de sitter på | `sermon-mount/slope`, og byen på fjellet: `sermon-mount/uptown` (`lights`) |
| en liljeblomst, et kar over en lampe, to hus og en flom | `sermon-mount` (`lily-1`, `stand`, `bushel`, `on-rock`, `on-sand`, `torrent`) |
| tusenvis av folk i gresset | `feeding-5000/plot-1` (`folk`, `bread`), og kurver (`korg-1` med `full`) |
| en hånd som tar tak i en annen | `walking-water/grip`, foran `day-1/dark` |
| et hus som bygges på en stein, og en mørk port | `peter-confession` (`stone` med `c1` til `c3`, `gates`) |
| et lys som blir sterkere | `transfiguration/radiance` (`r1` til `r3`, `beams`), og ei sky som dekker alt (`bright`) |
| en kve med åpning, og en ulv med øyne i mørket | `good-shepherd` (`kve` med `back`, `left` og `right`, `wolf-1` med `eye`), og gress med blomster (`meadow`) |
| en som er svøpt i tøy, og strimlene som faller av | `lazarus-raised` (`wrapped`, `strip-1`) |
| et tre å klatre i | `zacchaeus/tree` (`trunk`, `limb`, `crown`), med løv foran (`leaves`) og blad som faller (`leaf-1`) |
| ei kiste med gull, et rikt hus | `zacchaeus` (`chest-1` med `lid` og `gold`, `house` med `rich`) |
| kapper på veien | `triumphal-entry/carpet` (`c1` til `c8`) |
| et bord med penger, og penger som triller, et bur med duer | `triumphal-entry` (`stall-1`, `spill-1`, `cage-1` med `bars` og `birds`) |
| **rommet ovenpå, og bordet** | `last-supper` (`loft` med `window` og `door`, `table` med `dishes`) |
| et brød som brytes, og et beger som lyser | `last-supper` (`loaf` med `left` og `right`, `bits` med `b1` til `b12`, `cup` med `glow`) |
| føtter i et fat, et håndkle, spor over gulvet | `foot-washing` (`feet-1` med `dirt`, `basin` med `clear` og `murky`, `towel`, `track`) |
| begeret han ber om å slippe | `gethsemane/cup` (`shade`, `dark`) |
| mange med fakler og spyd i mørket | `gethsemane/crowd` (`back`, `fires`), og et linklede på bakken (`mantle`) |
| **Jesus på korset, og de to andre** | `crucifixion` (`hung` med `head` og `light`, `other-1`, `other-2`), på høyden `golgotha`. Bare i det som handler om korsfestelsen |
| en kjortel som veves ovenfra og ned, terninger | `crucifixion` (`tunic` med `w1` til `w5`, `lot-1`, `lot-2`) |
| et tøy som revner ovenfra, en sprekk i fjellet | `crucifixion` (`rent` med `r1` til `r6`, foran `temple-dedication/veil-l`, og `split`) |
| en som bæres i lin, et segl på en stein | `jesus-burial` (`linen`, `shroud`, `seal`) |
| et hjerte som brenner | `emmaus-road/burns-1` |
| det profetene sa, i fire bilder | `emmaus-road` (`told-1` til `told-4`) |
| et bål av glør med fisk på, et garn fullt av fisk | `peter-restored` (`coals` med `embers` og `food`, `haul`) |
| en som svømmer | `peter-restored/swim` foran ham |
| et minne i ei boble | `peter-restored/memory` (`fire`, `peter`, `maid`, `rooster`) |
| veier ut fra ett sted | `great-commission/ways` (`w1` til `w7`), og `near`, som er et lys til ved siden av hvert på `nicodemus/earth` |
| et langt bord ute, sett fra enden | `early-church-life` (`table` med `t1` til `t7`, som vokser mot leseren, `lamps`, `place`, `board`) |
| himmelen som åpner seg | `stephen-martyred` (`open` med `rays` og `light`, `bank-l`, `bank-r`) |
| klær i en haug | `stephen-martyred/heap` (`c1` til `c6`) |
| en vogn, en oase, vann midt i ørkenen | `ethiopian-eunuch` (`wagon` med `back` og `hood`, `panel` med hjulene, `oasis`, `pool`). Det han leser: `reads` med `lamb`, `cross` og `dawn` |
| et hus med flatt tak, sett utenfra, en duk full av dyr | `peter-vision` (`house`, `sheet`) |
| lenker, en jernport, noen som banker | `peter-prison-escape` (`links-1`, `irongate` med `left` og `right`, `knock-1`), `philippi-prison/irons` |
| et kart med en rute | `paul-journey-1` (`chart`, `route` med `r1` til `r7`, `towns`, `lights`) |
| land under føttene der stoppet er sjø | `paul-journey-1/soil`, `john-patmos/crag` (en øy av stein) |
| land på den andre siden av havet | `macedonian-call/beyond`, `john-patmos/coast` med sju byer (`c1` til `c7`) |
| et fengsel innenfra, stokken, noter | `philippi-prison` (`jail`, `grille-1`, `stocks`, `note-1`, `note-2`) |
| støtter av guder, et alter med en plate, et tempel på en høyde | `paul-athens` (`idol-1` til `idol-3`, `altar`, `heights`) |
| et brev | rullet med segl: `romans-written/roll-1`. Brettet ut: `corinthians-written/sheet`. I en veske: `romans-written/satchel` |
| en kropp i deler, et øye, et øre, et speil | `corinthians-written` (`body`, `eye`, `ear`, `mirror` med `dim` og `clear`, `three`) |
| Roma, om dagen og om natten | `romans-written/rome` (`l1` til `l4` er lysene) |
| en stue med dør ut mot gata | `paul-rome` (`rental`, `leaf-l`, `leaf-r`, og `outside` med `street` og `night`) |
| ei høne, kyllinger | `jerusalem-destroyed` (`hen` med `head`, `wing-l` og `wing-r`, `chick-1`) |
| lysestaker, stjerner i en hånd | `john-patmos` (`stand-1`, `stars` med `s1` til `s7`) |
| den hellige byen, en perle | `revelation-written` (`city` med `gates` og steinene `g1` til `g12`, `pearl-1`) |
| ei elv som kommer mot leseren, frukt, et blad, en kopp vann | `river-of-life` (`river`, `fruits` med `f1` til `f12` som passer i `fall/life`, `leaf-1`, `cup-1`) |
| en åker der noe vokser | `growing-seed` (`soil`, og `grain-1`, som er ett strå med `root`, `blade`, `stem`, `green` og `gold`), `sower` (`furrows`, `path`, `shallow`, `thorny`, `deep`, `seed-1`, `bramble-1`, `yield-1` til `yield-3`), `weeds` (`weed-1` ved siden av kornet, `barn`) |
| en vingård | `vineyard-workers` (`rows`, `earth`), `tenants` (`tower`, `press`, `wall`), et fikentre fra bart til fullt av frukt: `fig-tree/tree` |
| et festbord med lamper over | `great-banquet` (`table` med `food`, `lamps` med `flames`), med `water-wine/arcade` og `garland` bak er det et bryllup |
| ei dør i natten | `ten-virgins/portal` (`leaf-l` og `leaf-r` går opp med `wide`), `wedding-feast/darkdoor` (mørket utenfor). `friend-midnight` viser hvordan døra brukes fra begge sider |
| en lampe på fot, og en å bære | `lamp/stand`, `ten-virgins/lykt-1` med `krus-1` |
| ei kiste i jorda, ei perle, et garn fullt av fisk | `treasure` (`box`, `rim`, `mound`, `pearl`, `net`, `fish-1` til `fish-4`, `pail`) |
| en deig som hever, og brød | `leaven` (`trough`, `dough`, `cloth`, `board`, `bread-1`) |
| ei gjeldsrulle, og noe som blir revet i stykker | `unforgiving-servant` (`debt` med `paper`, `roll`, `scrap-1` til `scrap-3`, `slip`) |
| et tårn som ikke blir ferdig | `tower-king` (`turm`, `scaffold`, `ugras`) |
| et hus som raser i en flom | `house-rock` (`fjell`, `sand`, `house-a`, `house-b`, `flom`, `plank-1`) |
| ei kløft ingen kommer over | `rich-man-lazarus` (`chasm`, `embers`), og porten med gitter: `port` |
| ei kappe som revner, en vinsekk som sprekker | `new-wine` (`kappe`, `sekk-gammel`, `sekk-ny`, `vinflekk`) |
| noe ondt som er i et hus | `empty-house` (`vind-1`, `hus` med `lit`, `dim`, `flowers` og `dirt`) |
| ei lita mynt, mynter på snor, en kost | `lost-coin` (`coin`, `string` med `c1` til `c10`, `broom`) |
| et fjell med en avsats, en sau over skuldrene | `lost-sheep` (`cliff`, `bush`, `carried`) |
| mange folk i ruter: de som var sultne, syke, i fengsel | `sheep-goats` (`stage`, `cell`, `grid`) |
| en synagoge innenfra | `synagogue-capernaum` (`sal` med `flame` og `rays`, `pult`), og landet rundt om natten med sju vinduer som kan tennes: `villages` med `l1` til `l7` |
| et tak som blir åpnet, en båre, et tau | `through-the-roof` (`hus` med `r1` til `r4`, `mat`, `rope-1`, `bit-1`) |
| det de får når noen blir frisk | lys fra hånd til hånd: `woman-hem/thread`. En stemme med farge: `deaf-mute` (`say-1` til `say-5`, og den grå: `dull-1`, noter: `note-1` til `note-3`). Ei hånd som får fargene igjen: `withered-hand/hand` |
| det en blind hører, og det han ser først | ringer i mørket: `born-blind/sound-1` oppå `jerusalem-falls/lids`. Øyelokkene åpner seg på et menneske, aldri på et øye |
| en dam med trapper, ei søylegang | `bethesda/dam`, `born-blind/siloa` |
| vann sett gjennom | `great-catch` (`deep` og `lip`, med båten høyt oppe), og garnet med fisk i: `bag` med `f1` til `f8` |
| en fisk som åpner munnen, en krok | `coin-in-fish` (`fish` med `jaw`, `line`, `bub-1`) |
| et hus med gitter som blir åpnet, en by som deler seg | `strong-man` (`keep` med `l`, `r`, `inside` og `bars`, `hill` med `left` og `right`) |
| brostein sett rett ned, sko, blad som faller | `bent-woman` (`floor`, `own`, `shoes-1`, `petal-1` til `petal-3`, `leaf-1` til `leaf-3`), og en okse i stallen: `stall`, `trough` |
| et tre som visner fra rota, et fjell som løftes | `withered-fig` (`tree` med `grey1` til `grey3`, `l1` til `l5` og `b1` til `b5`, `mount`, `sea`) |
| små hunder, et lavt bord, kysten ved Tyros | `canaanite-woman` (`pup-1`, `pup-2`, `board`, `coast`) |
| palmer, ei kappe på bakken | `bartimaeus` (`palm-1` med `crown`, `cloak`, `thrown`) |
| tronen, de tjuefire og de fire skapningene | `throne-room` (`throne` med `rays`, `bow`, `seat`, `light` og lynene `b1` til `b3`). Hele salen settes opp av `throneCast()` og `throneFirst()` i `walk-kit.js`, se `vandring.md`. Andre troner: `white-throne/whitethrone`, `four-beasts/firethrone` med ei elv av ild, `letter-pergamon/highthrone` med røyk |
| Lammet | `lamb-scroll/lamb` (`glow`, `legs`, `body`, `head`, `horns`, `mark`), og bokrullen med sju segl: `scroll` |
| vogna med hjul og skapninger | `ezekiel-wheels/chariot`, og `chariotMoves()` i `walk-kit.js` får den til å gå. Skya den kommer i: `stormcloud` |
| en drage, et dyr med mange hoder | `woman-dragon/dragon` (`h1` til `h7`), `beast-sea/beast`, `great-babylon/scarlet`, `four-beasts` (`lion4`, `bear4`, `leopard4`, `fourth` med ti horn og det lille) |
| en vær og en geitebukk med horn som brekker | `ram-goat` (`ram8`, `goat8`) |
| en hest som kan stå og trave | `myrtle-horses` (`steed-red`, `steed-sorrel`, `steed-white`), `four-chariots` (`steed-black`, `steed-dapple`, og vogna `car-1`), med `trots()` i `walk-kit.js` |
| en by som står, og den samme i grus | `three-angels` (`babel` med `t1` til `t5`, `rubble`), i brann: `great-babylon/blazing`, `gog-magog/firerain`. En åpen by: `measuring-line/homes-1` |
| ild foran og bak, et hav av ild | `measuring-line` (`fire-back`, `fire-front`), `white-horse/firelake`, `glass-sea/glassfire` |
| ei bok som åpnes, ei bokrull som rulles ut | `white-throne/ledger-1`, `beast-sea/lifebook`, `ezekiel-scroll/wescroll`, `flying-scroll/bigscroll` |
| ei hånd ovenfra | `ezekiel-scroll/godhand`, og den som skriver på veggen: `belshazzar-feast/hand` |
| ei krone av blad, hvite klær, en turban | `letter-smyrna/lifecrown`, `lamb-wedding/gown`, `joshua-satan` (`festrobe`, `cleanturban`) |
| et tempel som er målt før det finnes | `new-temple` (`plan`, `hightemple`, `rod`, `cord`) |
| et hull i jorda med lokk, ei lenke | `thousand-years` (`deep-pit`, `pitlid`, `chain`), `seven-trumpets/pit` med røyk og `locust-1` |
| et tre alle bor i, og stubben av det | `tree-dream/worldtree`. Myrter i blomst: `myrtle-horses/myrtle-1`. Trær som bærer hver måned: `river-temple/lifewood-1` |
| en mann som lyser | `daniel-tigris/shiningman` (`face`, `raised`) |
| vind som en kan se | `four-chariots/swirl-1`, og den fra de fire hjørnene: `sealed-144/gust-1` |
| et hus som raser, stein for stein | `flying-scroll` (`thiefhouse` med `roof`, `beam-1` til `beam-5` og veggene, `heap`) |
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

- **saul-king** · kort · Han leter etter noen esler, som går rett bak ham. Loddet går over tolv faner og stanser på ham, og så er han borte. De finner ham i bagasjen.
- **david-anointed** · kort · Sju brødre går forbi, én etter én, og hornet vil ikke renne. Gud ser på hjertet. Den minste er ute hos sauene.
- **david-goliath** · stor · En gutt, en kjempe og fem glatte steiner.
- **david-jonathan** · øyeblikk · Kappen, buen og beltet går fra den ene til den andre.
- **david-spares-saul-1** · kort · En mørk hule, og kongen som går inn alene. Kniven løftes, og tar en flik av kappen. Så står de med dalen mellom seg, og fliken er i dagslyset. *Pass på:* 24 i vår nummerering, altså ett vers mer enn i mange utgaver.
- **jerusalem-capital** · øyeblikk · Høyden skåret opp, så vannsjakten synes. Lysene går opp gjennom fjellet mens vaktene ser den andre veien.
- **ark-jerusalem** · kort · Oksene snubler, Ussa tar i arken og dør der. Tre måneder i et hus der alt blomstrer. Så danser kongen, og Mikal ser det fra vinduet. *Pass på:* Ussa faller, og alle stanser. Ingen forklaring.
- **davidic-covenant** · øyeblikk · Kongen bor i sedertre, arken i et telt. Han vil bygge et hus, og får et: et lys som går fra konge til konge til det blir en stjerne.
- **nathan-confronts** · stor · Et vindu med lys i. Uria bærer brevet om sin egen død, og faller under muren. Natan forteller om det ene lammet, kongen reiser seg i sinne, og så peker fingeren på ham. Lampen til barnet slukner. *Pass på:* Batseba er bare en skygge bak et klede. Lammet blir tatt, og vi ser et tomt sted der det lå. Historien er lang (71 sekunder) fordi den har med hva han gjorde.
- **solomon-wisdom** · kort · En drøm om natten, og hva han ber om. To kvinner og to barn, og det ene dør. Sverdet over barnet, og hun som gir slipp. *Pass på:* Sverdet løftes og blir i lufta. Det døde barnet er grått, og blir båret bort.
- **temple-dedication** · kort · Huset bygges uten at en hammer høres. Arken bæres inn, og skyen fyller det. Så ber han for dem som skal be mot dette huset, også den fremmede.
- **queen-sheba** · kort · Kameler med gull og krydder, og en dronning med spørsmål. Hver knute hun legger fram, blir en fugl. Hun hadde bare hørt halvparten.

## Det delte kongeriket

- **kingdom-divided** · øyeblikk · En kappe revet i tolv. Ti faner går, to blir igjen, og veien sprekker mellom dem.
- **elijah-drought** · kort · Ravnene med brød, bekken som tørker, og enken med krukken som aldri blir tom. Så dør gutten hennes, og Elia bærer ham opp trappa. *Pass på:* Gutten ligger stille under et teppe. Det siste bildet er at han løper ned.
- **elijah-baal** · stor · To altere. De roper hele dagen, og det er stille. Så tre ganger vann over veden, og ild fra himmelen. En sky så liten som en hånd, og regnet. *Pass på:* Det som skjer i 18,40, er ikke med.
- **elijah-horeb** · kort · En engel med brød og vann. Vinden, jordskjelvet, ilden, og så noe nesten uten lyd. Sju tusen som ikke har bøyd kne, og kappen over Elisja. *Pass på:* Han sover under busken og får mat. At han ønsker å dø (19,4), er ikke med.
- **elijah-taken** · kort · Kappen deler elva, vognen av ild, og kappen som daler ned til den som er igjen. Elva deler seg en gang til.
- **naaman-healed** · kort · En liten jente vet råd. Hester og vogner foran et lite hus, og en general som blir sint og som må bade sju ganger.
- **jonah-nineveh** · stor · Feil vei, med båt. Stormen, og fisken. Inne i fisken: mørke, en bønn, et lys. Så byen, som hører etter, og en sur profet under en plante. *Pass på:* Han blir løftet over ripa og er i fisken med en gang.
- **amos-prophet** · øyeblikk · De på benkene av elfenbein, og han som ligger under dem. En gjeter peker, og retten fosser fram som vann.
- **isaiah-called** · kort · Fliken av en kledning fyller hele helligdommen. Seks vinger, røyk, og kullet fra alteret. «Her er jeg.» *Pass på:* Gud er lys, og ingen sitter på tronen. Serafene er vinger og lys.
- **ahaz-judah** · øyeblikk · Et kongehus som skjelver som trær i vinden, og et tegn: et barn. Så sender han gullet til Assyria likevel (2 Kong 16,8). *Pass på:* 16,3 er ikke med.
- **israel-falls** · øyeblikk · Tre år med leirbål rundt byen. Lange rekker går bort. Et tomt hus, en dør som slår i vinden, og en dukke på gulvet.
- **hezekiah-deliverance** · kort · Tre menn roper opp mot muren, og kongen brer brevet ut foran Gud. Én natt: et lys går gjennom leiren, og bålene slukner. Om morgenen ligger de der, og ingen roper lenger. *Pass på:* De døde ligger som de sov. Ingen sår.
- **jeremiah-called** · øyeblikk · En gutt som sier han er for ung. En hånd av lys på munnen hans, en gren av mandeltre, og en gryte som koker over fra nord.
- **josiah-reform** · kort · De setter huset i stand og finner en bokrull i haugen. Kongen hører den og river i stykker klærne sine. Så hører alle den. Støttene faller, og de holder påske. *Pass på:* 23,20 er ikke med.
- **second-deportation** · øyeblikk · Karene slås i stykker på hylla der de sto. Kongen, moren hans og ti tusen går. De fattigste er igjen, og én av dem planter noe.

## Eksilet

- **jerusalem-falls** · kort · Det siste brødet deles på to. Tårnene vokser bak muren, og huset på høyden lyser over alt sammen. Muren brister, kongen flykter, og alle løper fra ham. I Ribla ser han sønnene sine for siste gang. Så brenner huset. *Pass på:* Soldatene stiller seg foran sønnene, og så er de borte. Vi ser med øynene hans, og de lukkes (25,7). Han går siden med et bind for øynene.
- **lamentations** · øyeblikk · Én sitter i ruinene en hel natt. De som pleide å gå der, går forbi som lys. Så blir det morgen, tre ganger, og noe vokser mellom steinene.
- **ezekiel-dry-bones** · kort · En dal med tørre bein. En lyd, og de finner hverandre; én arm prøver seg først som bein. De får kropp og ligger grå. Vinden fra fire kanter, og et helt folk som står der. Gravene åpner seg, og de går hjem. *Pass på:* Rolig og undrende, ikke skummelt.
- **fiery-furnace** · stor · Støtten av gull, hornene, og alle som bøyer seg, unntatt tre. Ovnen. Kongen teller: tre gikk inn, og fire går omkring. *Pass på:* Mennene ved ovnen (3,22) er ikke med.
- **belshazzar-feast** · kort · Begrene fra tempelet på et festbord. En hånd av lys skriver på veggen, og sangen faller i gulvet. Vismennene snur på hodet. Daniel vil ikke ha gavene, og viser hva ordene er: telt, veid, delt. Samme natt slukner lampene. *Pass på:* Skriften er tegn ingen kan lese. Kongens krone triller, og det er slutten hans.
- **daniel-lions** · stor · Det åpne vinduet, tre ganger om dagen, og de som spionerer. Steinen, seglet. Natten med løvene og engelen, og en konge som ikke får sove. *Pass på:* 6,25 er ikke med.

## Hjemkomsten

- **cyrus-decree** · øyeblikk · Et brev går ut til alle kanter, og ved elvene i Babel løfter noen hodet. Karene telles opp igjen. De som gikk bort i rep, går hjem uten.
- **temple-foundation** · øyeblikk · De unge jubler, og de gamle ser huset som sto der. Gleden og gråten er to bånd som tvinner seg til ett, og ingen kan høre forskjell.
- **haggai-zechariah** · øyeblikk · En pung med hull i foran et panelt hus. Lysestaken, de to oliventrærne, og oljen som renner av seg selv. Fjellet som blir en slette foran Serubabel.
- **second-temple** · øyeblikk · Huset vokser mens stattholderen spør hvem som har gitt dem lov. En gammel mann sitter på en stein og ser på. Så går døra opp, og to som ikke er herfra, får plass ved bordet.
- **esther** · stor · En foreldreløs jente blir dronning. Loddet, brevet, og et valg. Hun går inn uten å være kalt, og septeret løftes. *Pass på:* Galgen og kampene er ikke med. Slutt med festen i 8,16–17.
- **nehemiah-walls** · kort · Porten som brenner, sett i vinen til kongen. En rytter rundt ruinene om natten. Så bygger hver familie foran sitt eget hus, og en rev prøver muren. Murskje i den ene hånden og sverd i den andre. Femtito streker, og porten lukkes.
- **law-read** · kort · Fra det blir lyst til midt på dagen leses det høyt. Et tegn ingen skjønner, blir et bilde når noen forklarer det. De gråter, og får beskjed om å gå hjem og feste. Løvhytter på alle tak, og lys i dem.
- **malachi** · øyeblikk · Noen snakker sammen i natten, og navnene deres blir skrevet opp. En sol som går opp med vinger, og kalver som hopper ut av fjøset. En far og et barn som snur seg mot hverandre.

## Mellom testamentene

- **alexander-conquers** · øyeblikk · Rytteren som ikke stanser, og landene som går forbi bak ham. Et kart som fylles. Så kommer hesten alene, og fire generaler river kartet i stykker. Igjen er et språk alle forstår. *Uten vers.*
- **septuagint** · øyeblikk · Det første ordet i Bibelen, fra høyre. Tegn etter tegn flytter seg til en ny rull og leses fra venstre. Så ut med skip, og hjem til dem som ikke lenger kunne hebraisk. *Uten vers.* Bokstavene er de ekte: «I begynnelsen» på hebraisk og på gresk.
- **temple-rededication** · øyeblikk · Et bilde som ikke hører hjemme der, og en lysestake i mørket bak det. Én liten krukke er nok, og de feirer i åtte dager. *Uten vers.* Joh 10,22 nevner festen.
- **pompey-jerusalem** · øyeblikk · Steinene flyr, og presten går ikke fra alteret. Så drar Pompeius forhenget til side, og rommet er tomt. *Uten vers.*
- **herod-king** · øyeblikk · Krona han får av Roma, er for stor. Han bygger høyere og høyere, skyggen av krona vokser, og de som står ved siden av ham, blir borte én etter én. Til slutt en stjerne han ikke har bestilt. *Uten vers.*
- **roman-roads** · øyeblikk · Sand, grus, og stein på stein. Fra Roma til alle kanter. Soldater går på dem, og en dag kommer en mann med en stav. *Uten vers.*

## Jesus

- **annunciation** · kort · Hun maler korn i en stripe av sol fra vinduet. Så kommer det et lys som ikke er fra vinduet. Kongene fra David tenner hverandre, én etter én, og lyset havner i en vugge og slukner ikke. Hun svarer ja, og et lite lys er igjen hos henne når rommet er vanlig igjen.
- **jesus-birth** · stor · Keiserens bud, veien, og hus etter hus uten plass. Stallen. Så ligger han i krybben, og alle bøyer seg inn i lyset rundt ham. *Pass på:* Han er et barn som alle andre, og lyset er svakt. Slik er det i alle stoppene etter.
- **shepherds-visit** · kort · Gutten teller sauene ved bålet. Én engel, og så hele himmelen full. De løper, og lammet løper etter. Når de har vært i stallen, forteller de det i hver gate, og det blir lys i vindu etter vindu.
- **magi-visit** · stor · En stjerne ingen har sett før. Kamelene, ørkenen, Herodes i palasset. Stjernen stanser over et lite hus. De drar hjem en annen vei. *Pass på:* Barnemordet er ikke med.
- **jesus-baptism** · kort · En kø bak elva. De går ned én etter én, og det vannet tar av dem, driver bort. Han står i køen som de andre. Johannes vil ikke først. Så er det helt stille, og himmelen åpner seg.
- **jesus-temptation** · kort · Han legger én stein for hver dag, førti i alt. En skygge kommer over dem, og de ligner brød. Alle rikene lyser i gull fra et fjell, og krona henger rett over hodet hans, om han bare kneler. Så kommer englene med mat. *Pass på:* Fristeren er en skygge og ikke noe mer. Tempelmuren (4,5–7) er ikke med.
- **water-wine** · kort · Tre begre blir fulle, og krukka er tom. Tjenerne fyller seks kar til randen. Øsa kommer opp av karet med vann og får farge på vei opp. Bare tjenerne vet det, og de ser på ham midt i festen.
- **nicodemus** · øyeblikk · En lampe gjennom gatene, og han gjemmer den når noen går forbi. På taket: hvordan kan en gammel mann bli født, og vinden som tar i klesvasken og flammen. Et lys faller mot jorda, og det brer seg over alle landene. Han går hjem i soloppgangen uten lampe.
- **samaritan-woman** · kort · De andre kommer sammen før det blir varmt, og hun kommer alene midt på dagen. En kilde springer opp i henne. Bak henne står de fem hun har hatt, og den sjette med ryggen til, og Jesus går ikke. Hun glemmer krukka og løper, og til slutt sitter hun midt blant alle de andre.
- **disciples-called** · kort · Et garn som kastes. Så et garn med mennesker i. Peter lar sitt gli ned i vannet. To brødre går i land, og faren står igjen i båten med garnet i armene. Fem rekker med fotspor går videre.
- **sermon-mount** · kort · Den fattige, hun som sørger, og han ingen spør: de får hvert sitt lys. Byen på fjellet, og et barn som løfter karet av lampa. Kong Salomo ved siden av en lilje, med en fugl på krona. To hus i storm. Om kvelden går alle hjem med hver sin lampe.
- **storm-calmed** · stor · Kveld, og de legger ut. Bølgene blir høyere enn båten, og han sover i akterenden. Så reiser han seg, og havet blir et speil med stjerner i.
- **feeding-5000** · kort · Matpakka til en gutt, talt: fem brød og to fisker. Hver halvdel er et helt brød. Folket sitter i grupper som blomsterbed, og alle får. Tolv kurver, og gutten foran dem med et brød i hånden.
- **walking-water** · kort · Han ber alene på fjellet, og båten får vinden mot seg. Et lys kommer over vannet, og de skriker. Peter går, til han ser på bølgen. Alt blir svart, og en hånd tar tak. *Pass på:* Han synker, men vi ser bare hånden.
- **peter-confession** · øyeblikk · Tre svar andre har gitt: døperen, vognen av ild, mandelgreinen. Så blir det stille, og Peter sier sitt. På steinen blir det et hus, og porten til dødsriket åpner seg og må lukkes igjen.
- **transfiguration** · øyeblikk · De sovner mens han ber. Lyset blir sterkere og sterkere, og to til står i det. Peter vil bygge tre hytter. En sky gjør alt hvitt. Så er det en hånd på skulderen, og han er alene, som han alltid var.
- **good-samaritan** · stor · Veien ned. Én ligger igjen. Prest og levitt går i en bue. Så olje, forbinding, esel, vertshus og to denarer. *Pass på:* Overfallet er skygger som løper bort.
- **good-shepherd** · kort · En åpning i en mur, og ingen dør i den. Sauene følger stemmen og ikke den fremmede. Om natten legger han seg i åpningen. Den leide løper, og ulvene kommer. Staven ligger igjen på bakken, og sauene er der alle sammen. Så er han der i soloppgangen, og andre sauer kommer til.
- **prodigal-son** · stor · Halvparten av alt i en sekk. Festen, regningen, grisene. Han øver på hva han skal si hele veien hjem, og faren løper. Den eldste står utenfor.
- **lazarus-raised** · kort · Martha møter ham på veien, og så Maria, og han gråter med dem. Steinen rulles bort, og kald luft siger ut, så de rygger. Han roper, og Lasarus kommer ut med tøyet rundt seg. De løser det av ham. *Pass på:* Vi ser ham først når han går.
- **zacchaeus** · kort · Han hopper bak ryggene deres og ser ingenting. Han løper foran og klatrer opp i et tre, og blir den som blir sett. Middag hos ham. Kista åpnes, og halvparten går ut igjen til dem som mumlet.
- **triumphal-entry** · kort · Et esel med føll, kapper på veien og greiner fra trærne. I tempelet velter han bordene, pengene triller, og duene slipper ut. De blinde og de lamme kommer inn der bordene sto. Barna roper fortsatt når noen ber dem slutte.
- **last-supper** · kort · De følger en mann med en vannkrukke til et rom ovenpå. Et brød blir til tolv biter. Én får sin, reiser seg og går ut i natten, og plassen hans er tom. Så går begeret rundt.
- **foot-washing** · kort · Skitne spor over gulvet, og et fat ingen vil røre. Han tar det. Vannet blir brunt og føttene rene. Peter trekker føttene til seg, og så vil han ha hender og hode vasket også. Han vasker Judas som de andre. Til slutt tar de fatet selv.
- **gethsemane** · kort · Et beger henger over ham mens han ber, og det blir ikke tatt bort. Tre ganger kommer han tilbake, og de sover. Så tar han begeret i hendene. Fakler mellom stammene, et kyss, og alle løper. Et linklede og en fakkel ligger igjen i hagen.
- **crucifixion** · kort · Slik den står i evangeliene, og Jesus henger på korset. Han segner under korset, og Simon må bære det. Tre hammerslag, og korset reises. Kjortelen er vevd i ett ovenfra og ned, og de river den ikke. Røveren vender hodet mot ham. Moren og Johannes. Midt på dagen blir det mørkt, og lyset rundt ham slukner. Han bøyer hodet. Forhenget revner, ovenfra og ned. *Pass på:* Ingen sår å se, og ingen nagler eller spyd. Vegard justerer den etterpå.
- **jesus-burial** · øyeblikk · Et hvitt lerret løftes opp til ham, og de bærer ham gjennom hagen. Steinen rulles for. To kvinner sitter rett overfor og ser hvor det er, til det er natt. Neste dag kommer vaktene med seglet.
- **resurrection** · stor · Før det lysner, med velluktende salver. Hvem skal rulle steinen bort? Tomt, og kledet lagt sammen. Maria i hagen, og navnet hennes.
- **emmaus-road** · kort · To går bort fra byen, og en tredje med hette går sammen med dem. Det profetene sa, reiser seg langs veien, og et hjerte begynner å brenne i dem. Et brød brytes, og de kjenner ham, og han er borte. De løper hele veien tilbake.
- **peter-restored** · kort · En hel natt uten fisk, og så et garn som ikke revner. Peter hopper i sjøen med kappen på. På stranda brenner et bål som ligner det han sto ved da han nektet. Tre spørsmål, og for hvert svar blir minnet mindre og sauene flere. Så får han staven.
- **great-commission** · øyeblikk · Elleve kneler på et fjell, og to av dem nøler. Sju veier går ut. Hver tar sin, med hver sin lampe, og ved siden av hver av dem går det en av lys. Til slutt er det to lys på hvert sted på jorda, gjennom kveld og natt og morgen.
- **ascension** · øyeblikk · Han løftes mens de ser på, og ei sky tar ham. De står og ser opp litt for lenge. Sola flytter seg, og en sau ser opp den også. To i hvitt må si fra. Så går de hjem med glede, og en av dem må dras med.

## De første kristne

- **pentecost** · stor · Et stengt rom. Vinden, og en liten flamme over hver av dem. Dørene opp, og hver på torget hører sitt eget språk. *Pass på:* Språkene er farger, ikke bokstaver.
- **early-church-life** · kort · Et bord som vokser mot leseren for hver som kommer med det de har. Lys i vindu etter vindu. Til slutt er det en tom plass ytterst, og den er til leseren.
- **stephen-martyred** · kort · Himmelen åpner seg over rådet, og han ser Jesus stå der. Kappene kastes i en haug ved føttene til en ung mann. *Pass på:* Steinene vises ikke. Det som vises, er kappene, og Saulus som passer på dem. Stefanus kneler i lyset og ber for dem, og så sovner han.
- **ethiopian-eunuch** · stor · En vogn på en øde vei, og et lam som er stumt, i det han leser. Filip løper ved siden av og kommer opp. Lammet blir til et kors og til en morgen. Så er det vann, og Filip er borte i et vindkast.
- **saul-conversion** · stor · Brevene, veien, lyset. Han ledes ved hånden inn i byen, og i tre dager er bildet mørkt. Ananias. Ut over muren i en kurv. *Pass på:* Muren og vinduet kan lånes fra Jeriko.
- **peter-vision** · stor · Lukten av mat, og en duk som kommer ned fra himmelen tre ganger. Tre banker på døra mens han undrer seg. Duken ender som et bord der alle sitter sammen.
- **peter-prison-escape** · stor · De som ber i et hus, og han som sover mellom to soldater. Lenkene faller, porten går opp av seg selv, og Rode blir så glad at hun glemmer å åpne.
- **paul-journey-1** · stor · En strek på et kart, og et lys i hver by de har vært i. Trollmannen som blir blind, okser med kranser, og steinene som ligger igjen da de fant ham. *Pass på:* Ingen ser steinene treffe. De står rundt ham, og han reiser seg og går inn igjen i byen.
- **macedonian-call** · kort · Vinden stenger to veier. Om natten står en mann på den andre siden av havet og ber. Det er en kvinne som er der når de kommer.
- **philippi-prison** · stor · To i stokken som synger midt på natten, og sangen går gjennom veggene. Dørene går opp, og ingen går. Fangevokteren vasker sårene, og alle spiser hjemme hos ham. *Pass på:* Sverdet (16,27) er ikke med, og heller ikke noe som peker mot det. Det som vises, er at Paulus roper, og at alle er der.
- **paul-athens** · kort · Støtter av guder på rad og rekke, og et alter det ikke står noe på. Folk som famler i mørket, og et lys like bak hver av dem. Noen ler, noen går, og to blir med.
- **corinthians-written** · øyeblikk · En kropp i mange biter som ikke vil høre sammen, til det er et hjerte midt i den. Når én fot har vondt, blir alle svake. Så et speil som blir klart, og tre som blir stående.
- **romans-written** · øyeblikk · Et brev i en veske. Føbe bærer det over land og hav, og da det blir lest, blir det lys i hus etter hus i Roma.
- **paul-shipwreck** · stor · Fjorten døgn uten sol og stjerner. Lasten over bord, engelen, brødet han bryter. Skipet går i stykker, og alle 276 kommer i land på planker. *Pass på:* Alle kommer i land. Det er hele poenget.
- **paul-rome** · øyeblikk · En lenke og en åpen dør. Han kan ikke gå ut, men alle kan komme inn. Vaktene skifter, og en av dem blir sittende og høre.
- **jerusalem-destroyed** · øyeblikk · Han ser ut over byen og gråter. En høne roper, og kyllingene løper sin vei. *Pass på:* Det som kommer, vises bare som det han ser gjennom tårene: en ring av bål, og hus som synker. Ingen mennesker er i det. Byen står når historien er slutt, og han går ned i den.
- **john-patmos** · øyeblikk · Sju lys på den andre siden av havet, og han er alene med et brød. Stemmen bak ham, og en som står mellom sju lysestaker. Han faller, og en hånd blir lagt på ham. *Pass på:* Sverdet (1,16) er ikke med.
- **revelation-written** · stor · De som har grått på denne veien, kommer én etter én, og hver tåre blir tatt bort fra dem og satt som en perle i muren. Tolv steiner, porter som aldri stenges, og et lam som er lyset. *Pass på:* 21,8 er ikke med.
- **river-of-life** · øyeblikk · Elva renner fra lyset, forbi alle som er såret, helt fram til leseren. Tolv slags frukt, blader som faller på dem som har vondt, og to som legger fra seg sverdene. Et barn rekker fram en kopp vann.

## På veien boka kom

`/boka-til-deg` (se `book-road.md`) går videre der vandringen slutter. Det som er fortalt på vandringen fra før, er den samme
historien: `law-read`, `septuagint` og `romans-written`. Disse er bare her. Bibelen har ikke vers for det som skjedde etterpå,
så de er uten `verse`, og den som ikke ser bildene, får høre det stoppet sier. Det som går gjennom dem alle, er at det som er
sagt eller skrevet, er lys: i munnen, på rullen, på arket, på trykk.

- **told-by-fire** · kort · Det de hører ved bålet, står i lys over dem. Ei jente som har hørt det, sier det videre ved et annet bål.
- **scroll-burned** · stor · Det kongen har brent, kommer tilbake strimmel for strimmel, og rullen blir lengre enn den var.
- **one-line-missing** · kort · Øyet hopper fra én linje til en som ligner. En annen ser det lenge etterpå og skriver det inn der det er plass.
- **into-the-cave** · kort · De gjemmer rullene og går. Sola går over hula igjen og igjen, og lyset i krukka er der ennå.
- **sheets-bound** · kort · Lange ruller som ingen får med seg, blir ark som er sydd sammen. Nå er alt mellom to permer.
- **jerome** · kort · Han har tre språk på bordet og skriver et fjerde. Det han skriver, blir hørt av folk som ikke kunne lese noe av dem.
- **monks** · stor · Huder blir til sider, og sidene til ei bok så tung at to må bære den. Den som drar av sted med den, kommer ikke fram. Boka gjør det.
- **press** · stor · Én bokstav om gangen, og så hele sida på én gang, og så den samme sida igjen.
- **wartburg** · kort · Et lys i et vindu, natt etter natt. Når det er ferdig, tennes vinduene i husene under borgen.
- **barefoot** · kort · Seks år med småmynter, og så hele veien uten sko. Det hun bærer hjem, blir til noe for mange flere.
- **stone-in-the-cave** · kort · En stein, og lyden av noe som knuser. Linje for linje er det den samme teksten, og tusen år imellom.
- **told-again** · kort · Som ved det første bålet, og nå er det du som er der.

## Ved siden av veien: det Jesus fortalte

Ingen av dem har noe år, så de har ikke noe stopp. De fortelles på siden under `/historier`, i
kapitlet i hvert evangelium som har dem, og i lista over dem som kan ses. Det som går igjen i dem:
**lignelsen selv er historien, og ikke Jesus som forteller den.** Det siste bildet er det han sier den
handler om. Sier teksten et tall, så står det så mange der.

- **sower** · stor · Såmannen og fire slags jord. Ett frø følges i hver: fuglene tar det, sola svir det, tornene kveler det, og til slutt er det tretti, seksti og hundre aks. I det siste bildet er åkeren et menneske.
- **weeds** · stor · Ugresset blant hveten. Det som ikke kan rykkes opp: røttene henger sammen under jorda (`knot`), og det ser leseren.
- **growing-seed** · kort · Bonden sover og står opp, natt og dag, og kornet vokser uten at han vet hvordan.
- **mustard-seed** · kort · Det minste frøet i en hånd, med en maur ved siden av, og så treet fuglene bor i.
- **leaven** · kort · En neve surdeig i tre mål mel, og et helt trau som løfter duken.
- **treasure** · stor · Skatten, perlen og noten, som er tre små historier med samme valg: alt han eier, bæres ut av huset.
- **lost-sheep** · stor · Nittini og én. Kveen har en åpen plass, og det er den som driver ham.
- **lost-coin** · kort · Ti mynter på en snor, og ett hull. Lyset er hele historien, og det er mynten som svarer.
- **lamp** · øyeblikk · En lampe under et kar, og på en stake.
- **friend-midnight** · kort · Den som banker på om natten, og fortsetter til det blir lys.
- **rich-fool** · stor · Kornet vokser til det ikke er plass. Han bygger større, og den natten blir sengen tom. Døden er et lys som går opp, og ikke en som dør.
- **watchful-servants** · kort · De venter med lampene tent, og så er det han som tar på seg forkleet.
- **faithful-servant** · stor · To tjenere i samme hus mens herren er borte.
- **fig-tree** · kort · Tre år uten frukt, og ett år til.
- **great-banquet** · stor · Tre som ikke vil komme, og gata som blir fylt opp av dem ingen ba.
- **wedding-feast** · stor · Kongens bryllup hos Matteus. Byen brenner bak åsen, og mannen uten bryllupsklær blir ført ut. Ikke vannet ut.
- **places-at-table** · kort · Den øverste plassen og den nederste.
- **tower-king** · kort · Tårnet som ikke ble ferdig, og kongen som regner først.
- **salt** · kort · Salt som smaker, og salt som er blitt til støv på veien.
- **shrewd-manager** · kort · Han som skriver ned gjelda. Teksten roser at han var klok, og ikke det han gjorde: bildene feller ingen dom.
- **rich-man-lazarus** · stor · Porten han kunne ha åpnet, og kløfta ingen kan krysse. Glør og ikke flammer der den rike er.
- **unworthy-servant** · øyeblikk · Fra åkeren til bordet, og først da han selv.
- **unjust-judge** · kort · Enken som kommer igjen, dag etter dag. Gud er lyset i det siste bildet, og ikke dommeren.
- **pharisee-tax-collector** · kort · To menn i tempelgården. Lyset faller på den som ikke tør å se opp.
- **unforgiving-servant** · stor · Ei gjeldsrulle som når over gulvet, og en lapp. Revet, og samlet sammen igjen.
- **vineyard-workers** · stor · Sola går over himmelen, og det kommer flere for hver time. Alle får én denar.
- **two-sons** · kort · Den som sa nei og gikk, og den som sa ja og ble.
- **tenants** · stor · Sønnen blir ført bort bak muren. Steinen som ble vraket, holder huset.
- **ten-virgins** · stor · Ti lamper, og fem som slukner.
- **talents** · stor · Fem, to og én. Den ene ligger under jorda mens de andre blir til flere.
- **sheep-goats** · stor · Seks ganger var det ham, og de visste det ikke. Ingen andre steder har så mange i ett bilde.
- **house-rock** · kort · To hus, ett vær.
- **new-wine** · stor · Hvorfor de ikke faster, lappen på den gamle kappa, og vinsekken som sprekker.
- **empty-house** · kort · Huset er feid og pyntet, og ingen bor der. Ånden er en mørk krøll av vind, og aldri et vesen.

## Ved siden av veien: det Jesus gjorde

Undrene som ikke har noe stopp. Et under har tre ledd, og alle tre må ses: **hvordan det var, hva han
gjør, og hva den som ble frisk gjør etterpå.** Det første er det som tar tid, for det er det som gjør at
en skjønner det andre. Det som ikke går over skjermen: sykdom som noe stygt, et øye, et ansikt. En ånd
er en mørk krøll av vind (`empty-house/vind-1`), og den som har den er et menneske hele tiden.

- **leper** · kort · Ingen har rørt ved ham på årevis. Ringen rundt ham er så vid som de holder seg unna, og Jesus går inn i den.
- **synagogue-capernaum** · kort · En stemme de ikke har hørt maken til, en som skriker, og to ord. Ryktet tenner vinduene i landsbyene.
- **peters-mother-in-law** · øyeblikk · Feberen er damp over senga. Hun reiser seg og setter bordet.
- **sunset-healings** · kort · Sola går ned, og hele byen er ved døra. En for en, til det er ei haug med sammenrullede bårer igjen.
- **through-the-roof** · stor · Fire venner, et fullt hus og et tak. Han blir sagt fri for noe annet enn det de kom med.
- **withered-hand** · kort · Hånda er hele bildet: grå og lukket, og så finger for finger.
- **gerasene** · stor · Lenkene holder ham ikke, og det gjør ikke han selv heller. Til slutt sitter han påkledd. Matteus har to, og er ikke med.
- **nain** · kort · To følger møtes i porten, ett med liv og ett uten. Han får sønnen igjen, og gir ham til moren.
- **woman-hem** · stor · Tolv år og pengene som går ut. En tråd av lys fra dusken på kappa, og han som vil vite hvem.
- **jairus** · stor · Faren går med ham, og blir stanset. To som kommer imot sier at det er for sent.
- **centurion** · kort · Ordet går alene gjennom landet og kommer fram før ham. Lukas sender andre, og er ikke med.
- **officials-son** · kort · Det samme, og han må gå hele veien hjem før han vet det. Timen stemmer.
- **bethesda** · stor · Streker på veggen for årene, og noen som alltid er før ham i vannet.
- **deaf-mute** · stor · Alt de sier er grått og tomt. Så ett ord, og det er farge i hver lyd.
- **born-blind** · stor · Mørkt for oss også, med ringer av lyd. Leire, vann, og et ansikt i vannet. De andre krangler om det han ser.
- **blind-bethsaida** · kort · Han ser folk som trær som går. Det må to ganger til.
- **boy-spirit** · stor · Faren har fått tak i ham hver gang, ut av ilden og ut av vannet. Hjertet hans og det samme hjertet med strek over.
- **coin-in-fish** · stor · Mynten har vært på vei hele tiden. Den rekker til to.
- **strong-man** · stor · Mørket som skal ha drevet ut mørket, byen som raser mot seg selv, og huset med gitter som en sterkere åpner.
- **canaanite-woman** · stor · Han svarer ikke. Så er det smulene under bordet, og én er nok.
- **feeding-4000** · stor · Tre dager, sju brød, og brødet som går fra hånd til hånd nedover fjellet. De fem tusen har sitt eget stopp.
- **dropsy** · kort · Alle lener seg fram når han rører på seg. Så spør han om en brønn, og ingen har noe svar.
- **bent-woman** · stor · Atten år sett rett ned. Det første hun ser er et ansikt. Båndet hennes og oksens er det samme.
- **ten-lepers** · stor · De går før noe har skjedd, og det skjer på veien. Ni blir til prikker i horisonten.
- **bartimaeus** · stor · Kappa er alt han eier. Han kaster den før han har fått noe, og den blir liggende.
- **two-blind** · kort · De holder i hverandre og i en stemme. Det eneste de ikke klarer er å tie med det.
- **two-blind-jericho** · øyeblikk · De har delt matte og stav, og har aldri sett hverandre.
- **withered-fig** · kort · Det grå kommer opp fra rota. Så løftes et fjell.
- **gennesaret** · øyeblikk · En kjenner ham igjen, og så er veiene fulle av folk som bærer noen.
- **great-catch** · stor · Sjøen er skåret gjennom, så vi ser det de ikke ser: ingenting en hel natt, og så all fisken som er.

## Ved siden av veien: påskeuka

`/paaskeuka` har de samme historiene som den lange veien, og disse. Mange av stoppene der forteller **en del** av en
historie som finnes: `>crucifixion:4` i `week-stops.ts` er det fjerde bildet i den, og ikke noe mer.

- **city-wept** · kort · En due med et blad flyr fra ham til byen, og hvert vindu blir stengt for den. Så ser han byen falle, og så er det fortsatt den samme dagen.
- **temple-cleansing** · stor · En kvinne er kommet langveisfra for å be, og det er ikke plass til henne mellom bordene. Når bordene er borte, kommer de fra alle folk.
- **caesars-coin** · kort · To partier som ikke liker hverandre, bukker mens de holder opp et garn bak ham. Mynten har et bilde på seg, og det har de også.
- **great-commandment** · kort · Han har flere ruller enn han kan bære, og til slutt henger alle på to snorer.
- **widows-coins** · kort · Haugene bak de rike er like høye som før, og hånda hennes er tom. Vekten tipper.
- **temple-stones** · kort · Steinene er større enn bildet. Så faller de én for én, og det gror der de sto.
- **bethany-anointing** · kort · Duften fra krukka fyller huset, går ut av vinduet og kommer til hus der det blir fortalt, helt til vår tid.
- **thirty-silver** · kort · For hver mynt slukner et lys i byen. Det står tretti der, og de kan telles.
- **vine** · kort · Et lys går fra stammen ut i hver gren som sitter på, og blir til druer. Gud er lyset som renser.
- **arrest** · stor · Faklene kommer i en lang rekke, og alle går i bakken for en som ikke har noen. Ikke noe blod: det blir mørkt når Peter slår. Til slutt ligger kledet, sverdet og én fakkel igjen.
- **council** · stor · Ingen av dem sier det samme, han sier ingenting, og så sier han én ting, og taket åpner seg. Slagene er mørke.
- **rooster** · stor · Peter går til bålet fordi han fryser, og hver gang lyset viser hvem han er, går han et steg lenger ut av det. Så snur Jesus seg.
- **pilate** · stor · Pilatus går ut til mengden og inn til fangen, og er redd for begge. Den som går fri, blir stående og se etter den som ikke gjør det.
- **thorns** · kort · De leker at han er konge, og skyggen på veggen leker ikke.
- **stone-rolled** · stor · Tre krukker blir båret til en død, og står igjen i sola der ingen trenger dem.
- **behind-doors** · stor · Bommen er på døra hele tiden, og han står der likevel. Åtte streker på veggen før Tomas får se.

## Ved siden av veien: synene

Det de så, er ikke noe som har hendt, og har derfor ikke noe årstall. Reglene for dem er strengere enn
for resten, for her er det lettest å tegne mer enn det står:

- **Det tegnes som det står, og ingenting blir tydet.** Tallet på dyret er ikke et tall her. Ukene hos
  Daniel blir vist, og ikke regnet ut. Hornene har ingen navn.
- **Gud er lys, og aldri noen.** Han som sitter på tronen, er lys med fargene teksten gir ham: to
  steiner i Åpenbaringen, safir og ild hos Esekiel, hvitt og ild hos Daniel. Ånden er en due. Jesus er et menneske.
- **Det voldsomme ses på det som skjer etterpå**: himmelen som skifter, hva folk gjør, hva som er borte.
  Aldri et sår, og aldri en som lider på nært hold. Setningen om dem som leter etter døden, blir ikke vist.
- Ingenting blinker. Himmelen skifter to ganger i sekundet på det meste.

### Esekiel

- **ezekiel-wheels** · stor · Han er tatt langt fra tempelet, og dette kommer til ham der. Det har hjul: det kan dra dit de er.
- **ezekiel-scroll** · kort · En bokrull full av klage, og den smaker honning. Så sitter han hos de bortførte i sju dager og sier ingenting.
- **ezekiel-temple-idols** · kort · Fra det ene stedet til det neste, og hver gang: du skal få se noe som er verre. Det verste gjør de med ryggen til.
- **man-in-linen** · stor · Før de seks slipper til, går en gjennom hele byen og finner dem som sørger over den. Han overser ingen.
- **glory-leaves** · stor · Den drar ikke i ett. Den stanser på terskelen, i porten og på fjellet, som en som ser seg tilbake.
- **new-temple** · kort · Det gamle har ligget i grus i fjorten år. Det nye blir målt, rom for rom, som om det alt sto der.
- **glory-returns** · kort · De samme hjulene på den samme veien, andre veien.
- **river-temple** · stor · Den begynner som noe en kan skritte over. Ingenting renner til, og den blir dypere og dypere.

### Daniel

- **statue-dream** · stor · Alt folk har laget i drømmen, er av noe som skinner. Det som gjør slutt på det, er en stein ingen har hogd.
- **tree-dream** · stor · Det er plass til alle under treet. Det blir hogd, og rota står igjen. Det som får kongen tilbake, er at han ser opp.
- **four-beasts** · stor · Rikene ser ut som dyr. Det siste blir gitt til en som ser ut som et menneske.
- **ram-goat** · stor · Hver av dem gjør som den vil, til det kommer noe sterkere. Han blir syk av det. Så står han opp og går på arbeid.
- **gabriel-weeks** · stor · Han ber ennå når svaret kommer: det ble sendt da han begynte.
- **daniel-tigris** · stor · Tre uker uten mat, og ingen krefter igjen. Han blir rørt ved tre ganger, og klarer litt mer for hver gang.
- **michael-stands** · stor · De som sover i støvet, våkner. Det siste Daniel får, er ikke et svar, men at han kan hvile, og at han skal stå opp.

### Sakarja

- **myrtle-horses** · stor · Hele jorda er rolig, og det er det som er galt. Så spør en: hvor lenge?
- **four-horns** · kort · Det som har spredt dem, er fire horn. Det som blir sendt mot dem, er fire mann med hammer.
- **measuring-line** · kort · Han skal finne ut hvor murene skal stå. Det blir for mange folk til det, så de får en mur av et annet slag.
- **joshua-satan** · stor · Det anklageren sier om ham, er ikke feil. Han får rene klær likevel, og gjør ingenting selv.
- **flying-scroll** · kort · Det som ble tatt i skjul, ble sett. Bokrullen dømmer ikke ovenfra: den går inn og blir der.
- **woman-in-basket** · stor · Ondskapen får et lokk av bly og blir båret ut av landet, og de som bærer, har storkevinger.
- **four-chariots** · stor · De fire vindene, ut mellom to fjell av bronse. Der de har vært, er det stille.

### Åpenbaringen

- **letter-ephesus** · kort · Sju lysestaker, og en som går mellom dem. Én flamme har blitt liten, og det er ikke fordi de har gjort for lite.
- **letter-smyrna** · kort · Det korteste brevet, og det eneste ved siden av Filadelfia uten noe imot dem. Lyset fra luka kommer og går i ti dager.
- **letter-pergamon** · kort · De bor under en trone som ikke er Guds. Det de blir lovet, er så lite at det får plass i ei hånd.
- **letter-thyatira** · kort · En er flink til å gjøre mer og mer for andre, og en fører folk vill. De andre får én beskjed: hold fast på det dere har.
- **letter-sardes** · kort · Det sies at de lever. Inne i huset har lampene sluknet én for én, og det står noen ved vinduet.
- **letter-philadelphia** · kort · De har lite krefter, og døra er åpen likevel. Vinden prøver.
- **letter-laodicea** · kort · Vann som verken er varmt eller kaldt, og en som ikke trenger noe. Så banker det. Håndtaket er på innsiden.
- **throne-room** · stor · Ei dør er åpen. Det som er der inne, blir sett i den rekkefølgen teksten sier det.
- **lamb-scroll** · stor · De får høre om en løve, og det som står der, er et lam. Alt som finnes, synger, og det slutter under havet.
- **four-riders** · stor · Fire segl, fire hester, og landet etter hver av dem.
- **fifth-sixth-seal** · stor · Først de som spør hvor lenge, og får noe å ha på seg mens de venter. Så flytter det seg som alltid har stått der.
- **sealed-144** · kort · Ingenting rører seg, ikke et blad, før alle er talt.
- **great-multitude** · stor · Fra hvert folk som finnes, i hvitt. En spør hvem de er, og svaret er hva de har vært gjennom.
- **seven-trumpets** · stor · Først er det stille. Så basun på basun, og hver gang er en tredel borte, aldri alt.
- **woman-dragon** · stor · To tegn på himmelen, og så den ene som blir kastet ned derfra. Alt han sender etter henne, blir stanset av noe, til sist av jorda selv.
- **beast-sea** · kort · Alle ser etter det. Noen få har lampene sine, og ei bok der navnene deres står.
- **beast-earth** · kort · Det ser ut som et lam. Skyggen gjør ikke det.
- **lamb-zion** · kort · Etter de to dyrene står det noen annen på en høyde. De som er med ham, går dit han går.
- **three-angels** · stor · En med godt nytt, en over en by som faller, en med en advarsel. Og så legger en seg til å hvile, og det hun har gjort, følger med.
- **harvest-winepress** · kort · To høster. Kornet blir løftet opp, og druene blir kastet ned.
- **glass-sea** · kort · De som kom gjennom, står ved vannet og synger sangen som ble sunget ved et annet hav.
- **seven-bowls** · stor · Denne gangen er det ikke en tredel. Tre ganger får de se hva det dreier seg om, og tre ganger snur de seg bort.
- **great-babylon** · stor · Hun er en by, og engelen sier det. Det som bærer henne, er også det som gjør slutt på henne.
- **babylon-falls** · stor · De som ble rike av henne, står langt unna og gråter. Til slutt ei gate med musikk, lamper og bryllup, og én etter én er de ikke der lenger.
- **lamb-wedding** · stor · Halleluja fire ganger. Kjolen hun får, er laget av det de hellige har gjort.
- **white-horse** · kort · Sverdet hans går ut av munnen: det er det han sier. Ingen av dem som rir med ham, trenger å løfte ei hånd.
- **thousand-years** · kort · Han som kastet ned en tredel av stjernene, blir tatt av én engel med en nøkkel og ei lenke.
- **gog-magog** · kort · Så mange som sanden. Midt i dem noen få telt og en by som er elsket, og ingen der har våpen.
- **white-throne** · kort · Himmel og jord er borte, og det er ingen steder å gjemme seg. Det første som blir kastet, er døden selv.
- **come-soon** · kort · Ett ord går fra hus til hus om natten. I den andre enden er det vann, og det koster ingenting.

## Ved siden av veien: salmene

Teksten leses mens den vises, så her er det teksten som sier hvor lenge det varer, se «A psalm» i `vandring.md`.
Alle versene er med, også de som er vonde å lese. En salme har ingen handling. Den har én ting som går gjennom alt,
og den må finnes før noe tegnes. Gud er lys her også, og det salmen sier om hånda, ansiktet og vingene hans, er lys.

- **psalm-1** · stor · Han som ikke følger med på den brede veien, sitter ved bekken og leser. Treet får røtter ned til vannet, og vinden som tar agnene, rører det ikke.
- **psalm-8** · stor · Én høyde, fra kveld til neste natt. Et barn står hos David mens stjernene blir satt på plass, og leseren drar så langt ut at barnet er ett lys på jorda.
- **psalm-19** · stor · Himmelen forteller uten en lyd. Sola kommer ut av teltet sitt, og så blir en rull rullet ut og gir lys på samme måte.
- **psalm-23** · stor · Et lam følger en stav av lys. Han som sang den, er der som gutt, ved bordet, og gammel på veien hjem.
- **psalm-27** · stor · Ett lite lys gjennom en hel natt: ulvene, hæren, skyene som skjuler det han leter etter. Til slutt venter han på en høyde, og sola står opp.
- **psalm-42** · stor · En hjort og en mann langt hjemmefra leter etter det samme, i et land der elva er tørr. Det han husker, er av gull.
- **psalm-46** · stor · Byen på klippen står stille mens alt annet beveger seg. En rolig elv renner gjennom den.
- **psalm-91** · stor · To vinger av lys legger seg om ei jente som går alene, og er der i alt som kommer. Til slutt er hun gammel, og vingene er over dem som er hennes.
- **psalm-103** · stor · Ut av et vindu om morgenen og inn igjen om kvelden. En ørn som blir ung igjen, viser vei, så høyt som himmelen og så langt som øst er fra vest.
- **psalm-121** · stor · En som reiser, ser mot fjellene, og en sky med lys i følger henne og er våken mens hun sover.
- **psalm-130** · stor · Oppover, fra bunnen av dypet til toppen av bymuren. Han klatrer ikke: lyset løfter ham. Strekene på veggen blir visket ut.
- **psalm-139** · stor · Et lys er med ham når han sitter og når han reiser seg, i himmelen, i dypet og i mørket. Det var der da han ble vevd, og til slutt går det foran ham. Det han hater, ryker av ham selv også, og da ber han om å bli gransket.
