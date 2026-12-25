// Controllo e completamento dei versetti letti da un file o dalla memoria.
import { Verse } from './types';

// Controlla che un oggetto abbia la forma minima di un versetto.
export function looksLikeVerse(v: any): boolean {
  return (
    v &&
    typeof v === 'object' &&
    typeof v.reference === 'string' &&
    typeof v.text === 'string'
  );
}

// Riempie i campi mancanti con valori sicuri (in caso di backup vecchi/parziali).
export function normalizeVerse(v: any): Verse {
  const now = Date.now();
  return {
    id: typeof v.id === 'string' && v.id ? v.id : `${now}-${Math.random().toString(36).slice(2, 8)}`,
    reference: String(v.reference).trim(),
    text: String(v.text).trim(),
    createdAt: typeof v.createdAt === 'number' ? v.createdAt : now,
    repetitions: typeof v.repetitions === 'number' ? v.repetitions : 0,
    interval: typeof v.interval === 'number' ? v.interval : 0,
    easeFactor: typeof v.easeFactor === 'number' ? v.easeFactor : 2.5,
    dueAt: typeof v.dueAt === 'number' ? v.dueAt : now,
    lastReviewedAt: typeof v.lastReviewedAt === 'number' ? v.lastReviewedAt : null,
  };
}

// Unisce i versetti importati a quelli presenti. Per un versetto che c'è già si
// tiene il testo del telefono e, tra i due, lo stato del ripasso più recente:
// così un backup vecchio non fa perdere né correzioni né progressi.
export function mergeVerses(current: Verse[], imported: Verse[]): Verse[] {
  const map = new Map(current.map((v) => [v.id, v]));
  for (const v of imported) {
    const mine = map.get(v.id);
    if (!mine) {
      map.set(v.id, v);
    } else if ((v.lastReviewedAt ?? 0) > (mine.lastReviewedAt ?? 0)) {
      map.set(v.id, { ...v, reference: mine.reference, text: mine.text, createdAt: mine.createdAt });
    }
  }
  return Array.from(map.values());
}
