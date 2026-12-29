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
