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
afterwards; the page is not scrolled.

**A new one is made with skill `vandringshistorie`**, one stop at a time. Which stop is next,
and what its story is about, is in `vandring-historier.md`.

- **`public/js/tales/<stop>.js`**: what happens, and when. The files in the folder are the
  stories; there is no list. `src/lib/walk-tales.ts` reads which verses they are told with.
- **`assets/tales/<stop>.svg`**: what is drawn for this story alone.
- **`public/img/tales/<stop>.svg`**: all its drawings, made by `bun scripts/tale-drawings.ts
  <stop>`. Never changed by hand, except David and Goliath's, which are all drawn for it.
- **`public/js/walk-tale.js`**: plays it. Everything follows from the story's own time, so
  it can stand still, go back and be photographed. A mistake in a story ends that story, and
  the road goes on.
- **`public/js/walk-kit.js`**: cues that are written again and again: dust, a thump, going somewhere, standing on board,
  coming in and going out (`comes`, `leaves`), something thrown (`toss`), what somebody says (`says`), many of a kind
  (`row`, `each`), those who are glad (`hops`), a lamp and its light (`holds`, `glows`), heaven opened (`HEAVEN`).
  `acts('peter', 'stands walks asks=plead+jar')` is somebody with his poses: the words are what the cues say, each has
  the pose it is drawn with unless one follows `=`, and `+` puts something in his hand. `limbs('heap/h', 6)` is
  `heap/h1` to `heap/h6`.
  The visions share more than that. `throneCast(drawn)`, `throneFirst(dark)` and `throneMoves(of, time)` are the throne
  room of Revelation with the elders, the four beings and the torches, and `bowDown(at, down)` has them all fall down and
  get up. `chariotMoves(of, time)` moves the chariot of `ezekiel-wheels`, and `trots(of, time, 'steed-red')` a horse.
  `beats.map((beat) => brisk(0.85, beat))` tells a whole story faster, when there is more in it than 75 seconds hold.
  It also has what several stories share: the city of Jericho, and for the days of creation the thread with a bead for
  each day (`days`), the world the third day left (`made`), and the animals and the two (`living`).
- `bun scripts/tale-pictures.ts <stop>` shows it as pictures, on a phone, a wide screen and a phone on its side, and with
  `4+0.8` one moment large. `document.querySelector('[data-walk]').tellAt('jericho', 41.5)` in the console is the
  story at that second, standing still. It also says how many MB of drawings a phone keeps when most
  of them stand: under 130, and which of them end inside the picture on a phone on its side.

### A story beside the road

What Jesus told has no year, and so no stop. Such a story is a file in the same folder that says so itself:

```js
export const beside = { story: 'lignelsen-om-samannen', verse: '41.4.8 40.13.8 42.8.8', sky: 'morning', land: 'field' };
```

`story` is the page under `/historier` that has its name and its picture, `verse` is what it is about, and `sky` and
`land` are what they are at a stop. It is on that page, in the chapter, in the list of what can be watched, and not on
the walk. `BESIDE` in `walk.ts` has them as stops, and `bun scripts/tale-pictures.ts` photographs them on their page.

**One that several gospels have** is told once, and each beat says where it is in each of them: `verse: '41.4.3 40.13.3
42.8.5'`. The reader of Luke has Luke's verses. One that lacks a beat borrows the first one's, and a telling has more than half
of its beats in its own book (`bookOf`). This is the same for a story at a stop.

The figures drawn for it go to `free-bible/graphics/walk/tales/<stop>/` with `scripts/export-graphics.ts`, so a new story
needs a new export. `bun test test/walk-tales.test.ts` says what is missing, in every story there is.

### A psalm

