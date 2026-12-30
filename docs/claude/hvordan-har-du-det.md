# «How are you?» (`/hvordan-har-du-det`, #523)

Six skies on the front page, thirty-four answers on the page: someone in the Bible who had
it the same way, a verse, a prayer to borrow, and somebody to call.

## The promise

The page says «Det du velger her, blir hos deg», so nothing may break it:

- Every answer is in the page from the start. Nothing is fetched when one is pressed.
- A link within the page is `#<id>`. The script takes it out of the address at once, and the
  title is the same throughout.
- The week is in `localStorage` (`bible-light`), and is in neither `sync.js`, `plus.js` nor
  the file the reader saves from the settings. Do not log, count or sync an answer.

`test/how-are-you.test.ts` presses the buttons in a real browser and reads what the server got.

## Where things live

- **The texts**: `generate/how_are_you/<language>.json` in free-bible. The import keeps them in
  `db_meta` (`how_are_you/<language>`). Verses, themes and stories are only named there.
- **`src/lib/how-are-you.ts`**: the shape of the file, and everything it names.
- **`src/views/how-are-you.tsx`**, **`public/css/how-are-you.css`**, **`public/js/how-are-you.js`**
  (the page), **`how-are-you-row.js`** (the front page), **`how-are-you-light.js`** (the week).
- **`public/img/weather.svg`** (the house) and **`public/img/answers.svg`** (the answers no story or
  theme has a picture of). A change in them needs `scripts/export-graphics.ts`.

## Change a text

1. Edit the file in free-bible and run `bun test tests/how-are-you.test.ts` there.
2. Import it, and send it out with `server/deploy-bibel-data.sh db_meta content_hashes`.

## Another language

Somebody writes the file, prayers and all, with **the helplines of that country** looked up at
their own sites. Then add the language to `HOW_ARE_YOU_LOCALES`. The front page, the sitemap
and the hreflang cluster follow that list.

## Take it away

Take the language out of `HOW_ARE_YOU_LOCALES`: the row on the front page goes, and the page with it.
