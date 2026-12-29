// Who lived at the same time, in the whole Bible (docs/claude/samtidige.md, #486).
// Chosen by hand, like the stops of the walk: the names are the people's own, from
// the database, and the years follow the Bible's timeline (Abraham called in 2091 BC,
// the exodus in 1446 BC).
//
// A year is one number: before Christ it is negative, and there is no year 0. The
// years of Genesis are counted from Adam, as chapters 5 and 11 count them; ADAM is
// where that count begins when Abraham, born when Terah was 130 (Genesis 11:32, 12:4,
// Acts 7:4), is born in 2166 BC. It is a place on the axis and never shown as a year.

// @ts-expect-error — shared client module without types
import { sharedYears } from '../../public/js/life-years.js';

export const ADAM = -4174;
export const ABRAHAM = -2166;
export const FLOOD = ADAM + 1656;

/**
 * How we know the years.
 * `told`: the Bible gives the length of the life, or the age when something with a known year happened.
 * `about`: the life is known roughly.
 * `seen`: we only know the years we meet the person in the text, or a reign. The rest of the life is drawn around them, roughly.
 * `time`: only roughly which time, worked out in lifetimes-rest.ts.
 */
export type Known = 'told' | 'about' | 'seen' | 'time';
export interface Lifetime { id: string; from: number; to: number; known: Known; /** The years we meet somebody who is only `seen`; from and to are then roughly the whole life. */ met?: [from: number, to: number] }

export interface Era { id: EraId; from: number; to: number; /** The year the slider starts at. */ start: number; /** The colour of a book from that time. */ book: number }
export type EraId = 'adam' | 'abraham' | 'egypt' | 'moses' | 'judges' | 'david' | 'elijah' | 'jeremiah' | 'exile' | 'between' | 'jesus';
export const ERAS: Era[] = [
  { id: 'adam', from: ADAM, to: ABRAHAM, start: ADAM + 900, book: 1 },
  { id: 'abraham', from: ABRAHAM, to: -1780, start: -2030, book: 13 },
  { id: 'egypt', from: -1779, to: -1531, start: -1650, book: 5 },
  { id: 'moses', from: -1530, to: -1370, start: -1445, book: 2 },
  { id: 'judges', from: -1370, to: -1050, start: -1100, book: 7 },
  { id: 'david', from: -1050, to: -931, start: -1015, book: 10 },
  { id: 'elijah', from: -930, to: -723, start: -865, book: 12 },
  { id: 'jeremiah', from: -722, to: -587, start: -625, book: 24 },
  { id: 'exile', from: -586, to: -425, start: -540, book: 27 },
  { id: 'between', from: -424, to: -41, start: -165, book: 39 },
  { id: 'jesus', from: -40, to: 100, start: 29, book: 43 },
];

const MARKS: Record<string, Known> = { '=': 'told', '~': 'about', ':': 'seen' };

const read = (lines: string, zero = 0): Lifetime[] => lines.trim().split('\n').map((line) => {
  const [id, mark, from, to] = line.trim().split(/\s+/);
  return { id: id!, known: MARKS[mark!]!, from: zero + Number(from), to: zero + Number(to) };
});

/** Years after Adam: Genesis 5, 7:6, 11:10-32, 17:17, 21:5, 23:1, 25:7.17.26, 35:28, 41:46, 47:28, 50:26. */
const GENESIS = read(`
  adam = 0 930
  eva : 0 130
  kain : 1 130
  abel : 1 130
  set = 130 1042
  enosj = 235 1140
  kenan = 325 1235
  mahalalel = 395 1290
  jared = 460 1422
  enok = 622 987
  metusalem = 687 1656
  lamek-metusalems-sonn = 874 1651
  noah = 1056 2006
  jafet : 1556 1657
  kam : 1556 1657
  sem = 1558 2158
  arpaksjad = 1658 2096
  salaf = 1693 2126
  eber = 1723 2187
  peleg = 1757 1996
  reu = 1787 2026
  serug = 1819 2049
  nakor = 1849 1997
  tarah = 1878 2083
  abraham = 2008 2183
  sara = 2018 2145
  ismael = 2094 2231
  isak = 2108 2288
  jakob-israel = 2168 2315
  josef-gt = 2259 2369
`, ADAM);

