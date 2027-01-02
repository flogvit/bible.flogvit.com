# The walk through Holy Week

`/paaskeuka` (#620) is the walk through time (`vandring.md`) with other stops: from Palm Sunday to
the evening of Easter Day, and hours where the long walk has years. Same view, same `walk.js`, same
stories. Read `vandring.md` first.

## Where things live

- **`src/lib/week-stops.ts`**: the stops, one line each. The format is at the top of the file. What is
  under `#` is a day, and `DAY_TEXTS` is what to read of it.
- **`src/lib/dictionaries-week.ts`**: the texts in eight languages: the days, the hours the gospels name,
  the places, the titles, and where the gospels do not tell it the same way.
- **`src/lib/walk-words.ts`** (`weekWords`), **`src/routes/pages/holy-week.tsx`**, and in `src/views/walk.tsx`
  `Dial`, `WeekEnd` and `WeekLink`, which is the way in to a day.
- **`src/views/walk-gates.ts`**: a door for each day: palms, the gate of the temple, the colonnade, the house in
  Bethany, the room upstairs, the gate of the city, the tomb from outside and from inside.
- **`public/js/walk.js`**: what the week has and the long walk has not is there with `hour`, `inside` (in the tomb) and
  `drawHour`.

## The hours

- **Only what the gospels say of the hour is said.** «The third hour», «early in the morning», «it was night». The
  number in `9:third` puts the sun and the moon where they stand, and is never shown.
- The night of Thursday goes on after midnight (`25`), and Friday begins with the council. The hours never go back.
- The arc in the corner has twelve hours by day, the third, sixth and ninth longer, and four watches by night. The
  moon is full: it was Passover.

## Where they do not tell it the same way

`!note` puts a line on the stop. It says what the other gospels have («Matthew has this the same day as the entry»), and
not who is right. Look the verses up in each gospel before you write one. A gate has a word from the Old Testament that
the gospels quote, or point to, that day.

## A part of a story

`>crucifixion:4` is the fourth picture of that story, and `>last-supper:2-4` the second to the fourth. The player begins
there and ends there, with everything as it was left by what came before (`data-from` on the stop). So a story whose
pictures belong to several hours is made once. No picture is told at two stops.

A story that only the week has says where it belongs with `beside`, like the parables. Those that are made are in
`vandring-historier.md` under «påskeuka».

## The way in

The front page leads to the day it is, from Palm Sunday to Easter Day and not otherwise (`holyWeekDay()` in
`church-wheel.ts`, which counts from Easter). The days of the church year lead to theirs all year, and so does the
timeline. `test/holy-week.test.ts` has the rules, and `walk.test.ts` measures both roads.
