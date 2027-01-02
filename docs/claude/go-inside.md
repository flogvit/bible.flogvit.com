# The places the reader walks into

`/rom-for-rom` (#621) has five places: the tabernacle, the ark of Noah, the temple of Solomon, the temple
Jesus knew, and a house in Capernaum. In each of them scrolling down is walking forward, as on the walk
through time (`vandring.md`), and the next room opens in front of the reader. At each stop there is a
verse, and the measure of what stands there, in cubits and in metres, with a person beside it.

Without JavaScript, and for one who wants no movement, the same page is a list with a still picture of each stop.

## Where things live

- **`src/lib/inside-stops.ts`**: the places and the stops, chosen by hand, one line each. The format is at the top
  of the file: the room, the verse, the measures, and a note.
- **`src/lib/inside.ts`**: reads it, puts the words of the reader's edition to it, and has the sources
  (`INSIDE_SOURCES`) and the way in from a chapter or a story (`doorFrom`).
- **`src/lib/dictionaries-inside.ts`**: the texts in eight languages.
- **`public/js/inside-world.js`**: the engine. No document and no canvas, so the page, the script and the tests use the same.
- **`public/js/inside/<place>.js`**: one place: who is there (`cast`), what stands where (`place.rooms`), and where
  the reader stands (`stops`, in the order of `inside-stops.ts`).
- **`assets/inside/<place>.svg`**: what is drawn for that place alone. 100 is one cubit, and 0 0 is the foot.
- **`public/js/inside.js`**: draws on the canvas what the engine says is seen. `walk.js` does the walking (`start(walk, { world })`), and
  `painted.js` keeps the drawings (Jerusalem through the ages has it too, `jerusalem.md`).
- **`src/views/inside.tsx`**, `src/routes/pages/inside.tsx`, `public/css/inside.css`.
- **`scripts/inside-drawings.ts`** puts the drawings together and makes the still pictures, in `public/img/inside/`. **Run it
  after every change** in the engine, in a place or in its drawings: `test/inside.test.ts` says so when it is forgotten.

## What is said

- **The text first.** A measure is in the chapter of the verse, or the line says which verse it is from (`@11.6.17`),
  or the stop has a note that says who measured it. The test looks each number up in osnb.
- **What the text does not say is not drawn as if it did.** What is known from elsewhere has a note, and the source
  is listed at the end of the page with a link the reader can open. Look it up before you write it.
  Where two sources do not agree (the altar in Josephus and in the Mishnah), the note says so and does not choose.
- **What is ours is said as ours** (`inside.ours`, `inside.own.<place>`): the colours, the people, the house itself.
- The rules for the drawings are those of the walk (`vandring-historier.md`): no faces, no letters, no numbers, Jesus is a
  person with a soft light, and God is light. A staff with a stripe for each cubit (`rod-5`) stands beside what has a
  measure, and a grown man is 3.8 cubits (`MAN`).

## The world

Everything is in cubits: `x` to the right, `y` up from the ground, `z` the way in. One cubit is 0.445 m (`CUBIT`, from the
tunnel of Siloam). The eyes are at `y` 3.6.

- **Flats:** `level` (ground and roof), `side` (along the way), `front` (straight ahead), `face` (any corners), `box` (a chest or
  an altar), `every` (one each step). Light and distance are worked out from `z`, so give each thing its one colour.
- **Drawings:** `card(art, x, z, size, more)` stands facing the reader. `flip`, `lit` (has its own light), `dim`, `live` (moves a little),
  `day` and `night` (only then), `part` (how much is seen from the top).
- **Cloth:** `drape` is drawn aside as the reader comes near. `torn` is torn from the top to the bottom.
- **Light:** `glow`. Never fewer than twelve rings, or they are seen one by one.

`cast` takes people and things from the pictures of the stories (`'priest.hold+bowl'`, `historiebilder.md`) and from the stories on
the walk (`{ is: 'through-the-roof/lame', pose: 'lies' }`).

## The rooms

- A room has `parts`, and goes `to` where the next one begins. Nothing of it is seen from there. `door` is where it is
  entered: it is dark inside until the reader is `shut` cubits away. `open` is a room with the sky over it. `air` is what
  takes the colour away with the distance.
- What stands further away than its room goes (hills, a city) is drawn first, behind all the rooms.
- Two or more people who belong to different moments in the same room are groups: `{ key, group: (eye) => [...] }` gives
  what is there from where the reader stands. Jesus is never in two rooms at once.
- Where the floor itself changes, as on the decks of the ark and the roof in Capernaum, `place.rooms` is a function of the view.

## The stops

- `at` is where the reader stands, `look` how far the picture is turned, `level` how far down the eyes are in the picture, and
  `zoom` brings what is far away nearer. `sky` is there until another comes, and so is the light.
- **`way` is the way FROM that stop to the next**, and bends round what stands in it. A way that goes through a pillar is seen
  at once: look at the steps between the stops too, not only at the stops.
- `near` is the colour under the words.

## To make another

1. Read the chapters, and write the stops with their verses and measures. Look up what is known from elsewhere.
2. Draw what is missing, and use what there is: lamps, tables, people, animals.
3. Build the rooms from the measures, and look: `bun scripts/inside-drawings.ts <place> --look 390x740:420` makes `look.png`
   with every stop as it is on a screen of that size (the picture ends at 420, where the words begin).
4. Write the texts in eight languages. Say in the PR which of them a reader of the language should look over.
5. `bun scripts/inside-drawings.ts <place>`, and `bun scripts/generate-walk-card.ts <place>` for its share card.
6. Look at the real page on a phone, on a phone on its side, on a wide screen and with large text, and at every step
   between the stops.

The stills and the things drawn for a place go to free-bible with the rest of the drawings (`scripts/export-rooms.ts`, run by
`scripts/export-graphics.ts`).

## The way in

`doorFrom()` gives the place a chapter or a story tells of, and the first stop there that is from it. It is a button in the row
above the text (`FigureButtons`) and on the page of the story. Where else a place is told of is the last field of its line: whole
chapters (`2.25-31`), or a verse with the stop it leads to (`40.21.12#tables`). The front page, the menu and the search box have
the list.
