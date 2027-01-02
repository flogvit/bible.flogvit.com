// The places the reader walks into, and where to stop in them (docs/claude/go-inside.md). Chosen by hand.
//
// A place begins with `>`: its id, its address after /gaa-inn/, the chapter to read, and the verse that
// is on its card. Its rooms are in public/js/inside/<id>.js, in the same order as here.
//
// Then a line for each stop:
//
//     id | the room | the verse, in osnb's numbering | its measures in cubits, as the verse or the chapter
//     gives them: l, w and h | a note (`inside.note.*`), and after @ the verse it is from
//
// No measure means that the text gives none. One that has been counted together has a note that says how.

export const INSIDE = `
> tabernacle | tabernaklet | 2.25 | 2.25.8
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

> noahs-ark | noahs-ark | 1.6 | 1.6.15
far        | outside   | 1.6.15     | l300 w50 h30 |
hull       | outside   | 1.6.14     | h30         | rod
door       | outside   | 1.7.16     |             | door
rooms      | deck-1    | 1.7.15     |             | animals
food       | deck-2    | 1.6.21     |             | decks
opening    | deck-3    | 1.6.16     |             | tsohar
window     | deck-3    | 1.8.11     |             |
cover      | deck-3    | 1.8.13     |             |
bow        | land      | 1.9.13     |             |
`;
