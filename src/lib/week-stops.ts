// The stops on the walk through Holy Week (docs/claude/vandring.md), chosen by hand.
//
// A line is as in walk-stops.ts: the stop, its verse in osnb's numbering, the picture, the sky,
// the land, and what else is seen there. What is under `#` is a day, and its `gate` has a word
// from the Old Testament that the gospels quote or point to that day.
//
// Then the hour, and what the gospels call it where they do: `9:third`. The number only puts the
// sun and the moon where they stand over the road. What is said is what is written. The night of
// Thursday goes on after midnight, so 25 is one o'clock.
// `!note` is where the gospels do not tell it the same way, or only one of them tells it.
//
// A stop with a story is named as its file in public/js/tales/. `>last-supper:2-4` is the second to
// the fourth part of that one: where the long walk has one stop, the week has one for each hour.
// The land is the place they are at.

export const WEEK = `
# palm-sunday
way-up 42.19.28 ~cityhill moonset olives herod alone 4
gate 38.9.9 = morning olives 8
triumphal-entry 41.11.9-10 donkey+palmbranch day olives herod petals 10 >triumphal-entry:1-2
city-wept 42.19.41-42 city+tearbottle noon olives herod 11 !luke
looks-round 41.11.11 house+footprints evening bethany roofs 18:late

# monday
gate 24.7.11 = morning court 8
temple-cleansing 41.11.17 table+coins2^doves day court herod 10 !cleansing
children-call 40.21.16 children+palmbranch gold court herod doves 15 >triumphal-entry:4
out-of-city 41.11.19 gate+footprints moonrise olives roofs 18:evening

# tuesday
gate 19.118.22-23 = dawn court 6
withered-fig 41.11.21-22 treebare+stones morning olives herod 7:early !fig
tenants 41.12.7 vine+watchtower day court herod 9
caesars-coin 41.12.17 coin+hands noon court herod 11
great-commandment 41.12.31 heart+embrace noon court herod 12
widows-coins 41.12.44 moneychest+coins2 gold court herod 14
temple-stones 41.13.2 cornerstone+stones gold olives herod 16
watch-hours 41.13.35 house+lamp dusk olives herod 18
ten-virgins 40.25.6 lamps+door moonlit olives roofs 20
talents 40.25.21 coins+openhand moonlit olives roofs 21
sheep-goats 40.25.40 sheep+goat moonlit olives roofs 22

# wednesday
gate 38.11.12 = morning bethany 8
bethany-anointing 41.14.9 jarbroken+table dusk bethany 18 !anointing
thirty-silver 40.26.14-15 coins30+lamp moonlit street roofs 21 !wednesday

# thursday
gate 19.41.10 = morning street 8
upper-room 41.14.15 waterjar+house gold street roofs 15 >last-supper:1
foot-washing 43.13.14 basin+feet moonrise upper roofs 18:evening
last-supper 42.22.19 breadwine+lamp evening upper roofs 20:evening >last-supper:2-4 !passover
into-night 43.13.30 door^moon moonlit upper roofs 21:night
vine 43.15.5 grapes+vine moonlit street roofs 22
hallel 41.14.26 olivetree2^notes moonlit olives herod 23
gethsemane 42.22.42 olivetree+goblet moonlit grove 24:night >gethsemane:1-4
arrest 41.14.50 spears+torch moonlit grove embers 25:night

# friday
gate 23.53.7 = deep yard 2
council 41.14.61 robetorn+lamp deep yard embers 3:night !council
rooster 41.14.72 rooster+campfire moonset yard 4:rooster !rooster
pilate 43.18.38 pillars+basin dawn pavement 6:early
thorns 43.19.5 thorncrown+purplecloth morning pavement 8
simon-cross 41.15.21 cross+sandals morning street walls 8.5 >crucifixion:1 !cross
crucifixion 41.15.25 crosses day golgotha alone 9:third >crucifixion:2 !hour
word-forgive 42.23.34 robesmall+lots day golgotha crosses 10 >crucifixion:3 !words
word-paradise 42.23.43 fruittree+gate noon golgotha crosses 11 >crucifixion:4 !robbers
word-mother 43.19.27 embrace+house noon golgotha crosses 11.5 >crucifixion:5
darkness 41.15.33 darksun eclipse golgotha alone 12:sixth >crucifixion:6
word-forsaken 41.15.34 hands eclipse golgotha alone 15:ninth
word-thirst 43.19.28 jar+hyssop eclipse golgotha alone 15.1:ninth
word-finished 43.19.30 cross eclipse golgotha alone 15.2:ninth >crucifixion:7
word-father 42.23.46 openhand eclipse golgotha alone 15.3:ninth
curtain-torn 41.15.38-39 curtaintorn storm golgotha herod 15.4:ninth >crucifixion:8
jesus-burial 40.27.60 tombclosed+oilflask dusk garden 18:evening >jesus-burial:1-2

# saturday
gate 19.16.10 = moonlit garden 0
sabbath-rest 42.23.56 lamps+jaroil void cave alone inside 12:sabbath
tomb-sealed 40.27.66 tombclosed+signet void cave alone inside 16:sabbath >jesus-burial:3 !guard

# easter
gate 19.118.24 = sunrise cave 5.5
stone-rolled 41.16.4 tomb+jaroil sunrise garden petals 6:sunrise !women
resurrection 43.20.16 clothfolded+tearbottle morning garden petals doves 7:early
emmaus-road 42.24.32 breadbroken+lamp dusk hills roofs 17:dusk
behind-doors 43.20.21 door^dove evening upper roofs 20:evening
`;

/** What to read of each day, in the gospel that tells most of it: book, and from where to where. */
export const DAY_TEXTS: Record<string, readonly [book: number, startChapter: number, startVerse: number, endChapter: number, endVerse: number]> = {
  'palm-sunday': [41, 11, 1, 11, 11],
  monday: [41, 11, 12, 11, 19],
  tuesday: [41, 11, 20, 13, 37],
  wednesday: [41, 14, 1, 14, 11],
  thursday: [41, 14, 12, 14, 52],
  friday: [41, 14, 53, 15, 47],
  saturday: [40, 27, 62, 27, 66],
  easter: [42, 24, 1, 24, 43],
};
