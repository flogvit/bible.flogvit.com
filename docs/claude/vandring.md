# The walk through time (`/tidslinje/vandring`)

The timeline as a road. Scrolling down is walking forward, from «Let there be light»
to the city with twelve gates: 161 stops, each with a drawing, a year and a verse.
`/tidslinje` is as it was; its band, each open layer and each period's page lead here.

## Where things live

- **`src/lib/walk-stops.ts`**: the stops, one line each, chosen by hand. The format
  is explained at the top of the file.
- **`src/lib/walk.ts`**: reads them, puts a picture together from `things.svg`, and
  makes a verse able to stand alone (`standsAlone()`: « … » where the sentence goes on).
- **`src/lib/walk-words.ts`**: titles and years from the timeline, verses from the
  reader's edition, all verses in one query. A stop we have no words for is left out.
- **`src/lib/dictionaries-walk.ts`**: the texts in eight languages.
- **`src/views/walk.tsx`**, **`walk-gates.ts`**: the page as a list, and the eleven gates
  with the cover of their period (`PERIOD_BOOK`), and the last one.
- **`public/js/walk-world.js`**: the skies, the lands and the arithmetic. The server and
  the tests read it too, so no `document` there.
- **`public/js/walk-scenery.js`**: what grows, and what stands far off. Paper shapes.
- **`public/js/walk.js`**: the road. **`public/css/walk.css`**: the list first, then the road.

## A stop that unfolds into its story

Two seconds after the reader has stopped, the ground opens and the story is told in
pictures over the whole screen, without words: hills, people and animals of paper that
stand up, move and fold down again. When the reader scrolls on, it folds back into the
road. It comes by itself once: when it has been told, the button tells it again. The reader
rarely stops right at a stop, so the story takes the last bit itself and gives it back
afterwards; the page is not scrolled. So far one stop has one: `david-goliath`.

- **`public/js/tales/<stop>.js`**: what happens, and when. A story is beats, and a beat
  has the verse it shows, how long it lasts and its cues: `[who, at, over, to, how, apart]`.
  `['lion', 2.1, 0.55, { up: 1 }, 'pop']` is: 2.1 seconds into the beat the lion stands
  up, in 0.55 seconds, a little too far and back. `moves()` is for what goes on all the
  time (breath, wind) and what is too quick for a list (steps, a sling).
- **`public/img/tales/<stop>.svg`**: the drawings. Each `<g id>` is a flat, each `<svg
  data-part>` in it a limb that turns about `data-at`. 200 is half the width of the
  picture, and what stands on a hill says where with `data-on`.
- **`public/js/walk-tale.js`**: plays it. Everything follows from the story's own time, so
  it can stand still, go back and be photographed. `cast` says how each one is drawn:
  `behind` (in the far layer, with a twin in the colours of the night), `lit` (keeps its
  colours in the dark), `shadow`, `like` (the same drawing once more).
- **`src/lib/walk-tales.ts`**: which stops have one. The verses are read by the server.
- **The world is one of the cast.** `sky` names a sky in walk-world.js, `air` the weather.
  `world.lean` is a step along the road, `world.zoom` comes closer to the flat `world.at`,
  and `world.night` darkens what is far away.
- `document.querySelector('[data-walk]').tellAt('david-goliath', 41.5)` in the console is the
  story at that second, standing still. The answer says when each beat begins.

The figures go to `free-bible/graphics/walk/tales/<stop>/` with `scripts/export-graphics.ts`, so a new story
needs a new export. `bun test test/walk-tales.test.ts` says which drawing, limb, sky or verse is missing.

**Rules for a story:** the reader's words stay as they are, before and after it. It is told
without words, so what cannot be shown is left out. The verse under it leads to where it
is in the Bible, and is read aloud to one who asked for the story and cannot see it. The
boy, the giant and the animals have no faces but the eyes of a beast in the dark. Nobody is
seen hit: the stone is gone in a light before it reaches anyone, and the giant falls as paper.
The story ends where the stop's own picture stands up again.

## The share card

A shared link shows the Red Sea with the title, `public/img/share/walk-red-sea-<lang>.jpg`
(`walkShareCard()`, #478). `bun scripts/generate-walk-card.ts` draws it from the page itself:
run it when that scene or `walk.title` changes. Another scene needs another file name.

## A new or changed stop

One line in `walk-stops.ts`, at its place in the order. The event must be on the
Bible's timeline, the drawing in `things.svg`, and the verse must say it itself in at most 230
characters. `bun test test/walk.test.ts` says what is missing. A picture has at most
two things: the larger away from the road, the smaller beside it.

## Rules

- **It is a list that becomes a road.** Without JavaScript, with
  `prefers-reduced-motion`, with `liveDrawings: false` and where the screen is too low
  (a page made four times larger) it stays the list, with the same words. Nothing may
  exist only on the road.
- **Nothing moves longer than 4.5 seconds after the reader has stopped** (WCAG 2.2.2):
  `REST_AFTER`. A drawing moves when the reader comes to it (`--live`, live.css).
  «Walk automatically» is started by the reader, and anything the reader does ends it.
  **A story is the one thing that lasts longer:** it comes by itself and takes about a
  minute. Therefore «pause» is in the middle of the buttons, a scroll or Escape puts it
  away, it does not come again by itself while the reader is there, and one who wants no
  movement never meets it.
- **Nothing is stored.** Where the reader is, is the address: `#david-goliath`, set with
  `replaceState`, so «back» from a chapter leads to the same stop. What is remembered
  needs a subscription, and this does not.
- **The words stand still on dark ground**, at least 7 : 1 in every land and light.
- **The same content care as the rest:** no faces, God is light and never a person, Jesus
  is not drawn, nobody is hurt in a picture. The cross stands against a dark sun, the
  empty tomb against the sunrise.
- **It draws less when it is slow:** `fine` in walk.js takes away sharpness, not frames.
- On a phone the browser's own bar comes and goes. The stage is as high as without it,
  and `--bar` at the bottom has nothing in it to read or press.