const AFTER = read(`
  lot : -2091 -2067
  melkisedek : -2083 -2083
  hagar : -2080 -2063
  rebekka : -2026 -1929
  laban : -2026 -1909
  esau : -2006 -1886
  rakel : -1929 -1906
  lea : -1922 -1909
  bilha : -1920 -1909
  silpa : -1920 -1909
  ketura : -2028 -1991
  efraim-josefs-sonn : -1880 -1805
  manasse-josefs-sonn : -1880 -1805
  ruben : -1921 -1859
  simeon-leas-sonn : -1920 -1859
  levi-leas-sonn ~ -1919 -1782
  juda : -1918 -1859
  dina : -1908 -1908
  benjamin : -1906 -1859
  tamar-juda : -1895 -1895

  miriam : -1526 -1407
  aron = -1529 -1406
  moses = -1526 -1406
  josva = -1485 -1375
  kaleb ~ -1485 -1390
  reuel : -1486 -1445
  sippora : -1486 -1445
  farao-exodus : -1446 -1446
  hur : -1446 -1445
  besalel : -1445 -1445
  nadab-arons-sonn : -1446 -1445
  abihu : -1446 -1445
  elasar : -1445 -1375
  korah-levitt : -1446 -1444
  pinhas : -1407 -1370
  bileam : -1407 -1406
  balak : -1407 -1406
  rahab : -1406 -1406
  akan : -1406 -1406
  otniel : -1399 -1327

  ehud : -1309 -1309
  sjamgar : -1230 -1230
  debora : -1209 -1169
  barak : -1209 -1209
  jael : -1209 -1209
  sisera : -1209 -1209
  gideon : -1162 -1130
  abimelek : -1130 -1127
  noomi : -1110 -1099
  rut : -1105 -1099
  boas : -1100 -1099
  jefta : -1100 -1094
  hanna : -1106 -1095
  elkana : -1106 -1095
  eli = -1173 -1075
  samson ~ -1090 -1055
  dalila : -1055 -1055
  samuel ~ -1105 -1014

  isai : -1025 -1016
  saul ~ -1080 -1010
  jonatan ~ -1060 -1010
  isjbosjet ~ -1050 -1003
  abner : -1050 -1003
  david = -1040 -970
  goliat : -1024 -1024
  mikal : -1020 -1000
  abigajil : -1014 -1003
  akimelek : -1017 -1017
  ebjatar : -1017 -970
  joab : -1010 -970
  mefibosjet : -1015 -979
  natan : -995 -970
  sadok : -1000 -960
  batseba : -990 -970
  uria : -990 -990
  amnon : -1005 -985
  tamar-absaloms-soster-davids-datter : -985 -985
  absalom : -1005 -979
  akitofel : -990 -979
  husjai : -979 -979
  barsillai ~ -1059 -979
  adonja : -1003 -970
  hiram-tyrus : -1000 -950
  salomo ~ -988 -930
  dronningen-av-saba : -950 -950

  rehabeam = -971 -913
  jeroboam-i : -935 -910
  ahia : -935 -910
  sjemaja : -930 -925
  abia : -913 -911
  asa : -910 -870
  basja : -909 -886
  omri : -885 -874
  akab : -874 -853
  jesabel : -874 -841
  josjafat = -907 -848
  elia : -870 -848
  elisja : -865 -798
  nabot : -855 -855
  joram-akabs-sonn : -852 -841
  joram-juda = -880 -841
  akasja-jorams-sonn = -863 -841
  gehasi : -845 -838
  naaman : -840 -840
  hasael : -842 -798
  atalja : -853 -835
  jehu : -841 -814
  jojada-presten-som-veiledet-kong-joasj-av-juda : -841 -810
  joasj = -842 -796
  joel : -835 -835
  joas-israel : -798 -782
  amasja-joas-sonn = -821 -767
  jeroboam-ii : -793 -753
  jona : -785 -755
  asarja = -808 -740
  amos : -760 -750
  hosea : -755 -715
  gomer : -755 -750
  jotam-ussias-sonn = -775 -735
  akas = -755 -715
  jesaja : -740 -681
  mika : -735 -700
  pekah : -752 -732
  hosea-konge : -732 -722

  hiskia = -740 -686
  sankerib : -705 -681
  manasse-juda = -709 -642
  amon = -664 -640
  nahum : -650 -620
  sefanja : -640 -610
  josjia = -648 -609
  hulda : -622 -622
  hilkia-oversteprest : -622 -622
  habakkuk : -609 -605
  jeremia : -627 -575
  baruk : -605 -580
  joakas-josias-sonn : -609 -609
  jojakim = -634 -598
  jojakin ~ -615 -560
  sidkia-josias-sonn ~ -618 -586
  ebed-melek : -587 -586
  gedalja : -586 -586
  obadja : -586 -586

  nebukadnesar : -605 -562
  daniel ~ -620 -530
  hananja-sjadrak : -605 -580
  misjael : -605 -580
  abed-nego-asarja : -605 -580
  esekiel ~ -622 -571
  belsasar : -553 -539
  dareios-mederen ~ -601 -537
  kyros : -559 -530
  serubabel : -538 -515
  jesjua-josva : -538 -515
  haggai : -520 -520
  sakarja-profet : -520 -518
  dareios-i : -522 -486
  ahasverus : -486 -465
  vasjti : -483 -483
  ester : -479 -473
  mordekai : -479 -473
  haman : -474 -473
  artaxerxes : -465 -424
  esra : -458 -445
  nehemja : -445 -432
  sanballat : -445 -432
  malaki : -430 -430

  herodes-den-store : -37 -4
  augustus : -27 14
  sakarja-far-til-johannes : -6 -5
  elisabet : -6 -5
  simeon-i-tempelet : -5 -5
  anna : -5 -5
  josef-marias-mann : -6 8
  maria-jesu-mor : -6 30
  johannes-doperen ~ -5 29
  jesus ~ -5 30
  herodes-antipas : -4 39
  annas : 6 30
  tiberius : 14 37
  kaifas : 18 36
  pontius-pilatus : 26 36
  peter : 27 64
  andreas : 27 30
  johannes-apostel : 27 95
  jakob-sebedeus : 27 44
  filip : 27 30
  matteus : 27 30
  tomas : 27 30
  judas-iskariot : 27 30
  nikodemus : 27 30
  maria-magdalena : 28 30
  marta : 29 30
  maria-betania : 29 30
  lasarus : 29 30
  sakkeus : 30 30
  jakob-jesu-bror : 28 62
  gamliel : 20 30
  stefanus : 32 34
  filip-evangelisten : 32 57
  paulus ~ 5 67
  ananias-damascus : 35 35
  barnabas : 30 50
  tabita : 38 38
  kornelius : 40 40
  herodes-agrippa-i : 41 44
  klaudius : 41 54
  johannes-markus : 44 65
  silas : 49 64
  timoteus : 50 67
  lukas : 50 67
  lydia : 50 50
  titus : 49 66
  priskilla : 51 66
  akvilas : 51 66
  apollos : 53 57
  feliks : 52 59
  porcius-festus : 59 62
  herodes-agrippa-ii : 59 60
  onesimus : 61 61
  filemon : 61 61
`.replace(/\n\s*\n/g, '\n'));

