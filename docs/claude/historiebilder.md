# The pictures of the stories

Every story on `/historier` has a picture of its own: a scene from one of its verses, put
together from parts. The book of that verse gives the land and the page their colour
(`farge-og-omslag.md`). It stands in the lists, on the parts of the Bible, in the band of
the story, on the card in the search and in the study panel. The days of the church year,
the events on the timeline, the prophecies, what the Gospels tell together, the events
in a life and the important words have theirs in the same way (below).

## Where things live

- **`src/lib/story-pictures.json`**: one line for each story, `"slug": "verse|part part …"`.
  This is what is chosen, and the only file a new picture needs.
- **`public/img/scenes.svg`**: the parts, one `<g id>` on each line: poses (`b-`, and
  the arm in front of what is held, `f-`), heads (`h-`), garments (`o-`), what a hand holds
  (`i-`), skies (`l-`), places (`s-`), groups (`g-`), animals (`a-`) and large things (`x-`).
  **`src/lib/scene-parts.json`** says where a head and a hand go on each pose.
- **`src/lib/scene-looks.ts`**: what people without a name wear. One with a name has the
  clothes, skin and hair of the person's own picture (`person-pictures.json`).
- **`src/lib/scene-things.ts`**: how tall each thing in `things.svg` is beside a person, and
  what it is made of.
- **`src/lib/story-pictures.ts`** reads a line, `src/views/story.tsx` draws it, and
  **`public/css/scenes.css`** has the colours, also those of a night in a gold book.

## A new story

1. Read the story, and choose the moment. The verse is one of the story's own, and what is
   seen stands in it. Look at the pictures beside it too: no two are the same.
2. `bun scripts/story-picture-sheet.ts parts > sheet.html` shows every part with its name.
3. Write the line, and look at it: `bun scripts/story-picture-sheet.ts '<line>' > sheet.html`.
4. Put it in the JSON, and run `bun test ./scripts/check-drawings.ts` (every story has a
   picture, from its own verses) and `bun scripts/export-graphics.ts --out <free-bible>/graphics`.

Until then the story is shown with the people in it, or the cover of its book; nothing
stops. A line with a mistake is shown the same way, and `test/story-pictures.test.ts` says
which word it is. **A slug that changes** needs its new name in the JSON
(`STORY_SLUG_ALIASES`).

## A line

```
9.17.40-49|haze sun@28,20 /valley goliat.guard+spear+shield@116*1.42 david.sling:curls,bare+sling@44
```

Book, chapter and verse; then what is in the picture, from the back to the front. The
picture is 160 wide and 120 high, and people stand at `y` 110.

| written | is |
|---|---|
| `haze`, `night`, `sun@28,20` | a sky or a light. The sky comes before the place |
| `/tents` | a place |
| `david.sling@52` | a person with a name (the id in `generate/persons/`), a pose, and where |
| `man5.walk`, `king2.throne` | somebody without a name |
| `man5.hold:red/wool,turban,mantle` | other clothes: robe/cloth, what is on the head, what is over it. `s1`–`s5` is the skin, `h1`–`h6` the hair |
| `man5.hold+cup` | what the hand holds; a pose with two hands can have two |
| `man5.ride^donkey@80` | on the back of an animal, or on a bed |
| `people@100,104*.8` | a group, an animal or a large thing |
| `#anchor@120*1.4` | a thing from `things.svg` |
| `cup@80,96*2.4` | what a hand holds, standing alone |
| `*1.2`, `<`, `~8` | larger, turned the other way, tilted |

What stands higher up is further away and becomes smaller by itself. What hangs in the air
and what is held needs a larger number to be seen (`openscroll@122,44*3.6`).

## The days, the events, the prophecies and the parallels

**`src/lib/scene-pictures.json`** has the same lines for what is not a story:

| kind | its id | stands |
|---|---|---|
| `days` | the day (`julaften`) | in the list of the church year, and in the band of the day |
| `readings` | where the gospel of a Sunday without a name begins (`43.10.11`) | the same |
| `events` | the event (`pentecost`), or one on the timeline of a book (`40.matthew-gethsemane`) | on the timeline, in the search and the study panel |
| `prophecies` | the prophecy | in its row, the search and the study panel |
| `parallels` | the parallel | in its row and its band, the search and the study panel |
| `psalms` | its number | on a psalm that can be watched (`vandring.md`), and in the lists of them |
| `moments` | a name for it (`into-the-ark`) | in a life, where nothing else tells it |

- **A line that begins with `=` borrows a picture**: `=david-og-goliat` is that of the story,
  `=events/pentecost` that of the event. Most of them do. One has a line of its own where no
  story shows the moment, or where two in the same list would be alike.
