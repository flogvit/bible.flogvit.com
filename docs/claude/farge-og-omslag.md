# Colour and covers (#390–#394)

Every book has a cover: a drawing taken from one of its verses, and a colour that
says where in the Bible it stands. The covers are the only pictures on the site.

## Where things live

- **`public/img/covers.svg`**: the 66 drawings, symbols `#cover-1` to `#cover-66`,
  one cached file. They paint with `--a` (the cloth), `--d`, `--m`, `--l`, `--g`
  (gold) and `--t` (the text on the cloth).
- **`public/css/covers.css`**: those variables per book (`.book-43`), the paper
  (`:root.in-book`), the cover (`.cover`, `.covers`) and the band (`.band`).
- **`src/views/cover.tsx`**: `Cover`, `Covers`, `CoverArt`, `Band` and `banded()`.
- **`src/lib/covers.ts`**: `PAGE_BOOK`, the book whose colour a page has when it
  does not belong to one, and `coverVerse()`, the verse behind each drawing.
- **`assets/og/generated/cover-<id>.rgb.gz`**: the same covers on the share cards.

## A new page

1. Give `Layout` a book: `{...banded({ book: PAGE_BOOK.x, title, sub })}`. That puts
   `in-book book-N` on `<html>` and the band above `.site-main`. A page about one
   thing (a story, a person, a theme) takes the book it is most about, and `open`.
2. A page that keeps the plain paper goes on `ON_PAPER` in `test/page-colour.test.ts`,
   with the reason. A page that has neither is red.
3. The band holds the page's only `<h1>`.
4. In your own CSS, use `--accent` for links and `--mark` for bars and lines. For the
   colour of another book on the page, put `book-N` on the element; add `book-mark`
   when it is a bar or an arc, because the cloth itself is too dark on dark paper.

## A new or changed drawing

Change the symbol in `covers.svg`, then `bun scripts/generate-og-card.ts`: the share
cards are drawn beforehand and do not follow by themselves. The verse in `covers.ts`
must be the one the drawing shows; the first chapter of the book links to it.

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

## The tests

`book-covers` (66 of each, contrast in both themes, the verse exists), `page-colour`
(every page in `PAGES` has a colour or a reason, and one `<h1>`), `book-band` (the 66
names in eight languages take two lines at most and stay off the drawing),
`front-page` and `og-chapter-card`.