/** Those whose first year is the year they were born. */
const BORN = new Set('eva kain abel jafet kam esau ruben simeon-leas-sonn juda benjamin efraim-josefs-sonn manasse-josefs-sonn mefibosjet amnon absalom adonja'.split(' '));
/** Those whose last year is the end of their life. */
const ENDS = new Set(`abel rakel miriam nadab-arons-sonn abihu korah-levitt elasar bileam akan otniel gideon abimelek jefta sisera goliat abner akimelek uria
  amnon absalom akitofel adonja joab jeroboam-i abia asa basja omri akab jesabel elia elisja nabot joram-akabs-sonn atalja jehu jojada-presten-som-veiledet-kong-joasj-av-juda
  joas-israel jeroboam-ii pekah sankerib gedalja nebukadnesar belsasar haman kyros dareios-i ahasverus artaxerxes
  herodes-den-store augustus tiberius klaudius judas-iskariot stefanus jakob-sebedeus herodes-agrippa-i jakob-jesu-bror peter porcius-festus`.split(/\s+/));
/** Born about, where thirty years before we meet them is wrong: the young, the old, and the rulers other books tell of. */
const ABOUT_BORN = new Map(Object.entries({
  rebekka: -2046, rakel: -1950, lea: -1950, dina: -1914, 'tamar-juda': -1913, miriam: -1536,
  noomi: -1155, rut: -1125, boas: -1150, hanna: -1128, dalila: -1080, isai: -1090, mikal: -1040, abigajil: -1036, batseba: -1010, 'tamar-absaloms-soster-davids-datter': -1003,
  jesabel: -893, atalja: -880, 'jojada-presten-som-veiledet-kong-joasj-av-juda': -940, gomer: -774, jeremia: -645, 'joakas-josias-sonn': -632,
  nebukadnesar: -634, 'hananja-sjadrak': -620, misjael: -620, 'abed-nego-asarja': -620, kyros: -600, 'dareios-i': -550, ahasverus: -519, ester: -497, artaxerxes: -490,
  'herodes-den-store': -73, augustus: -63, tiberius: -42, 'sakarja-far-til-johannes': -72, elisabet: -70, 'simeon-i-tempelet': -80, anna: -90, 'maria-jesu-mor': -22,
  'herodes-antipas': -20, 'herodes-agrippa-i': -10, klaudius: -10, 'johannes-apostel': 8, 'johannes-markus': 22, 'jakob-jesu-bror': 1, timoteus: 30, 'herodes-agrippa-ii': 27,
}));

