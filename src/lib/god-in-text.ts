// Where the text names God, the Holy Spirit and Jesus (#428).
//
// The people's own references cannot say it: God had 195 in the whole Bible, and
// a list of every verse that names him would be sent along with every chapter.
// The Norwegian text tells them apart by its capital letters: «Gud», «Herre» and
// «Ånd» are the living God, «gud», «herre» and «ånd» are not.

const names = (words: string) => new RegExp(`(?<!\\p{L})(?:${words})(?!\\p{L})`, 'u');

const GOD = 'Guds?|GUDS?|Jahves?|Den (?:høyeste|Høyeste|allmektige|Allmektige)s?|(?:El )?Sjaddai';
const GOD_OLD = names(`${GOD}|Herrens?|HERRENS?|Herres?`);
/** In the New Testament «the Lord» is most often Jesus, and God is «the Father». */
const GOD_NEW = names(`${GOD}|Fars?|Faderens?`);
const SPIRIT = names('Åndens?|Ånds?|Talsmannens?');
const JESUS = names('Jesus|Jesu|Kristus|Kristi');

export type InText = 'jesus' | 'gud' | 'den-hellige-and';

/** The verses of a chapter in our Norwegian text that name each of them. Jesus is in every chapter of the Gospels: in Matthew 5 he speaks from beginning to end without being named. */
export function godInText(book: number, verses: readonly { verse: number; text: string }[]): Map<InText, number[]> {
  const found = new Map<InText, number[]>();
  const look = (id: InText, name: RegExp) => {
    const at = verses.filter((v) => name.test(v.text)).map((v) => v.verse);
    if (at.length) found.set(id, at);
  };
  if (!verses.length) return found;
  if (book >= 40) look('jesus', JESUS);
  if (book >= 40 && book <= 43 && !found.has('jesus')) found.set('jesus', []);
  look('gud', book < 40 ? GOD_OLD : GOD_NEW);
  look('den-hellige-and', SPIRIT);
  return found;
}
