// The places the reader walks into, and where to stop in them (docs/claude/go-inside.md). Chosen by hand.
//
// A place begins with `>`: its id, its address after /rom-for-rom/, the chapter to read, the verse and the stop
// that are on its card, and where else it is told of. That is whole chapters (2.25-31), or a verse and the stop it
// leads to (40.21.12#tables). There is a way in from them, as from the verses of the stops. Its rooms are in
// public/js/inside/<id>.js, in the same order as here.
//
// Then a line for each stop:
//
//     id | the room | the verse, in osnb's numbering | its measures in cubits, as the verse or the chapter
//     gives them: l, w and h, and after @ the verse they are from when that is another chapter | a note
//     (`inside.note.*`), and after @ the verse it is from
//
// No measure means that the text gives none. One that has been counted together, or is from somewhere else
// than the Bible, has a note that says so. The sources are in inside.ts.

export const INSIDE = `
> tabernacle | tabernaklet | 2.25 | 2.25.8 | tent | 2.25-31 2.35-40 3.16.12#veil 4.2.2#camp 58.9.2#lampstand
camp       | camp      | 2.25.8     |             |
gate       | court     | 2.27.16    | w20 h5      | rod
altar      | court     | 2.27.1     | l5 w5 h3    | fire@3.6.6
basin      | court     | 2.30.18    |             | basin
tent       | court     | 2.26.14    | l30 w10 h10 | boards
lampstand  | holy      | 2.25.31    |             | talent
table      | holy      | 2.25.30    | l2 w1 h1.5  | loaves@3.24.6
incense    | holy      | 2.30.7     | l1 w1 h2    |
veil       | holy      | 2.26.33    |             | once@58.9.7
ark        | most-holy | 2.25.22    | l2.5 w1.5 h1.5 | tablets@5.10.5

> noahs-ark | noahs-ark | 1.6 | 1.6.15 | rooms | 1.6-8
far        | outside   | 1.6.15     | l300 w50 h30 |
hull       | outside   | 1.6.14     | h30         | rod
door       | outside   | 1.7.16     |             | door
rooms      | deck-1    | 1.7.15     |             | animals
food       | deck-2    | 1.6.21     |             | decks
opening    | deck-3    | 1.6.16     |             | tsohar
window     | deck-3    | 1.8.11     |             |
cover      | deck-3    | 1.8.13     |             |
bow        | land      | 1.9.13     |             |

> solomon | salomos-tempel | 11.6 | 11.6.7 | pillars | 11.6-8 14.3-5 12.25.13#pillars 13.28.11#house 24.52.17#pillars
house        | outside   | 11.6.2    | l60 w20 h30 |
stones       | court     | 11.6.7    |             | court@11.6.36
bronze-altar | court     | 14.4.1    | l20 w20 h10 | rod
sea          | court     | 11.7.23   | w10 h5      | washed@14.4.6
pillars      | porch     | 11.7.21   | h18         | capitals@11.7.16
doors        | porch     | 11.6.35   |             | leaves
hall         | hall      | 14.4.7    | l40 w20 h30 @11.6.17 | tables@14.4.8
cherubim     | most-holy | 11.6.27   | w10 h10     | cube@11.6.20
cloud        | most-holy | 11.8.11   |             | tablets@11.8.9

> temple | tempelet | 41.13 | 41.13.1 | treasury | 40.21.12#tables 40.24.1#great-stones 40.27.51#torn 42.19.45#tables 42.23.45#torn 43.2.14#tables 43.8.20#treasury 44.5.12#colonnade 44.21.28#low-wall
olives         | outside     | 41.13.3  |              |
great-stones   | outside     | 41.13.1  | l45 w6 h5    | stones-size
colonnade      | outer-court | 43.10.23 | h25          | white-stone
tables         | outer-court | 41.11.15 |              |
low-wall       | outer-court | 49.2.14  | h3           | warning
beautiful-gate | women       | 44.3.2   |              | bronze
treasury       | women       | 41.12.41 | l135 w135    | chests
steps          | women       | 42.2.28  |              | fifteen
altar-stone    | israel      | 42.18.13 | l32 w32 h10  | two-measures
front          | porch       | 42.21.5  | w100 h100    | vine
incense-hour   | hall        | 42.1.11  | l40 w20 h60  | josephus-hall
torn           | hall        | 41.15.38 | w20 h40      | empty

> capernaum | huset-i-kapernaum | 41.2 | 41.2.1 | let-down | 40.8.14#fever 42.4.38#fever 42.5.19#let-down
lake        | outside    | 40.4.13 | |
at-the-door | outside    | 41.1.33 | |
yard        | yard       | 41.1.29 | | shared
fever       | small-room | 41.1.31 | |
no-room     | yard       | 41.2.2  | |
roof        | roof       | 41.2.4  | | beams
let-down    | large-room | 41.2.5  | | tiles@42.5.19
walks-home  | large-room | 41.2.12 | |
`;