/** Lives were longer before the flood, after it, and until Joseph. */
const lengthOf = (year: number) => (year < FLOOD - 200 ? 900 : year < ABRAHAM ? 450 : year < -1780 ? 120 : 65);
/** No year 0. */
const past0 = (from: number, years: number) => { const to = from + years; return from < 0 && to >= 0 ? to + 1 : from > 0 && to <= 0 ? to - 1 : to; };

/** Nobody lived for three years because we meet them for three. */
function wholeLife(life: Lifetime): Lifetime {
  if (life.known !== 'seen') return life;
  const { id, from, to } = life;
  const born = BORN.has(id) ? from : ABOUT_BORN.get(id) ?? past0(from, -30);
  return { ...life, from: born, to: ENDS.has(id) ? to : Math.max(to, past0(born, lengthOf(born))), met: [from, to] };
}

const all = [...GENESIS, ...AFTER].map(wholeLife);
/** Everyone, by the year they are first known. */
export const LIFETIMES: Lifetime[] = all.map((life, i) => ({ life, i })).sort((a, b) => (a.life.met?.[0] ?? a.life.from) - (b.life.met?.[0] ?? b.life.from) || a.i - b.i).map(({ life }) => life);
export const lifetimeOf = (id: string) => LIFETIMES.find((life) => life.id === id);
/** Who is shown in a time: those we meet in it, not everyone who may have been a child then. */
export const livesIn = (era: Era, lives: readonly Lifetime[] = LIFETIMES) => lives.filter(({ met, from: born, to: end }) => { const [from, to] = met ?? [born, end]; return from <= era.to && (to > era.from || from === to && from === era.from); });

type Years = Pick<Lifetime, 'from' | 'to'>;
/** Years the two shared, or null when one was gone before the other is known. */
export const shared: (a: Years, b: Years) => number | null = sharedYears;

/** So few lives reach from Adam to Joseph; each lived at the same time as the next. */
export const CHAIN = ['adam', 'metusalem', 'sem', 'isak', 'josef-gt'] as const;

