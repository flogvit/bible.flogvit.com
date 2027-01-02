# The road the book came

`/boka-til-deg` (#623) goes on where the walk through time (`vandring.md`) ends: from the stories by the fire to the text
the reader has here. Same view, same `walk.js`, same stories. Read `vandring.md` first. What this road has alone is a source
for everything that is said, one verse that goes the whole way, and stops that only some languages have.

It is not in the menu: that fits one phone screen and is full. The ways in are `/tidslinje`, `/oversettelser`, the search box
(⌘K), the end of the long walk, and the chapters and stories a stop is about (`roadStopFrom`, shown by `src/views/road-chip.tsx`).

## Where things live

- **`src/lib/book-road.ts`**: the stops, one line each (the format is over `ROAD`), the verse as it was written at each time
  (`WRITTEN`), and the sources (`ROAD_SOURCES`).
- **`src/lib/dictionaries-road.ts`**: the texts in eight languages. **`src/lib/book-road-own.ts`**: the texts of the stops that
  only some languages have, in those languages.
- **`src/lib/old-hebrew.ts`**: the letters from the time of the kings, as paths. The fonts of a phone do not have them.
- **`src/routes/pages/book-road.tsx`**, `public/css/book-road.css`, and in `src/views/walk.tsx` `ThreadView` and `BookEnd`.
- **The pictures** are scenes put together from parts (`historiebilder.md`), the kind `road` in `scene-pictures.json`. The five
  doors are in `walk-gates.ts`: a tent, a scroll, a book, a press, a house with the door open.
- **The stories** are `public/js/tales/<stop>.js`, as on the walk. What they are about is in `vandring-historier.md`.

## What is said, and where it can be looked up

- **Every stop has a time and a source the reader can open**: the place in the Bible, or a page outside. The first source is the
  link on the stop, and all of them are in the list at the end of the page. `test/book-road.test.ts` says what is missing.
- **Look it up before you write it, and open the address.** `in` is for a source in a language few readers of the others know;
  there must be one for everybody.
- **What is uncertain says so, on the stop itself**: when the books of Moses were written, that the letter with the seventy-two is
  most likely a legend, whether the small piece of John is from 125 or nearer to 200, who hid the scrolls, whether the foreword of
  Stjórn is to be trusted, and that the walk of Mary Jones is a story that is told.
- The numbers that change (how many languages) are written so that they are still right when they have grown: «more than 800».
- At `open` we say what our own text is: translated with language models from the Hebrew and the Greek, and proofread since.

## The verse that comes along

Isaiah 40:8, the word that stands for ever, hangs in the sky from the fire to the last stop. It changes letters, language and what it
is written on, and stays until the next one (`is-now` in `walk.js`). At a gate and in a story it is away.

It is chosen for this road: in the great scroll of Isaiah one line of just this verse was left out and written in between the lines
later, 1 Peter quotes it, it was sewn on the sleeves at the court of Luther's prince, and the first Spanish Bible has it on
its title page.

It shows the languages and the letters of each time and is **not a copy of one manuscript**, and the page says so. What it is:

| Stop | Words from |
|---|---|
| `scroll-burned`, `law-read`, `one-line-missing`, `stone-in-the-cave` | the Hebrew text without the signs for vowels (`tanach`). The great scroll spells one word with a letter more |
| `septuagint` | the Greek Old Testament, which has the shorter verse |
| `romans-written`, `sheets-bound` | 1 Pet 1:25 in `sblgnt`. The second in capitals without spaces |
| `jerome`, `press` | the Latin of Jerome (the Stuttgart edition) |
| `counted` | `tanach` with vowels and accents |
| `wartburg` | Luther, as it was in 1545 |
| `tyndale` · `king-james` | 1 Pet 1:25 from 1526 · `kjv` |
| `bear` | the title page of 1569 |
| `finnish-1642` · `segond` · `norwegian-1904` · `nynorsk-1921` | 1776 (`finn`) · 1910 · 1930 (`dnb30`) · 1921. The year stands on the strip where it is not that of the stop |
| `barefoot` | the Welsh Bible she walked to buy |
| `many` | the Chinese Union Version and the Hindi Indian Revised Version |
| the first, `open` and the last | the edition the reader has chosen |

The test compares those that are in the database with it, letter for letter.

**It gives way.** It ends over the heads of the people in the picture. Where there is little sky the year goes first
(`is-tight`), then the letters are smaller (`--letters`), and at last it has two lines (`is-brief`): `fitThreads` in
`walk.js`. Measure it at 320×568, on a phone on its side, and with 24 px letters. Nothing in the other pictures has letters one
can read, as everywhere.

## Stops for some languages

`%nb,nn` at the end of a line: the first Bibles of a people are told to those who speak the language, between what is the same for all.
The texts are in `book-road-own.ts`, and only there. `home` is the land the road ends in, the reader's own (`HOME`).

## When you change it

- `bun test test/book-road.test.ts test/walk.test.ts test/walk-tales.test.ts`.
- The card a shared link shows is a moment of the story by the fire (`ROAD_CARDS.book`): `bun scripts/generate-walk-card.ts book`
  when that story or the title changes.
- New drawings go to free-bible with `bun scripts/export-graphics.ts`.