A psalm is a file in the same folder too, `psalm-27`, and the one story with words: the reader's own edition stands
under the picture in large type, a line or two at a time, and the pictures follow it (#619).

```js
export const beside = { psalm: 27, verse: '19.27.1', sky: 'night', land: 'hills' };
```

- `verse` is the one it is known by (`knownBy()` takes away «A psalm of David.»). It is on the psalm's page, in
  the list of what can be watched, on the front page for one who has five minutes, and in «How are you?».
- **The text decides how long it takes.** `linesOf()` in `psalm-lines.ts` divides a beat where one takes a breath, and
  `paced()` in `walk-world.js` gives each line the time it takes to read calmly. A beat lasts that long, or its `lasts`
  where that is more, so a long translation is never cut. `lasts` is the time in Norwegian and two or three seconds.
- **Every verse is there, in order, also the hard ones.** What stands over the psalm shares a beat with the first verse.
- **One thing goes through all of it** and carries it: the lamp in 27, the eagle in 103, the light in 139.
- **The land goes by**: `journey(legs, during)` in the kit is how far they have come, and `rolls()` moves a ground that
  repeats itself after so many points (900, 1000, 800), with `travels` a little more than that.
- One who wants no movement has it too, with a picture that stands still for each beat.

### The words of a story

A story is `beats`: `verse`, `lasts` in seconds, and `cues`. A cue is `[who, at, over, to, how, apart]`:
`['lion', 2.1, 0.55, { up: 1 }, 'pop']` is: 2.1 seconds into the beat the lion stands up, in 0.55
seconds, a little too far and back. `who` can be several names, and `apart` is the seconds
between them. `how` is `smooth`, `even`, `pop`, `fall`, `out` or `ring`.
Between the testaments there is no verse, and a beat has none: the page shows no link under it, and one who does not see
the pictures hears what the timeline says about the stop. Everywhere else the guard asks for one.

| what | is |
|---|---|
| `x`, `dx` | to the side of the road; 200 is half the picture. `x` is wider on a wide screen, `dx` is not |
| `y` | up from the ground (minus) |
| `z` | how far ahead: 0 is where the reader stands, 1 is the next stop. It gives the size too. Below 0 is behind the reader, and fades: what stands closer than the rest is at 0 with `y` a little down |
| `up`, `fall` | 1 stands and 0 lies folded; `fall: 1` has fallen towards the reader |
| `turn`, `size`, `wide`, `tall`, `face`, `show` | degrees, times as large, times as wide, times as tall, `-1` looks the other way, 0–1 |
| `pose` | one of the ways it is drawn. `walks` and `runs` go up and down, on one leg and then the other if there are drawings of both (`walks1`, `walks2`) |
| `steps`, `jumps`, `sways` | 1 walks, so many points up and down, so many degrees in the wind |

A limb is `josva/head`, and has `x`, `y`, `turn`, `size`, `wide`, `tall`, `show` and `sways` (`dx` is the same as `x` there). `first` is what
each is before anything has been said. `moves()` is for what goes on all the time (breath, wind) and
what is too quick for a list (steps, a sling).

**`cast`** says who is in it. `is` is what they are made of: a word from the pictures of the
stories (`'josva.staff+staff'`, `historiebilder.md`), several poses (`{ stands: …, walks: … }`), or a
drawing from another story (`'jericho/house'`). `like` is the same drawing once more, in one `pose` or in
other `tones`, and in one piece unless it says `limbs: true`. `limbs: false` makes one piece of it, which is lighter: for those who only pass by. `behind` is
what the night falls on: it has a twin in the colours of the night. `lit` keeps its own (`true`, or the names of the limbs).
`own` is drawn at its true distance, like a hill. `on: 'hill 20 -80'` stands on another. `over` is in front of
those at the same distance, `shadow` how wide its shadow is, and `sharp` more than 1 for what the camera comes close to.
A drawing with `data-wide` (ground, a hall, the sea) is kept no wider than it is seen: say with `travels` how far to each
side it goes, where it does. In the night everyone who stands `behind` darkens with the rest, and a negative `world.night`
gives them their colours back: that is how a light is seen in a dark room.

**What somebody says or thinks** is a bubble, and it is written in the cast like the rest:
`says: 'king@40&man.kneel@90 !#coin'` or `thinks: '#barn > !#barn'`. Each word is a picture from the same library as
`is`; `&` puts several in one, `!` has a line through it, and `>` is an arrow. `tail` is where its tip is (`left`,
`right`, `middle`), and the tip is at 0 0. Each picture is a limb (`m1`, `m2` …), and `says(name, at, over, n)` in the
kit opens it, shows them one by one and closes it.

**How much is seen, and in what order.** 200 is half the picture on paper. Of what is at size 1 a phone shows 152 to
each side, a wide screen 350, and a phone on its side 765. What stands further off is smaller, and more of it is seen:
it is .81 as large at `z` .2, .67 at .5, .5 at 1.1 and .32 at 2.4. So a ground at .6 goes 1600 to each side, one at
1.3 2000 and one at 2.5 3500, or a phone on its side sees where it ends. The road bends too, so the middle of the picture
can be 110 to one side of the stop: a ground, a wall or a hall has `travels: 90` to 120, and is drawn that much wider.
A lent ground that ends too soon gets `wide` in `first`: `pillar-cloud-fire/dunes`
needs 1.25, and one that moves along with somebody who walks 1.4. What is wide costs nothing on a phone, which keeps only what it sees of it. What is repeated (stones, waves, houses)
is drawn as the same piece moved along, and weighs next to nothing. What touches something else (a ring that is
given, a cow that is eaten) has the same `x` as it and another `dx`: `x` is wider on a wide screen, and they would
miss each other. All drawings lie in one order, 1000 less a hundred times `z`, plus `over`. A wall at .34 with someone
at .4 in front of it needs `over: -20`, and who is seen through a hole in a wall stands behind it. Every name in
`first` stands alone, and everyone in `cast` has an `up` somewhere.

**Who leaves, and who comes.** A phone shows 152 to each side, so one who goes to `dx: 300` has left it, and on a wide
screen stands there with one foot in the air. With `export const clears = true;` the engine lets everyone who has
gone out of a phone's picture fade away on a wide screen too, and shows nobody who waits there to come in (`awayOf` in
`walk-tale.js`). Every new story has it. Those without were made before it, and it is not to be given to one of them
without looking at it on a wide screen: what fades may have been meant to stand there.

