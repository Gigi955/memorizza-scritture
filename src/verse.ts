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
