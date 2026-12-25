// Esporta e importa i versetti come file JSON (per backup o cambio telefono).
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { Platform } from 'react-native';

import { Verse } from './types';
import { looksLikeVerse, normalizeVerse } from './verse';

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
  await shareJsonFile(`versetti-backup-${stamp}.json`, payload);
}

// Nel browser non c'è il foglio di condivisione: il file viene scaricato.
function downloadInBrowser(name: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Lascia al browser il tempo di avviare il download.
  setTimeout(() => URL.revokeObjectURL(url), 60 * 1000);
}

// Consegna un file JSON all'utente: download nel browser, condivisione sul telefono.
export async function shareJsonFile(name: string, payload: string): Promise<void> {
  if (Platform.OS === 'web') {
    downloadInBrowser(name, payload);
    return;
  }

  const file = new File(Paths.cache, name);

  // Sovrascrive un eventuale file con lo stesso nome.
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

// Fa scegliere un file all'utente e ne estrae i versetti validi.
// Ritorna null se l'utente annulla. Lancia un errore se il file non è valido.
export async function importVerses(): Promise<Verse[] | null> {
  const res = await DocumentPicker.getDocumentAsync({
    type: '*/*',
    copyToCacheDirectory: true,
    base64: false,
  });

  if (res.canceled || !res.assets || res.assets.length === 0) return null;

  const asset = res.assets[0];
  // Nel browser il file scelto è già disponibile in asset.file.
  const content =
    Platform.OS === 'web' && asset.file
      ? await asset.file.text()
      : await new File(asset.uri).text();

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
