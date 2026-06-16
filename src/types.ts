// Modello dati di un versetto da memorizzare.
export type Verse = {
  id: string;
  reference: string; // es. "Giovanni 3:16"
  text: string; // il testo del versetto
  createdAt: number; // timestamp di creazione (ms)

  // Dati per la ripetizione spaziata (algoritmo SM-2)
  repetitions: number; // quante volte di fila l'hai ricordato bene
  interval: number; // intervallo corrente in giorni
  easeFactor: number; // "facilità" del versetto (parte da 2.5)
  dueAt: number; // quando va ripassato (timestamp ms)
  lastReviewedAt: number | null; // ultimo ripasso (timestamp ms)
};

// Qualità del ricordo durante un ripasso (mappata sui pulsanti).
export type Grade = 'again' | 'hard' | 'good' | 'easy';

// Modalità di aiuto durante il ripasso.
export type HelpMode = 'hidden' | 'firstLetters' | 'fillGaps';
