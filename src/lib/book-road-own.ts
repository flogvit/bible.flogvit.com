// The stops on the road the book came (docs/claude/book-road.md) that only one language has: its own first books. They are
// told in that language alone, so they are not in the dictionaries. Where they stand on the road, with their year and
// where each can be looked up, is in book-road.ts.

import type { Locale } from './i18n.ts';

export const OWN_STOPS: Record<Locale, Record<string, { title: string; is: string }>> = {
  en: {
    tyndale: {
      title: 'Smuggled in bales of cloth',
      is: 'William Tyndale’s New Testament is printed in Worms and smuggled to England in bales of cloth. The copies that are found are burned. Three are left.',
    },
    'king-james': {
      title: 'Forty-seven men',
      is: 'Forty-seven men in six groups work on the Bible that King James has asked for. The verse that comes with you is theirs.',
    },
  },
  nb: {
    stjorn: {
      title: 'Fortellingene på norrønt',
      is: 'Stjórn gjenforteller Bibelens eldste fortellinger på norrønt. Et forord som er omstridt, sier at kong Håkon 5. ville ha dem for mennene ved hoffet.',
    },
    'danish-1550': {
      title: 'Kongens bibel',
      is: 'Kristian 3. lar hele Bibelen trykke på dansk, rundt 3000 bøker. 96 av dem kommer til Norge. Dansk er bibelspråket her helt til 1904.',
    },
    'norwegian-1904': {
      title: 'På norsk',
      is: 'Det norske bibelselskapet gir ut den første hele Bibelen på det vi i dag kaller bokmål. Den på nynorsk kommer i 1921.',
    },
  },
  nn: {
    stjorn: {
      title: 'Forteljingane på norrønt',
      is: 'Stjórn fortel att dei eldste forteljingane i Bibelen på norrønt. Eit forord som er omstridt, seier at kong Håkon 5. ville ha dei for mennene ved hoffet.',
    },
    'danish-1550': {
      title: 'Kongens bibel',
      is: 'Kristian 3. lèt heile Bibelen trykkje på dansk, rundt 3000 bøker. 96 av dei kjem til Noreg. Dansk er bibelspråket her heilt til 1904.',
    },
    'nynorsk-1921': {
      title: 'På nynorsk',
      is: 'Det nye testamentet kom i 1889. Så gjev Studentmållaget i Oslo ut heile Bibelen på nynorsk, i 100 000 eksemplar. Ho blir kalla Fyrebilsbibelen.',
    },
  },
  sv: {
    'swedish-1526': {
      title: 'Nya testamentet på svenska',
      is: 'Nya testamentet trycks på svenska för första gången. Uttryck som ”pärlor för svin” lever kvar därifrån.',
    },
    'gustav-vasa': {
      title: 'Gustav Vasas bibel',
      is: 'Hela Bibeln trycks i Uppsala av Georg Richolff från Lübeck. Mycket av texten läses i svenska biblar ända till 1917.',
    },
  },
  fr: {
    olivetan: {
      title: 'La Bible d’Olivétan',
      is: 'Olivétan traduit l’Ancien Testament de l’hébreu et le Nouveau du grec. Les vaudois du Piémont paient l’impression, à Serrières, près de Neuchâtel.',
    },
    segond: {
      title: 'Louis Segond',
      is: 'Louis Segond, de Genève, traduit toute la Bible de l’hébreu et du grec. Le verset qui vous accompagne est le sien, dans l’édition de 1910.',
    },
  },
  es: {
    bear: {
      title: 'La Biblia del Oso',
      is: 'Casiodoro de Reina publica la Biblia en español en Basilea. En la portada hay un oso que busca miel y justo el versículo que te acompaña. La Inquisición la prohíbe.',
    },
    valera: {
      title: 'Veinte años de correcciones',
      is: 'Cipriano de Valera la revisa durante veinte años y la publica en Ámsterdam. De los dos viene el nombre Reina-Valera.',
    },
  },
  fi: {
    agricola: {
      title: 'Uusi testamentti suomeksi',
      is: 'Mikael Agricolan Uusi testamentti, Se Wsi Testamenti, painetaan Tukholmassa. Siinä on 718 sivua.',
    },
    'finnish-1642': {
      title: 'Koko Raamattu suomeksi',
      is: 'Lähes sata vuotta myöhemmin koko Raamattu on suomeksi. Sinua seuraava jae on vuoden 1776 Raamatusta.',
    },
  },
  de: {
    'luther-1534': {
      title: 'Die ganze Bibel',
      is: 'Zwölf Jahre nach dem Neuen Testament ist die ganze Bibel auf Deutsch fertig. Hans Lufft druckt sie in Wittenberg.',
    },
    canstein: {
      title: 'Eine Bibel, die sich alle leisten können',
      is: 'Carl Hildebrand von Canstein gründet in Halle die erste Bibelanstalt der Welt. Der fertige Satz bleibt stehen, und ein Neues Testament kostet nur zwei Groschen.',
    },
  },
};
