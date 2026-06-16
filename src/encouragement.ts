// Frasi di incoraggiamento mostrate quando si fanno progressi nel ripasso.
import { Verse } from './types';

// Un versetto è "memorizzato" dopo 3 ripassi riusciti di fila.
export const MEMORIZED_REPS = 3;

export function isMemorized(v: Verse): boolean {
  return v.repetitions >= MEMORIZED_REPS;
}

// Quanti versetti risultano memorizzati nell'elenco.
export function countMemorized(verses: Verse[]): number {
  return verses.filter(isMemorized).length;
}

// Frasi brevi di lode, scelte a caso.
const PRAISES = [
  'Continua così!',
  'Stai andando alla grande!',
  'Ottimo lavoro!',
  'La costanza fa la differenza.',
  'Un passo alla volta, ce la stai facendo!',
  'La tua memoria sta crescendo!',
  'Bravissimo, avanti così!',
];

export function randomPraise(): string {
  return PRAISES[Math.floor(Math.random() * PRAISES.length)];
}

// Traguardi sul numero totale di versetti memorizzati.
const MILESTONES: Record<number, string> = {
  1: '🎉 Hai memorizzato il tuo primo versetto! Un grande inizio.',
  5: '🌟 5 versetti memorizzati! Stai costruendo una bella abitudine.',
  10: '🏅 10 versetti memorizzati! Davvero notevole.',
  25: '🥈 25 versetti nel cuore! Che traguardo.',
  50: '🥇 50 versetti memorizzati! Sei instancabile.',
  75: '🚀 75 versetti! La tua dedizione è straordinaria.',
  100: '👑 100 versetti memorizzati! Un risultato eccezionale.',
  150: '💎 150 versetti! La Parola è di casa nella tua memoria.',
  200: '🏆 200 versetti memorizzati! Semplicemente incredibile.',
};

// Messaggio speciale se il numero raggiunto è un traguardo, altrimenti null.
export function milestoneMessage(count: number): string | null {
  return MILESTONES[count] ?? null;
}
