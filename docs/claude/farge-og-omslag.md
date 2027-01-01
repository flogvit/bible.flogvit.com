# Colour and covers (#390–#394)

Every book has a cover: a drawing taken from one of its verses, and a colour that
says where in the Bible it stands. The other drawings, further down, have the same
colours and the same clock.

## Where things live

- **`public/img/covers.svg`**: the 66 drawings, symbols `#cover-1` to `#cover-66`,
  one cached file. They paint with `--a` (the cloth), `--d`, `--m`, `--l`, `--g`
  (gold) and `--t` (the text on the cloth).
- **`public/css/covers.css`**: those variables per book (`.book-43`), the paper
  (`:root.in-book`), the cover (`.cover`, `.covers`) and the band (`.band`).
- **`src/views/cover.tsx`**: `Cover`, `Covers`, `CoverArt`, `Band` and `banded()`.
- **`src/lib/covers.ts`**: `PAGE_BOOK`, the book whose colour a page has when it
  does not belong to one, and `coverVerse()`, the verse behind each drawing.
  `periodCover()` is the cover of a period. The time between the testaments has no book,
  and a drawing and colours of its own: `#cover-between` and `.is-between` (Num 24:17,
  the star that is seen, but not now).
- **`assets/og/generated/cover-<id>.rgb.gz`**: the same covers on the share cards.

## A new page

1. Give `Layout` a book: `{...banded({ book: PAGE_BOOK.x, title, sub })}`. That puts
   `in-book book-N` on `<html>` and the band above `.site-main`. A page about one
   thing (a story, a person, a theme) takes the book it is most about, and `open`.
2. A page that keeps the plain paper goes on `ON_PAPER` in `test/page-colour.test.ts`,
   with the reason. A page that has neither is red. Only the front page is there now.
3. The band holds the page's only `<h1>`.
4. In your own CSS, use `--accent` for links and `--mark` for bars and lines. For the
   colour of another book on the page, put `book-N` on the element; add `book-mark`
   when it is a bar or an arc, because the cloth itself is too dark on dark paper.
5. A page that is mostly text has it in cards (`src/views/cards.tsx`, `cards.css`): what
   the reader came for first, and a `Fold` for each of the rest, the first one open. The
   `id` is on what is inside, so an address that ends in `#id` opens the row.

## A new or changed drawing

Change the symbol in `covers.svg`, then `bun scripts/generate-og-card.ts`: the share
cards are drawn beforehand and do not follow by themselves. The verse in `covers.ts`
must be the one the drawing shows; the first chapter of the book links to it.

## The drawings move once (#396)

`public/css/live.css` has one clock, `--live`, from 0 to 1 in 4.5 seconds on every
`<svg class="art">`, and the parts in `covers.svg` and `sky.svg` read the values
that follow from it (`--sway`, `--lean`, `--shake`, `--glow`, `--out`, `--turn`). At
0 every part is where it was drawn, which is also what a browser without `@property`
shows. A part that moves is a `<g style="transform:…calc(var(--sway,0)*…)">` around
the shapes; always give the `,0`.

- When: the band when a page opens, a cover when it is pointed at, the book that is
  opened on the front page, and a press on the drawing (`public/js/live.js`).
- Not: the next chapter in the same book (`same-book` on `<html>`, `VIEW_SCRIPT`),
  Good Friday, `prefers-reduced-motion`, and `bible-settings.liveDrawings: false`
  (`data-motion="off"`, set in `<head>`).
- The figures have their own: the bars in the search, the arcs, the pointer of the
  church year and the dots of 1 to 12.
- Nothing goes in a circle and nothing lasts over five seconds (WCAG 2.2.2).

## The people (#409)

Every person has a picture, put together from parts: a scene, a body, a head and a
thing in the hand. The faces have no features.

- **`public/img/people.svg`** has the parts, `public/css/people.css` the colours, and
  **`src/lib/person-pictures.json`** which parts each person has
  («look;behind;head;front;verse»). `src/views/person.tsx` draws it.
- **A new person in free-bible** gets a picture with
  `bun scripts/person-pictures.ts <persons.json>`, where the file is the list of all the
  Norwegian persons. The best known are chosen by hand in
  `scripts/person-pictures-known.txt`; the rest follow `person-picture-rules.ts`. Look
  at what changed in the JSON: the script moves a picture that would be like another.
  `test/person-pictures.test.ts` is red until it is done.
- **Groups of people (#418)** are persons with `kind: 'group'` and `members` (free-bible,
  `docs/supporting-material.md`). Their line in `person-pictures-known.txt` has `+others` in
  the scene, and `PersonArt` then draws two more with the same clothes in other colours. In a
  chapter a verse with a group counts a quarter (`GROUP` in `person-links.ts`), and those who
  lived before the book is about are only named there, so they come last (`BOOK_FROM`).
