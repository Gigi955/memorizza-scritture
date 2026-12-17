// Utilità per leggere un riferimento biblico (es. "Giovanni 3:16") e ordinare i versetti.
import { Verse } from './types';

export type ParsedReference = {
  book: string; // es. "Giovanni" oppure "1 Corinzi"
  chapter: number; // es. 3
  verse: number; // es. 16
};

// Estrae libro, capitolo e versetto da un riferimento.
// Cerca l'ultima coppia "numero:numero" nel testo, così "1 Corinzi 13:4"
// diventa book="1 Corinzi", chapter=13, verse=4.
export function parseReference(reference: string): ParsedReference {
  const ref = reference.trim();
  // Trova tutte le coppie tipo "13:4" / "13.4" / "13,4" e usa l'ultima.
  const matches = [...ref.matchAll(/(\d+)\s*[:.,]\s*(\d+)/g)];
  if (matches.length === 0) {
    return { book: ref, chapter: 0, verse: 0 };
  }
  const last = matches[matches.length - 1];
  const chapter = parseInt(last[1], 10) || 0;
  const verse = parseInt(last[2], 10) || 0;
  // Il libro è tutto ciò che precede la coppia trovata.
  const book = ref.slice(0, last.index).trim();
  return { book: book || ref, chapter, verse };
}

// Ordine dei 66 libri della Bibbia (da Genesi a Rivelazione).
// Per ogni libro: nome principale seguito da varianti e abbreviazioni comuni.
const BIBLE_BOOKS: string[][] = [
  // Scritture Ebraico-Aramaiche
  ['Genesi', 'gen', 'ge'],
  ['Esodo', 'es', 'eso'],
  ['Levitico', 'lev', 'lv', 'le'],
  ['Numeri', 'nu', 'num', 'nm'],
  ['Deuteronomio', 'deut', 'deu', 'dt', 'de'],
  ['Giosuè', 'gs', 'gios'],
  ['Giudici', 'gdc', 'gdi', 'giud'],
  ['Rut', 'ruth', 'ru', 'rt'],
  ['1 Samuele', '1sa', '1sam', '1sm'],
  ['2 Samuele', '2sa', '2sam', '2sm'],
  ['1 Re', '1re', '1ra', '1r'],
  ['2 Re', '2re', '2ra', '2r'],
  ['1 Cronache', '1cr', '1cro', '1cron'],
  ['2 Cronache', '2cr', '2cro', '2cron'],
  ['Esdra', 'esd'],
  ['Neemia', 'ne', 'nee', 'neh'],
  ['Ester', 'est', 'esr'],
  ['Giobbe', 'gb', 'gio', 'giob'],
  ['Salmi', 'salmo', 'sal', 'sl'],
  ['Proverbi', 'pr', 'pro', 'prov'],
  ['Ecclesiaste', 'ec', 'ecc', 'eccl', 'qo', 'qoelet', 'qohelet'],
  ['Cantico dei Cantici', 'cantico', 'ca', 'ct', 'cant', 'cantico di salomone'],
  ['Isaia', 'is', 'isa'],
  ['Geremia', 'ger'],
  ['Lamentazioni', 'la', 'lam'],
  ['Ezechiele', 'ez', 'eze'],
  ['Daniele', 'da', 'dan', 'dn'],
  ['Osea', 'os'],
  ['Gioele', 'gle', 'gl'],
  ['Amos', 'am'],
  ['Abdia', 'abd', 'ad'],
  ['Giona', 'gna', 'gn'],
  ['Michea', 'mic', 'mi'],
  ['Naum', 'nahum', 'na'],
  ['Abacuc', 'habacuc', 'aba', 'ab'],
  ['Sofonia', 'sof', 'so'],
  ['Aggeo', 'ag', 'agg'],
  ['Zaccaria', 'zac', 'zc'],
  ['Malachia', 'mal', 'ml'],
  // Scritture Greche Cristiane
  ['Matteo', 'mt', 'mat'],
  ['Marco', 'mr', 'mc', 'mar'],
  ['Luca', 'lu', 'lc'],
  ['Giovanni', 'gv', 'giov'],
  ['Atti', 'at', 'atti degli apostoli'],
  ['Romani', 'ro', 'rm', 'rom'],
  ['1 Corinti', '1corinzi', '1co', '1cor'],
  ['2 Corinti', '2corinzi', '2co', '2cor'],
  ['Galati', 'gal', 'ga'],
  ['Efesini', 'ef', 'efe'],
  ['Filippesi', 'fil', 'flp', 'fili'],
  ['Colossesi', 'col'],
  ['1 Tessalonicesi', '1ts', '1tes', '1tess'],
  ['2 Tessalonicesi', '2ts', '2tes', '2tess'],
  ['1 Timoteo', '1tm', '1ti', '1tim'],
  ['2 Timoteo', '2tm', '2ti', '2tim'],
  ['Tito', 'tit', 'tt'],
  ['Filemone', 'flm', 'fm', 'filem'],
  ['Ebrei', 'eb', 'ebr'],
  ['Giacomo', 'gc', 'gia', 'giac'],
  ['1 Pietro', '1pt', '1pi', '1pie'],
  ['2 Pietro', '2pt', '2pi', '2pie'],
  ['1 Giovanni', '1gv', '1gio', '1giov'],
  ['2 Giovanni', '2gv', '2gio', '2giov'],
  ['3 Giovanni', '3gv', '3gio', '3giov'],
  ['Giuda', 'gd', 'giu'],
  ['Rivelazione', 'apocalisse', 'ri', 'riv', 'ap', 'apoc'],
];

