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

// Confronta due versetti per libro (A→Z), poi capitolo, poi versetto.
export function compareByReference(a: Verse, b: Verse): number {
  const pa = parseReference(a.reference);
  const pb = parseReference(b.reference);
  const byBook = pa.book.localeCompare(pb.book, 'it', { sensitivity: 'base' });
  if (byBook !== 0) return byBook;
  if (pa.chapter !== pb.chapter) return pa.chapter - pb.chapter;
  return pa.verse - pb.verse;
}
