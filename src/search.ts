// Testo semplificato per la ricerca: minuscolo, senza accenti, con apostrofi e
// virgolette uniformati e con "3,16" o "3.16" equivalenti a "3:16".
export function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019\u201b\u02bc\u2032`\u00b4]/g, "'")
    .replace(/[\u201c\u201d\u201e\u00ab\u00bb]/g, '"')
    .replace(/(\d)[.,](?=\d)/g, '$1:')
    .trim();
}