// Normalizza il nome di un libro: minuscolo, senza accenti, spazi o punti;
// "I/II/III" iniziali diventano "1/2/3" (es. "II Re" → "2re").
function normalizeBook(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/^\s*(iii|ii|i)(?=[\s.])/, (m) => String(m.trim().length))
    .replace(/[^a-z0-9]/g, '');
}

// Mappa "nome normalizzato o abbreviazione" → posizione del libro.
const BOOK_INDEX = new Map<string, number>();
BIBLE_BOOKS.forEach((names, i) => {
  for (const n of names) {
    const key = normalizeBook(n);
    if (!BOOK_INDEX.has(key)) BOOK_INDEX.set(key, i);
  }
});
const FULL_NAMES = BIBLE_BOOKS.map((names) => normalizeBook(names[0]));

// Posizione del libro nella Bibbia (0 = Genesi … 65 = Rivelazione);
// i libri non riconosciuti vanno in fondo.
export function bookOrder(book: string): number {
  const key = normalizeBook(book);
  if (!key) return BIBLE_BOOKS.length;
  const exact = BOOK_INDEX.get(key);
  if (exact !== undefined) return exact;
  // Nome abbreviato non in elenco (es. "Deuteron"): primo libro che inizia così.
  if (key.length >= 3) {
    const i = FULL_NAMES.findIndex((full) => full.startsWith(key));
    if (i >= 0) return i;
  }
  return BIBLE_BOOKS.length;
}

// Ordine biblico: libro (da Genesi a Rivelazione), poi capitolo, poi versetto.
export function compareByBibleOrder(a: Verse, b: Verse): number {
  const pa = parseReference(a.reference);
  const pb = parseReference(b.reference);
  const oa = bookOrder(pa.book);
  const ob = bookOrder(pb.book);
  if (oa !== ob) return oa - ob;
  // Libri non riconosciuti: tra loro in ordine alfabetico.
  const byBook = pa.book.localeCompare(pb.book, 'it', { sensitivity: 'base' });
  if (byBook !== 0) return byBook;
  if (pa.chapter !== pb.chapter) return pa.chapter - pb.chapter;
  return pa.verse - pb.verse;
}

// Confronta due versetti per libro (A→Z), poi capitolo, poi versetto.
export function compareByReference(a: Verse, b: Verse): number {
  const pa = parseReference(a.reference);
  const pb = parseReference(b.reference);
  const byBook = pa.book.localeCompare(pb.book, 'it', { sensitivity: 'base' });
  if (byBook !== 0) return byBook;
  if (pa.chapter !== pb.chapter) return pa.chapter - pb.chapter;
  return pa.verse - pb.verse;
}