/** `book chapter from to`, in the numbering of the verses of osnb. */
export type At = [book: number, chapter: number, from: number, to?: number];
export interface Meeting { a: string; b: string; at: At }

/** Where the Bible tells that two of them met: one line each, with the verse that says it. */
export const MEETINGS: Meeting[] = `
  adam eva 1 2 22-23
  adam set 1 5 3
  eva set 1 4 25
  noah sem 1 7 13
  noah kam 1 7 13
  noah jafet 1 7 13
  tarah abraham 1 11 31
  tarah sara 1 11 31
  tarah lot 1 11 31
  abraham sara 1 12 5
  abraham lot 1 13 8
  sara lot 1 12 5
  abraham melkisedek 1 14 18-19
  abraham hagar 1 16 3-4
  sara hagar 1 16 6
  abraham ismael 1 17 23
  hagar ismael 1 21 14
  abraham isak 1 22 7
  sara isak 1 21 3
  sara ismael 1 21 9
  isak ismael 1 25 9
  isak rebekka 1 24 67
  rebekka laban 1 24 29
  isak jakob-israel 1 27 22
  isak esau 1 27 1
  rebekka jakob-israel 1 27 6
  jakob-israel esau 1 33 4
  jakob-israel laban 1 29 13
  jakob-israel rakel 1 29 10-11
  jakob-israel lea 1 29 23
  laban rakel 1 29 10
  laban lea 1 29 23
  rakel lea 1 30 14
  lea ruben 1 29 32
  lea simeon-leas-sonn 1 29 33
  lea levi-leas-sonn 1 29 34
  lea juda 1 29 35
  jakob-israel dina 1 34 5
  jakob-israel josef-gt 1 46 29
  jakob-israel juda 1 43 8
  jakob-israel ruben 1 42 37
  jakob-israel levi-leas-sonn 1 34 30
  jakob-israel simeon-leas-sonn 1 34 30
  simeon-leas-sonn dina 1 34 25-26
  levi-leas-sonn dina 1 34 25-26
  jakob-israel benjamin 1 35 18
  rakel benjamin 1 35 18
  rakel josef-gt 1 30 24
  esau josef-gt 1 33 7
  josef-gt juda 1 44 18
  josef-gt ruben 1 37 21-22
  josef-gt simeon-leas-sonn 1 42 24
  josef-gt benjamin 1 45 14
  juda tamar-juda 1 38 25-26
  moses aron 2 4 27
  moses miriam 4 12 1
  aron miriam 4 12 1
  moses reuel 2 18 7
  aron reuel 2 18 12
  moses sippora 2 2 21
  sippora reuel 2 18 5
  moses farao-exodus 2 5 1
  aron farao-exodus 2 5 1
  moses josva 2 17 9
  moses hur 2 17 12
  aron hur 2 17 12
  moses besalel 2 36 2
  moses kaleb 4 13 30
  josva kaleb 4 14 6
  moses nadab-arons-sonn 2 24 9
  moses abihu 2 24 9
  aron nadab-arons-sonn 3 10 1-3
  aron abihu 3 10 1-3
  moses elasar 4 20 28
  aron elasar 4 20 28
  moses korah-levitt 4 16 5
  aron korah-levitt 4 16 3
  josva elasar 4 27 22
  moses pinhas 4 31 6
  bileam balak 4 22 36
  josva akan 6 7 19
  josva rahab 6 6 25
  kaleb otniel 7 1 13
  debora barak 7 4 6
  barak jael 7 4 22
  jael sisera 7 4 18
  gideon abimelek 7 8 31
  noomi rut 8 1 16
  rut boas 8 2 8
  hanna elkana 9 1 8
  hanna eli 9 1 17
  elkana eli 9 2 20
  hanna samuel 9 1 24
  eli samuel 9 3 1
  samson dalila 7 16 4
  samuel saul 9 10 1
  samuel isai 9 16 5
  samuel david 9 16 13
  saul jonatan 9 14 43
  saul david 9 16 21
  saul abner 9 14 50
  saul akimelek 9 22 11
  saul mikal 9 18 27
  isai david 9 17 17
  jonatan david 9 18 3
  david goliat 9 17 49
  david mikal 9 19 12
  david abigajil 9 25 23
  david akimelek 9 21 2
  david ebjatar 9 22 20-21
  david abner 10 3 20
  abner isjbosjet 10 2 8
  abner joab 10 3 27
  david joab 10 14 22
  jonatan mefibosjet 10 4 4
  david mefibosjet 10 9 6
  david natan 10 12 7
  david sadok 10 15 25
  sadok ebjatar 10 15 29
  david batseba 10 11 4
  david uria 10 11 7
  batseba uria 10 11 26
  david amnon 10 13 21
  amnon tamar-absaloms-soster-davids-datter 10 13 10
  absalom tamar-absaloms-soster-davids-datter 10 13 20
  david absalom 10 14 33
  absalom joab 10 18 14
  absalom akitofel 10 16 20
  absalom husjai 10 16 16
  david husjai 10 15 32
  david barsillai 10 19 32
  david adonja 11 1 6
  joab adonja 11 1 7
  ebjatar adonja 11 1 7
  david salomo 11 2 1
  batseba salomo 11 2 19
  natan batseba 11 1 11
  sadok salomo 11 1 39
  salomo adonja 11 1 53
  salomo ebjatar 11 2 26
  salomo dronningen-av-saba 11 10 1-2
  salomo jeroboam-i 11 11 28
  rehabeam jeroboam-i 11 12 12
  rehabeam sjemaja 14 12 5
  jeroboam-i ahia 11 11 29
  jeroboam-i abia 14 13 3-4
  akab jesabel 11 21 5
  akab elia 11 18 17
  akab nabot 11 21 2
  akab josjafat 11 22 2
  elia elisja 11 19 19
  elisja josjafat 12 3 12
  elisja joram-akabs-sonn 12 3 13
  josjafat joram-akabs-sonn 12 3 7
  elisja gehasi 12 4 12
  gehasi naaman 12 5 21
  elisja hasael 12 8 11-12
  joram-akabs-sonn akasja-jorams-sonn 12 8 29
  joram-akabs-sonn jehu 12 9 22
  akasja-jorams-sonn jehu 12 9 27
  jehu jesabel 12 9 31
  jojada-presten-som-veiledet-kong-joasj-av-juda joasj 12 11 12
  elisja joas-israel 12 13 14
  joas-israel amasja-joas-sonn 12 14 11
  hosea gomer 28 1 3
  jesaja akas 23 7 3
  jesaja hiskia 12 20 1
  josjia hilkia-oversteprest 12 22 12
  hulda hilkia-oversteprest 12 22 14
  jeremia baruk 24 36 4
  jeremia sidkia-josias-sonn 24 37 17
  jeremia ebed-melek 24 38 12
  ebed-melek sidkia-josias-sonn 24 38 7-8
  jeremia gedalja 24 40 6
  nebukadnesar jojakim 14 36 6
  nebukadnesar jojakin 12 24 12
  nebukadnesar sidkia-josias-sonn 12 25 6-7
  daniel nebukadnesar 27 2 27
  daniel hananja-sjadrak 27 1 6
  daniel misjael 27 1 6
  daniel abed-nego-asarja 27 1 6
  hananja-sjadrak misjael 27 1 6
  hananja-sjadrak abed-nego-asarja 27 1 6
  misjael abed-nego-asarja 27 1 6
  nebukadnesar hananja-sjadrak 27 3 13
  nebukadnesar misjael 27 3 13
  nebukadnesar abed-nego-asarja 27 3 13
  daniel belsasar 27 5 13
  daniel dareios-mederen 27 6 21
  serubabel jesjua-josva 15 3 2
  serubabel haggai 37 2 1-2
  jesjua-josva haggai 37 2 1-2
  serubabel sakarja-profet 15 5 1-2
  jesjua-josva sakarja-profet 15 5 1-2
  ester ahasverus 17 2 16-17
  ester mordekai 17 2 7
  ester haman 17 7 6
  haman ahasverus 17 3 8
  haman mordekai 17 3 5
  mordekai ahasverus 17 8 1
  esra artaxerxes 15 7 6
  nehemja artaxerxes 16 2 1
  esra nehemja 16 8 9
  nehemja sanballat 16 2 19
  sakarja-far-til-johannes elisabet 42 1 24
  maria-jesu-mor elisabet 42 1 40
  elisabet johannes-doperen 42 1 57
  sakarja-far-til-johannes johannes-doperen 42 1 63
  maria-jesu-mor josef-marias-mann 42 2 4-5
  jesus maria-jesu-mor 42 2 7
  jesus josef-marias-mann 42 2 16
  jesus simeon-i-tempelet 42 2 27-28
  maria-jesu-mor simeon-i-tempelet 42 2 34
  jesus anna 42 2 38
  jesus johannes-doperen 40 3 13
  johannes-doperen herodes-antipas 41 6 18
  johannes-doperen andreas 43 1 35-40
  jesus peter 43 1 42
  jesus andreas 43 1 40
  peter andreas 43 1 41
  jesus johannes-apostel 41 1 19-20
  jesus jakob-sebedeus 41 1 19-20
  johannes-apostel jakob-sebedeus 41 1 19
  peter jakob-sebedeus 41 9 2
  peter johannes-apostel 44 3 1
  jesus filip 43 1 43
  jesus matteus 40 9 9
  jesus tomas 43 20 27
  jesus judas-iskariot 42 22 48
  jesus nikodemus 43 3 1-2
  jesus maria-magdalena 43 20 16
  peter maria-magdalena 43 20 2
  jesus marta 42 10 41
  jesus maria-betania 42 10 39
  jesus lasarus 43 11 43
  marta maria-betania 42 10 39
  marta lasarus 43 11 21
  jesus sakkeus 42 19 5
  jesus annas 43 18 13
  jesus kaifas 40 26 63
  jesus pontius-pilatus 43 18 33
  jesus herodes-antipas 42 23 8
  jesus jakob-jesu-bror 46 15 7
  maria-jesu-mor johannes-apostel 43 19 26-27
  maria-jesu-mor maria-magdalena 43 19 25
  peter annas 44 4 6-7
  peter kaifas 44 4 6-7
  johannes-apostel kaifas 44 4 6-7
  stefanus paulus 44 7 58
  paulus ananias-damascus 44 9 17
  paulus barnabas 44 9 27
  paulus peter 48 1 18
  paulus jakob-jesu-bror 48 1 19
  paulus johannes-apostel 48 2 9
  peter tabita 44 9 40
  peter kornelius 44 10 25
  peter herodes-agrippa-i 44 12 3
  jakob-sebedeus herodes-agrippa-i 44 12 1-2
  barnabas johannes-markus 44 15 39
  paulus johannes-markus 44 12 25
  peter johannes-markus 60 5 13
  paulus silas 44 15 40
  peter silas 60 5 12
  paulus timoteus 44 16 3
  silas timoteus 44 17 14
  paulus titus 48 2 1
  barnabas titus 48 2 1
  paulus lydia 44 16 14
  paulus priskilla 44 18 2
  paulus akvilas 44 18 2
  priskilla akvilas 44 18 2
  priskilla apollos 44 18 26
  akvilas apollos 44 18 26
  paulus apollos 46 16 12
  paulus lukas 55 4 11
  paulus filip-evangelisten 44 21 8
  paulus gamliel 44 22 3
  paulus feliks 44 24 10
  paulus porcius-festus 44 25 9
  paulus herodes-agrippa-ii 44 26 1
  porcius-festus herodes-agrippa-ii 44 25 13
  paulus onesimus 57 1 10
  onesimus filemon 57 1 16
`.trim().split('\n').map((line) => {
  const [a, b, book, chapter, verses] = line.trim().split(' ');
  const [from, to] = verses!.split('-').map(Number);
  return { a: a!, b: b!, at: [Number(book), Number(chapter), from!, to] };
});
