import { Grade, Verse } from './types';

export const DAY_MS = 24 * 60 * 60 * 1000;

// Converte i 4 pulsanti nella "qualità" 0-5 dell'algoritmo SM-2.
const GRADE_QUALITY: Record<Grade, number> = {
  again: 1, // non ricordato
  hard: 3, // ricordato con fatica
  good: 4, // ricordato bene
  easy: 5, // ricordato facilmente
};

// Crea un nuovo versetto, già "in scadenza" così entra subito nel ripasso.
export function createVerse(reference: string, text: string): Verse {
  const now = Date.now();
  return {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    reference: reference.trim(),
    text: text.trim(),
    createdAt: now,
    repetitions: 0,
    interval: 0,
    easeFactor: 2.5,
    dueAt: now,
    lastReviewedAt: null,
  };
}

// Applica l'algoritmo SM-2 e restituisce il versetto aggiornato dopo un ripasso.
export function applyGrade(verse: Verse, grade: Grade): Verse {
  const quality = GRADE_QUALITY[grade];
  const now = Date.now();

  let { repetitions, interval, easeFactor } = verse;

  if (quality < 3) {
    // Non ricordato: si riparte e si ripropone tra ~10 minuti (stesso giorno).
    repetitions = 0;
    interval = 0;
    return {
      ...verse,
      repetitions,
      interval,
      easeFactor: Math.max(1.3, easeFactor - 0.2),
      dueAt: now + 10 * 60 * 1000,
      lastReviewedAt: now,
    };
  }

  // Ricordato: calcolo del nuovo intervallo.
  if (repetitions === 0) {
    interval = 1;
  } else if (repetitions === 1) {
    interval = 6;
  } else {
    interval = Math.round(interval * easeFactor);
  }
  repetitions += 1;

  // Aggiornamento del fattore di facilità.
  easeFactor =
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;

  // "Difficile" accorcia un po' l'intervallo, "Facile" lo allunga.
  if (grade === 'hard') interval = Math.max(1, Math.round(interval * 0.8));
  if (grade === 'easy') interval = Math.round(interval * 1.3);

  return {
    ...verse,
    repetitions,
    interval,
    easeFactor,
    dueAt: now + interval * DAY_MS,
    lastReviewedAt: now,
  };
}

// Versetti da ripassare adesso (in scadenza).
export function getDueVerses(verses: Verse[]): Verse[] {
  const now = Date.now();
  return verses
    .filter((v) => v.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt);
}

// Etichetta leggibile dell'anteprima del prossimo intervallo per ogni pulsante.
export function previewInterval(verse: Verse, grade: Grade): string {
  if (grade === 'again') return '10 min';
  const updated = applyGrade(verse, grade);
  const days = updated.interval;
  if (days <= 0) return 'oggi';
  if (days === 1) return '1 giorno';
  if (days < 30) return `${days} giorni`;
  const months = Math.round(days / 30);
  return months === 1 ? '1 mese' : `${months} mesi`;
}