- **An id that changes** needs its line in the known list and in
  `person-id-aliases.ts`, or the picture and the address are lost.
- **Who belongs together** (families, the people of a chapter, a story and an event) is
  worked out by `src/lib/person-links.ts` from the persons in the base and kept in
  `db_meta` (`person_links/*`). It is done at every import and every deploy, so nothing
  is to be run by hand.
- **A story and a church day** have pictures of their own (`historiebilder.md`). Until one is
  drawn it has the people in it, up to three in one picture (`GroupPicture`): those in the
  verses of a story, and those chosen by hand for a day in `src/lib/day-casts.json`, with its
  liturgical colour behind them (`dayBook()` in `church-year.ts`). `theme-casts.json` is the
  same for the themes. The app has the pictures of both (`scripts/build-packs.ts`).
- **«Who is here»** on the chapter page is links without JavaScript; `reading.js` makes
  a press open the card.

## The pictures of the themes

Every theme has a drawing of its own, and it is made from one of the theme's own verses.
The book of that verse gives the tile and the page of the theme their colour.

- **`public/img/themes.svg`** has them, one symbol on each line, `#theme-<id>`, and
  **`src/lib/theme-pictures.json`** the verse: `"omvendelse": [29, 2, 12, 13]` is Joel
  2:12-13. `src/views/theme.tsx` draws both the tile (`ThemePicture`) and what the band
  of a theme has (`themeBand`).
- **A new theme** is shown with the people of `theme-casts.json`, or the cover of its
  book, until it is drawn; nothing stops. `bun test ./scripts/check-drawings.ts` says which
  have none, and whether a verse has left its theme. Then: draw the symbol, write its line
  in the JSON, run the export.
- **To draw one:** the box is `0 0 160 120`. What must be seen is inside 20 to 140 and 12
  to 112, and has to be understood at 110 px, the width of a tile on a phone. The ground is
  the cloth of the book, which is behind the drawing and not in it. Land, sea and sky in
  `var(--m)` and `var(--d)` go on to `-2400` and `2600`, and a ray that leaves the box is
  640 long: in the band of the theme the same drawing is as wide as the window. Above the
  box there is nothing lighter than a ray, since the title stands there on a phone.
  People and things have the colours they have in `people.css`, written in. Faces have no
  features, God is light, Jesus is the same person as in the stories (`historiebilder.md`),
  the Spirit is a dove, and nobody is hurt or dies. Each has something that moves by the clock in `live.css`.
- **The file is large** (0.8 MB, 152 kB on the way), so it is fetched only where there are
  many: `/temaer`, the themes in the search, and the list in the study panel, there first
  when the reader opens it (`later`, `live.js`). Where there is one, the drawing stands
  in the page (`alone`, and in the band).
- **In the band** the drawing stands below the words on a phone and beside them on a wide
  screen, and fades where the words are. The rules are in `detail.css`, and
  `test/theme-pictures.test.ts` puts every title in every language in it.

## The pictures of the chapters

Every chapter has a picture: one or two things that stand in it, in the colours of the
book. In the band it stands in front of the cover, which steps back into its cloth
(`is-back`, `is-front` in `covers.css`). The band is no taller for it. The first chapter
is the book and has the large cover; the chapter the cover is drawn from has the cover.

- **`scripts/chapter-pictures.txt`** is what is chosen, by hand, one line for a chapter:
  `22 ram+thornbush :13` is a ram beside a bush, and the ram is in verse 13. The signs
  are explained at the top of the file. **After a change:**
  `bun scripts/chapter-pictures.ts`, which writes `public/js/chapter-lines.js`.
- **`public/img/things.svg`** has the drawings, 512 of them, in the same variables as the
  covers. The `viewBox` is the drawing itself, without air: the script reads it to place
  the thing. A new one also needs a line in `chapter-pictures-words.txt`: the Norwegian
  words that say it. A `~` after the name is a thing that hangs in the air.
- **What it may show:** things, animals, places, plants, and small figures without a face.
  The verse must have the thing in it: run `bun test ./scripts/check-drawings.ts` when a
  drawing, a figure or its verse is chosen. It is not among the tests, because new wording
  in our Bible must never stop anything.
  Nobody is hurt or dies in a picture. Where somebody takes his own life in the chapter,
  the picture is from another part of it and shows nothing of how.
