// Esporta e importa i versetti come file JSON (per backup o cambio telefono).
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';

import { Verse } from './types';

const BACKUP_VERSION = 1;

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

// Crea un file JSON con tutti i versetti e apre il foglio di condivisione.
export async function exportVerses(verses: Verse[]): Promise<void> {
  const payload = JSON.stringify(
    { app: 'memorizza-scritture', version: BACKUP_VERSION, exportedAt: Date.now(), verses },
    null,
    2
  );

  const d = new Date();
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const file = new File(Paths.cache, `versetti-backup-${stamp}.json`);

  // Sovrascrive un eventuale backup dello stesso giorno.
  try {
    if (file.exists) file.delete();
  } catch {
    // ignora: se non esiste va bene comunque
  }
  file.create();
  file.write(payload);

  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('La condivisione non è disponibile su questo dispositivo.');
  }

  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Esporta i tuoi versetti',
    UTI: 'public.json',
  });
}

// Controlla che un oggetto abbia la forma minima di un versetto.
function looksLikeVerse(v: any): boolean {
  return (
    v &&
    typeof v === 'object' &&
    typeof v.reference === 'string' &&
    typeof v.text === 'string'
  );
}

// Riempie i campi mancanti con valori sicuri (in caso di backup vecchi/parziali).
function normalizeVerse(v: any): Verse {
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

// Fa scegliere un file all'utente e ne estrae i versetti validi.
// Ritorna null se l'utente annulla. Lancia un errore se il file non è valido.
export async function importVerses(): Promise<Verse[] | null> {
  const res = await DocumentPicker.getDocumentAsync({
    type: '*/*',
    copyToCacheDirectory: true,
  });

  if (res.canceled || !res.assets || res.assets.length === 0) return null;

  const asset = res.assets[0];
  const file = new File(asset.uri);
  const content = await file.text();

  let data: any;
  try {
    data = JSON.parse(content);
  } catch {
    throw new Error('Il file selezionato non è un backup valido.');
  }

  const arr = Array.isArray(data) ? data : data?.verses;
  if (!Array.isArray(arr)) {
    throw new Error('Il file non contiene versetti.');
  }

  const valid = arr.filter(looksLikeVerse).map(normalizeVerse);
  if (valid.length === 0) {
    throw new Error('Nessun versetto valido trovato nel file.');
  }

  return valid;
}