- **In the code** it is `<ScenePicture kind="events" id={e.id} />`, and `sceneBand()` for a band.
  `StoryPicture` and `storyBand()` are the same for a story.
- **What is new in free-bible** has the people of the day (`day-casts.json`) or a cover until
  it has a line. `bun test ./scripts/check-drawings.ts` says which.
- **A row that opens shows its picture large**: `ExpandRow` with the picture as its `cover`.
- **A life (`/personer/<id>`) finds its own pictures** by the verses
  (`src/lib/life-pictures.ts`): each event has that of the story, the event or the moment
  that tells it, and none comes twice. Of two that tell the same, the one with the person in
  it comes first. Nobody chooses, so a new person has them too. To give an event a picture,
  write a line in `moments` with one of its verses.
- **An event without one has the picture of its chapter.** Ten are without on purpose:
  killing and abuse. Nobody's portrait stands there: no victim has the face of the one who did it.

## The important words

**`src/lib/word-pictures.json`** has a line for each article of the dictionary (#631,
`ordartikler.md`): `"tillit": "19|day /road man4.reach@62 child.child@96"`. Before the `|` is only the book
that gives the colours, the one the article has most verses from: a word is in many verses,
and its picture leads to none of them.

- **It stands** in the list and in the band of the article, below it with the words it points
  to, beside the word in the study panel, and at the top of the search.
- **A new article** has the cover of its book until it has a line. Write one, look at it
  (`bun scripts/story-picture-sheet.ts words/<id>`), and run `bun test ./scripts/check-drawings.ts`,
  which says which words have none.
- **Show what the word is**, not the word: the thing itself, large, or the moment it is known
  from. A word for something inside us is what somebody does: *tillit* is a father and a child
  on the road. One large thing is best at `*1.8` to `*2.6`, a city or a temple at `*1` to `*1.3`.
- **Something moves in every one.** A thing that stands still has a sun, a moon, a cloud or a
  lamp beside it (`haze sun@130,22 /ground jarbig@80*1.5`). The tests say where nothing does.
- **No two are the same**, and no word has the picture of a story. Where the article tells of
  somebody who takes his own life, the picture is from another part of it.

## What a picture shows

- What must be seen is inside 12 to 148 and 12 to 114, and is understood at 110 px, the width
  of a tile on a phone: one moment, two or three figures, one thing that tells it.
- Faces have no features. God is light and never a person, and the Spirit is a dove. Nobody is
  hurt or dies in a picture: a battle is an empty helmet, a death is those who mourn. Where
  somebody takes his own life the picture is from another part of the story and shows nothing
  of how.
- It moves by the clock in `live.css`, a little, and rests as it was drawn. A new part has
  `var(--sway,0)`, `var(--lean,0)`, `var(--glow,0)` … as the others do; always the `,0`.
- Land, sea and sky go on to `-2400` and `2600`: in the band the picture is as wide as the
  window. A room ends with its walls.

## Jesus

Jesus is a person among the others, and the same man everywhere: a white robe, a blue mantle
over one shoulder, hair parted in the middle, a short beard. A soft light round him says who he
is. It comes by itself with the name (`light` in `scene-looks.ts`), and it is all that shines.

- **He does what he does in the verse**: `jesus.bless@44`, `.talk`, `.reach`, `.tend`, `.sittalk`,
  `.walk`, `.fold` before the council, `.ride^colt`. `jesus@44` alone only stands there.
- **High in the picture he becomes small, as everyone does**, and needs a larger number:
  `jesus.raise@80,64*1.55` with a cloud before his feet.
- The child is `+lightchild` in somebody's arms and `manger` in the stable; the boy is
  `jesus.child:young,bare`. The risen one in Revelation has other clothes, but the light stays:
  `jesus.preach:linen/saffron,h5,bare`.
- **The cross is empty.** Where he suffers, he stands with folded hands.
- In the drawings of the themes he is the same figure, with the colours written in:
  `bun scripts/story-picture-sheet.ts figure jesus.bless`.

## How it reaches the reader

- **Where there are many** the parts come from `scenes.svg` and `things.svg` (100 and 76 kB on
  the way, once), and a picture is 0.7 kB in the page. In the study panel they are fetched
  when the reader opens the list (`later`).
- **Each picture in a list is a layer of its own** (`will-change` in `people.css`). Without it
  Safari paints every part of every picture again at each step of a scroll.
- **Where there are one or two** (the band, the story before and after, the card in the
  search) the parts stand in the page itself (`alone`), some 7 kB for each picture.
- **In the band** the picture stands below the words on a phone and beside them on a wide
  screen, by the same rules as the themes (`.band-wide` in `detail.css`).
  `test/story-pictures.test.ts` puts the longest titles of every language in it.