- **In the band** the picture is part of the page (`views/chapter-picture.tsx`), half a
  kilobyte, and is the way to its verse. The line «On the drawing: Luke 15:4» says so (#642):
  `Drawn` in `views/cover.tsx`, one look for chapters, stories, themes and days. In a
  chapter of a wide screen it stands beside the title, so the text begins where it did.
  **Where there are many** (the sheet a chapter is
  chosen from, a book that is open on the front page) `public/js/chapter-pictures.js` puts
  them in when they are to be seen; then `things.svg` is fetched once. Without JavaScript
  or a connection the numbers stand as before. In the column of a wide screen the chapters are numbers.
- **On gold** (the Gospels and Acts) the cloth is darker under light things: `--tile`.
- **A chapter that is read** (#487) has the light and the dark of its box change places, and a
  tick (`public/js/read-chapters.js`, `read-chapters.css`), in the open book on the
  front page and in the sheet. The drawing follows, because it takes its colours from the box.

## The figures of a chapter (#409)

A button under «Who is here» opens a figure where it stands. On a wide screen the
buttons stand first in the study panel instead. `src/views/figures.tsx` has the
buttons, `src/routes/pages/figures.tsx` the page each one leads to
(`/figur/<name>/<book>/<chapter>`, noindex), and `public/js/figures.js` fetches that
page and takes `[data-figure]` out of it. No figure is in the chapter page itself.

- **The map** is drawn by `src/lib/map.ts` for the 843 chapters with a place in
  `src/lib/places.json`. `src/lib/chapter-map.ts` chooses the names: Norwegian as the
  chapter spells them, the others from `place-names.json`, and the English name with
  `lang="en"` where the language has none.
- **The ten that explain a text** are drawn in `src/views/chapter-figures.tsx`;
  `src/lib/figures.ts` says which chapter has which. A new one needs a line there, a
  component in `DRAWN`, an icon, its texts in all eight languages and a path in
  `test/chapter-figures.test.ts` and `test/pages.ts`. A number from the Bible is
  checked against `osnb` in `scripts/check-drawings.ts`: add the check with the figure.
- **Names in the figures** come from the people, through `nameInFigure()`: the camp
  and the ages have the names in the reader's own language, the others have them in
  Norwegian and English.
- **What changes when the reader presses or drags** is in `figures.js`. Every step
  stands in the page, so without JavaScript nothing is missing.
- **New places or a new edition:** `scripts/make-places.py` makes `places.json` from
  OpenBible.info, and `bun scripts/make-place-names.ts` reads the names out of our own
  editions afterwards. With a language after it, it prints what it left out: read that
  list before you commit.
- **The large map** (#422) is `/kart`: `src/views/atlas.tsx` has the `<dialog>` with all
  the places as JSON, and `public/js/atlas.js` draws it. A press on any small map makes
  `figures.js` fetch that page, once, and open the dialog over the page, in the colours
  of the book. What stands on the small map comes with it in `data-here` on the
  `<svg>` (`mapOf()`): a new figure with a map only needs `<OpenAtlas />` in its
  `.fig-art`. Names are laid out again for every view, the most named first; a place
  without room has a small dot, or nothing until the reader is closer.
- **Large text** gets the same map on fewer units (`?tekst=stor`), so the names grow.
- OpenBible.info (CC BY 4.0) must be named on `/om` and under the map.

## What is easily broken

- **`<use>` and `file.svg?v=…#cover-32`:** `public/sw.js` must match an address with
  both a version and a fragment, or the covers are gone without a connection.
- **Large text on a narrow phone.** The titles stop at a share of the screen
  (`min(2rem, 10vw)`), since a word divided in a title reads worse than a title that
  is only as large as before. The drawing does not grow with the text, so text beside
  it gets a `max-width`. Look at 320 px with 150 % text.
- **The wheel of the church year** is worked out from Easter (`src/lib/church-wheel.ts`),
  not from the data, and turns with the page's day. The sky on the front page has the
  liturgical colour from the server; the light is set from the reader's clock, so the
  answer is the same for everybody and can be cached.
- **The first letter** of a book is `::first-letter`: the text is one piece for a
  screen reader and for copying.

## The drawings in free-bible

Every drawing lies as a file of its own in `free-bible/graphics`, MIT, but CC BY 4.0 for the two maps with
places from OpenBible.info (#442, #496). The pictures of the walk through time are
there too (`scripts/export-walk.ts`): the stops, the gates, and what stands beside the road.
After a change in a drawing: `bun scripts/export-graphics.ts --out <free-bible>/graphics`,
commit it there, and update the free-bible the deploy uses. `graphics-in-free-bible`
is red until then.

## The tests

`book-covers` (66 of each, contrast in both themes, the verse exists), `page-colour`
(every page in `PAGES` has a colour or a reason, and one `<h1>`), `book-band` (the 66
names in eight languages take two lines at most and stay off the drawing),
`front-page`, `person-pictures`, `theme-pictures`, `chapter-pictures`, `og-chapter-card` and `live-drawings` (at rest as drawn, ends within five
seconds on every page in `PAGES`, still when asked to be).
