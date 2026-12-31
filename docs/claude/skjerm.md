# Rooms: the large screen on the phones of those who are there (#578)

The speaker's app (flogvit/flogvit-com-bibel-app) opens a room and shows a QR code. It leads to
`/skjerm/<id>`, which follows what is shown, in the language and edition of each reader.

## Who sends what

- `POST /api/rooms` `{hours}` → `{id, key, endsAt, path}`. No account. The `key` is shown once; we keep a hash of it.
- `POST /api/rooms/:id/shown` `{from, items}` with the key. `from` is how many the app knows have
  arrived, so what is sent again is not shown twice, and what was shown without a network is sent
  together when it is back.
- `GET /api/rooms/:id/stream` (events) is what a phone listens to, `GET /api/rooms/:id` the same once.
- `GET /api/rooms/piece?item=&bible=&lang=` is one thing as HTML.
- `DELETE /api/rooms/:id` with the key ends it.

## Rules

- **The address is `/skjerm/`, not `/rom/`**: `/rom/1` is Romans 1. A new page never takes the name of a book.
- **Only references, never words.** `roomItem()` in `src/lib/room-items.ts` reads them, and what is not
  found is refused with 422. So nothing the speaker or anybody else writes can come out on the page.
- **The numbers are osnb's.** Every edition is moved there through KVN at the import, and an app does the
  same with a text of the reader's own.
- **Nothing is kept about who follows**, and a room that has ended, or whose time is out, is deleted.
  Unknown and ended give the same 404.
- **A hall is one address.** The pages hold back whoever asks for many at once (`page-cache.ts`), so
  what the phones ask for again and again stands under `/api/` and is remembered: one piece is made
  once per language and edition. Put nothing they need on a page. The first try had the pieces among
  the pages: 174 of 400 got a 429. `test/meeting.test.ts` has two hundred phones behind one address.
- **The line says something every 20 seconds**, less than `idleTimeout` in `src/index.ts`.
- **The database is the truth and memory answers**: a new version of the site does not end a meeting,
  and the phones come back by themselves.
- What is open on the phone stays when the screen is empty and when the meeting is over.
- A language chosen on the page wins over the one chosen for the site (`chosen-language.ts`).

A new kind of thing: a `case` in `roomItem()`, `nameOf()` and `RoomView`, a line in the test, and the
same in the apps.