**Where the eye is.** The land meets the sky 260 above the ground, near and far, and a grown man at `z` 0 is 150 high.
What is lower than the eye climbs towards that line the further off it stands, and what is higher sinks towards it. To
see from above or below (a well, a room upstairs, a roof), everything moves the same way when each has
`y: S * (1 + (z + 0.075) * 0.86)`. Someone who is in front of a curtain in one picture and behind a table in the next is
two: `like` with another `over`.

**The world is one of the cast.** `sky` names a sky in walk-world.js, and `air` is the weather: `rain`,
`embers`, `manna`, `dust`, `petals`, `birds`, `doves`, `flames`, 0–1. `world.lean` is a step along the
road, `world.zoom` comes closer to the flat `world.at`, `world.up` points above the ground, `world.night`
darkens what is far away, `world.shake` is the ground, and `world.far: 0` hides what the road has far off
(pyramids, a city), where the story has its own. `world.bare: 1` has no hills all the way out: open sea, or a plain.
`world.parted` is how far the Red Sea has opened.

**Rules for a story:** the reader's words stay as they are, before and after it. It is told without words, so what
cannot be shown is left out. The verse under it leads to where it is in the Bible, and is read aloud to one who asked
for the story and cannot see it. No faces but the eyes of a beast in the dark, and God is light. Jesus is a person,
the same as in the pictures of the stories (`historiebilder.md`): `is: { stands: 'jesus.stand', calls: 'jesus.bless' }`.
The soft light round him is a limb of its own, `jesus/light`: it breathes, is weaker when he sleeps, and is not there
while nobody knows who he is, as in the garden in `resurrection`. In the night he is `lit`, and those near him get
their colours back. Nobody is seen hurt: the stone is gone in a light before it reaches Goliath, and
those on the wall of Jericho are gone before it falls. Nothing flashes: the sky changes at most twice in a second. It
lasts 75 seconds at most, and ends where the stop's own picture stands up again.

## The stories where people read

«Watch the story» opens the same story from the page of a story (in the band) and from a chapter
(a picture beside the faces of those who are in it; on a wide screen, in the band). It is no copy:
`watch-story.js` opens a walk of the stops the page is about, `start(walk, { alone: true })`, in a
window as large as the screen.

- **The verses say which stories a page has** (`src/lib/tale-links.ts`), nobody chooses: a page has
  a story when half of its beats are among the page's verses, or a third where that is the heart of
  it. So a new story is on its pages and in `/historier/kategori/kan-ses` at once.
- **Nothing starts by itself, and nothing is fetched before the reader is on the way to the
  button.** The one exception is asked for: a picture in `/historier/kategori/kan-ses` leads to `#se`.
- **It opens from the picture that was pressed, and closes into it again** when it has been told.
  Several stories (the seven days, the nativity) follow each other, with a bit of road between. Then the name of the one
  that is told opens into a list of them, and the story waits while the list is open.
- **It takes no room from the Bible text.** On a phone it is as high as the row of faces, and the
  faces have less of the width. A wide screen breaks that row into lines, so there it is in the band.
- **The text behind it is not being read**: `bibel:page-covered` stops the clock in `reading.js`.
- Without JavaScript the button is a link to the stop on the walk. A reader who wants no movement
  is not offered any, in the lists either, but for the psalms.

## The share card

A shared link shows one scene of the road with the title (`ROAD_CARDS` in `share-card.ts`, #478): the Red Sea,
for Holy Week the morning of Easter Day, and for the road the book came a moment of the story by the fire (`at`). `bun scripts/generate-walk-card.ts [walk|week|book]` draws it from the
page itself: run it when that scene or the title changes. Another scene needs another file name.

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
  is a person with a soft light round him, nobody is hurt in a picture. The cross stands against a dark sun, the
  empty tomb against the sunrise.
- **It draws less when it is slow:** `fine` in walk.js takes away sharpness, not frames.
- On a phone the browser's own bar comes and goes. The stage is as high as without it,
  and `--bar` at the bottom has nothing in it to read or press.
