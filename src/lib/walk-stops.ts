// The stops on the walk through time (docs/claude/vandring.md), chosen by hand.
//
// A line is: the event on the timeline, its verse in osnb's numbering, the
// picture, the sky, the land, and what else is seen there. `gate` is where a
// period begins. A dash is a stop the Bible has no verse for; there the timeline's
// own words are read. The verses are chosen because they say it themselves, and
// are short enough to be read standing up: test/walk.test.ts holds them to that.
//
// The picture: what it is about, `+` what stands beside it, `^` what is in the
// air, `~` what the landscape itself shows to one who walks, so that it is only
// drawn in the list. The things are symbols in public/img/things.svg.
// The skies, the lands and what is far off: public/js/walk-world.js, walk-scenery.js.
// `@` is what happened elsewhere in the world about then, an event on the world's timeline.

export const WALK = `
# creation
gate 1.1.1 = void deep drowned
day-1 1.1.3 ~rays firstlight deep drowned
day-2 1.1.6 ~cloud/waves waters sea drowned
day-3 1.1.11 fruittree+sprout thirdday eden
day-4 1.1.16 ~sunmoon lights eden
day-5 1.1.20 whale^bird day sea birds
day-6 1.1.27 embrace+lamb noon eden birds
day-7 1.2.3 olivetree+sheep2 gold eden doves
fall 1.3.9 fruittree+snake dusk eden
cain-abel 1.4.9 altarsmoke+sheep fog hills
noah-called 1.6.14 arkbuild+axetree fog hills
flood 1.7.18 ark~rain/sea storm sea rain drowned
rainbow-covenant 1.9.13 ark^doveleaf~rainbow morning hills rainbow mountain
babel 1.11.4 tower+bricks gold field dust

# patriarchs
gate 1.12.3 = day desert tents
abraham-call 1.12.1 walker+tent morning desert
abraham-covenant 1.15.5 oldman+tent~stars starry desert @middle-kingdom-egypt
sodom-gomorrah 1.19.28 cityfire+saltpillar red rock embers
isaac-birth 1.21.6 tent+baby day desert
isaac-sacrifice 1.22.8 thornbush+ram dawn rock mountain
rebekah-found 1.24.58 camel+waterjar gold desert @minoan-civilization
isaac-blessing 1.27.22 oldman+pot evening desert tents
jacob-ladder 1.28.12 angel+stones~ladder night rock stair
jacob-wrestling 1.32.27 campfire+tents dawn hills
joseph-sold 1.37.28 coat+coins noon desert dust @old-babylon
joseph-pharaoh-dreams 1.41.29 cow+spike day nile pyramids
joseph-revealed 1.45.4 embrace+sack gold nile
jacob-egypt 1.46.3 wagon+oldman evening nile pyramids

# exodus
gate 28.11.1 = dusk nile pyramids
israel-oppressed 2.1.14 bricks+basket noon nile pyramids dust @new-kingdom-egypt
moses-birth 2.2.3 reedbasket morning nile
burning-bush 2.3.5 burningbush+sandals dusk rock sinai @thutmose-iii
plague-2-frogs 2.8.2 frog+pot day nile pyramids
plague-9-darkness 2.10.23 house+lamp deep nile alone
passover 2.12.13 doorblood+lamb night nile
pillar-cloud-fire 2.13.21 firepillar+tents night desert embers
red-sea 2.14.22 crowd+staff dawn desert split
manna-quail 2.16.15 manna+quail morning desert manna
water-from-rock 2.17.6 rockwater+staff noon rock dust
sinai-law 2.20.2 tablets+ramhorn storm rock smoking
golden-calf 2.32.4 calf+tabletsbroken fog rock
tabernacle 2.40.34 tabernacle^cloud gold desert tents
spies-canaan 4.13.27 grapepole day hills
bronze-serpent 4.21.9 nehushtan dusk desert
moses-death 5.34.10 oldman+staff gold rock mountain

# conquest
gate 6.1.9 = day hills
rahab-spies 6.2.21 windowcord dusk hills walls
jordan-crossing 6.3.17 arkcovenant+stones12 morning jordan
jericho 6.6.16 wallgap+ramhorn gold hills dust
shechem-covenant 6.24.24 stele+oak noon hills
deborah 7.4.5 palm+people day hills @bronze-age-collapse
gideon 7.7.16 jar+torch night hills tents embers @philistines-settle
ruth 8.1.16 wheat+walker gold field birds @phoenician-rise
samuel-called 9.3.10 bed+lamp night city
samson 7.16.19 lion+scissors noon hills

# united-kingdom
gate 19.78.70 = morning city
saul-king 9.10.24 crown+oilflask day hills @phoenician-alphabet
david-anointed 9.16.7 flock+oilhorn gold hills
david-goliath 9.17.45 helmet+sling noon hills
david-jonathan 9.18.3 bow+robe dusk hills
david-spares-saul-1 9.24.7 cave+cloakcut evening rock
jerusalem-capital 10.5.7 cityhill+harp morning city @phoenician-expansion
ark-jerusalem 10.6.15 arkcovenant+tambourine day city zion
davidic-covenant 10.7.16 throne+star evening city
nathan-confronts 10.12.13 harp+lamb dusk city
solomon-wisdom 11.3.9 scales+crown night city
temple-dedication 11.8.27 temple^cloud gold city
queen-sheba 11.10.1 camel+gems noon city dust

# divided-kingdom
gate 14.36.15 = fog hills
kingdom-divided 11.12.19 robetorn+crownfallen dusk hills fork
elijah-drought 11.17.6 raven+bread noon desert @ashurnasirpal-ii
elijah-baal 11.18.38 fireheaven storm hills mountain embers
elijah-horeb 11.19.12 cave+wind evening rock sinai
elijah-taken 12.2.11 chariot+fire dusk river embers
naaman-healed 12.5.14 horse~river day jordan
jonah-nineveh 32.2.1 whale storm sea rain drowned @olympic-games
amos-prophet 30.5.24 waterfall+scales day hills
isaiah-called 23.6.8 altar+coal evening city temple @rome-founded
ahaz-judah 23.7.14 stump+baby night city @homer-iliad
israel-falls 12.17.6 walker+bundle fog ash ruins
hezekiah-deliverance 12.19.34 city+shield dawn city
jeremiah-called 24.1.5 almond+scrollrolled morning hills
josiah-reform 12.22.8 scroll+lamp evening city temple @nabopolassar-babylon
second-deportation 12.24.15 vessels+chain dusk ash zion

# exile
gate 19.137.1 = dusk river tower
jerusalem-falls 12.25.9 templefire+ruins red ash embers
lamentations 25.3.22-23 ruins+tearbottle dawn ash @greek-philosophy-begins
ezekiel-dry-bones 26.37.5 drybones+wind fog ash dust
fiery-furnace 27.3.25 furnace+people4 evening river tower embers @buddha
belshazzar-feast 27.5.5 writing+goblets night river tower @confucius
daniel-lions 27.6.23 lion^angel deep river

# return
gate 19.126.2 = dawn hills
cyrus-decree 15.1.2 scroll+crown day river tower
temple-foundation 15.3.13 cornerstone+trumpets morning city
haggai-zechariah 38.4.6 menorah+olivetree night city
second-temple 15.6.16 temple+vessels gold city @roman-republic
esther 17.8.16 crown+sceptre evening river @socrates
nehemiah-walls 16.4.11 wall+swordtrowel day city walls @parthenon
law-read 16.8.8 scroll+booth morning city
malachi 39.3.20 dawnwings dawn hills

# intertestamental
gate 19.130.6 = silent silent
alexander-conquers - horse+spears silent silent @aristotle
septuagint - scroll+quill silent silent greek @library-alexandria
temple-rededication - menorah+oilflask night silent
pompey-jerusalem - helmet+banner silent silent @julius-caesar
herod-king - fortress+crown silent silent zion
roman-roads - wagon+sign evening roman

# jesus
gate 48.4.4-5 = starry galilee star
annunciation 42.1.38 angel+lily dawn galilee
jesus-birth 42.2.7 manger night hills star @augustus-emperor
shepherds-visit 42.2.10-11 flock^angel starry hills
magi-visit 40.2.10 camel+chestopen starry desert star
jesus-baptism 40.3.17 dove~river morning jordan doves @tiberius-emperor
jesus-temptation 40.4.4 stones+bread noon desert dust
water-wine 43.2.7 jars6+goblet gold galilee
nicodemus 43.3.16 globe+heart night city
samaritan-woman 43.4.14 well+waterjar noon hills
disciples-called 40.4.19 boat+net morning sea
sermon-mount 40.5.14 cityhill+lampstand day galilee petals
storm-calmed 41.4.39 boat+bigwave storm sea rain drowned calms
feeding-5000 43.6.9 loavesfish+basket gold galilee
walking-water 40.14.27 boat+footprints night sea drowned
peter-confession 40.16.16 keys+rock day galilee mountain
transfiguration 40.17.2 robeshine blinding rock mountain
good-samaritan 42.10.33 donkey+oilflask noon desert
good-shepherd 43.10.11 flock+staff day galilee
prodigal-son 42.15.24 embrace+house gold hills
lazarus-raised 43.11.25 tomb+clothfolded morning hills
zacchaeus 42.19.5 sycamore day hills
triumphal-entry 40.21.9 donkey+palmbranch day city zion petals
last-supper 42.22.19 breadwine+lamp evening city
foot-washing 43.13.14 basin+feet evening city
gethsemane 42.22.42 olivetree+goblet night hills
crucifixion 43.19.30 crosses eclipse golgotha alone
jesus-burial 40.27.60 tombclosed deep golgotha alone
resurrection 40.28.6 tomb sunrise garden petals
emmaus-road 42.24.32 breadbroken+lamp dusk hills
peter-restored 43.21.15 fishfire+netfish dawn galilee ships
great-commission 40.28.20 globe+footprints day galilee mountain
ascension 44.1.9 mountain^cloud noon hills doves

# early-church
gate 44.1.8 = morning city zion
pentecost 44.2.3 flamepour gold city flames
early-church-life 44.2.46 table+people evening city
stephen-martyred 44.7.56 heaven3+cloak blinding city
ethiopian-eunuch 44.8.30 chariot+scroll noon desert
saul-conversion 44.9.4 rays+letters blinding desert walls
peter-vision 44.10.11 sheetanimals day roman ships
peter-prison-escape 44.12.7 jailopen+chainbroken night city
paul-journey-1 44.13.4 ship+scrollrolled day sea drowned birds @claudius-emperor
macedonian-call 44.16.9 map+openhand night sea ships
philippi-prison 44.16.25 jail+notes deep roman
paul-athens 44.17.27 pillars7+altar noon roman greek
corinthians-written 46.13.13 letterheart+inkhorn evening roman
romans-written 45.1.16 letter+quill morning roman @nero-emperor
paul-shipwreck 44.27.44 shipwreck+anchor storm sea rain drowned
paul-rome 44.28.30-31 housemany+letters gold roman
jerusalem-destroyed 42.19.41 ruins+tearbottle red ash embers @vesuvius
john-patmos 66.1.10 treesea+trumpet dawn sea
revelation-written 66.21.4 gate12+lamb city gold gates< gates>
river-of-life 66.22.1 fruittree~river city gold petals
come 66.22.17 = city gold gates< gates> petals
`;
