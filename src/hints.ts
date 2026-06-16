// Funzioni che trasformano il testo del versetto negli aiuti per la memoria.

// Divide il testo in "token" (parole + eventuale punteggiatura attaccata).
function splitWords(text: string): string[] {
  return text.split(/\s+/).filter((w) => w.length > 0);
}

// Modalità "prime lettere": di ogni parola resta solo la prima lettera,
// le altre diventano puntini. La punteggiatura resta visibile.
export function toFirstLetters(text: string): string {
  return splitWords(text)
    .map((word) => {
      // separa eventuale punteggiatura iniziale/finale
      const match = word.match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}].*?)([^\p{L}\p{N}]*)$/u);
      if (!match) return word;
      const [, pre, core, post] = match;
      const first = core.slice(0, 1);
      const rest = core.length > 1 ? '·'.repeat(Math.min(core.length - 1, 6)) : '';
      return `${pre}${first}${rest}${post}`;
    })
    .join(' ');
}

// Modalità "riempi gli spazi": nasconde circa una parola su tre, in modo
// deterministico (sempre le stesse per lo stesso versetto), sostituendola
// con un trattino lungo proporzionale alla lunghezza.
export function toFillGaps(text: string, seed = 0): string {
  const words = splitWords(text);
  return words
    .map((word, i) => {
      const hide = (i + seed) % 3 === 1 && /\p{L}/u.test(word);
      if (!hide) return word;
      const len = word.replace(/[^\p{L}\p{N}]/gu, '').length;
      return '—'.repeat(Math.max(2, Math.min(len, 8)));
    })
    .join(' ');
}
