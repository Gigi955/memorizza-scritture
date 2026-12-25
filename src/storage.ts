import AsyncStorage from '@react-native-async-storage/async-storage';
import { Verse } from './types';
import { TextScaleName, ThemeName } from './theme';
import { looksLikeVerse, normalizeVerse } from './verse';

const STORAGE_KEY = 'memorizza-scritture:verses:v1';
// Copia dei dati rovinati, uno per ogni episodio (la chiave finisce con la data).
const DAMAGED_KEY_PREFIX = 'memorizza-scritture:verses-damaged:';
const SETTINGS_KEY = 'memorizza-scritture:settings:v1';
const REMINDER_KEY = 'memorizza-scritture:reminder:v1';

// Preferenze dell'utente (tema e dimensione del testo).
export type AppSettings = {
  themeName: ThemeName;
  textScale: TextScaleName;
};

// Impostazioni del promemoria giornaliero del ripasso.
export type ReminderSettings = {
  enabled: boolean;
  hour: number; // 0-23
  minute: number; // 0-59
};

export const DEFAULT_REMINDER: ReminderSettings = {
  enabled: false,
  hour: 8,
  minute: 0,
};

// Esito del caricamento dei versetti.
// - ok: letti correttamente (o nessun versetto salvato)
// - damaged: dati rovinati; "verses" contiene quelli recuperati e "raw" il
//   contenuto originale, di cui è già stata messa da parte una copia
// - error: lettura non riuscita; i dati salvati NON vanno sovrascritti
export type LoadResult =
  | { status: 'ok'; verses: Verse[] }
  | { status: 'damaged'; verses: Verse[]; raw: string }
  | { status: 'error' };

// Carica tutti i versetti salvati sul telefono.
export async function loadVerses(): Promise<LoadResult> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { status: 'ok', verses: [] };

    let parsed: unknown = null;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      console.error('Versetti salvati non leggibili:', e);
    }

    const items = Array.isArray(parsed) ? parsed : [];
    const verses = items.filter(looksLikeVerse).map(normalizeVerse);
    if (Array.isArray(parsed) && verses.length === items.length) {
      return { status: 'ok', verses };
    }

    // Se la copia non riesce si finisce nel catch, senza toccare l'originale.
    await AsyncStorage.setItem(`${DAMAGED_KEY_PREFIX}${Date.now()}`, raw);
    return { status: 'damaged', verses, raw };
  } catch (e) {
    console.error('Errore nel caricamento dei versetti:', e);
    return { status: 'error' };
  }
}

// Salva tutti i versetti sul telefono.
export async function saveVerses(verses: Verse[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(verses));
  } catch (e) {
    console.error('Errore nel salvataggio dei versetti:', e);
  }
}

// Carica le preferenze (tema e dimensione testo); ritorna {} se non salvate.
export async function loadSettings(): Promise<Partial<AppSettings>> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Partial<AppSettings>) : {};
  } catch (e) {
    console.error('Errore nel caricamento delle impostazioni:', e);
    return {};
  }
}

// Salva le preferenze sul telefono.
export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Errore nel salvataggio delle impostazioni:', e);
  }
}

// Carica le impostazioni del promemoria; ritorna i valori predefiniti se assenti.
export async function loadReminder(): Promise<ReminderSettings> {
  try {
    const raw = await AsyncStorage.getItem(REMINDER_KEY);
    if (!raw) return DEFAULT_REMINDER;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return { ...DEFAULT_REMINDER, ...(parsed as Partial<ReminderSettings>) };
    }
    return DEFAULT_REMINDER;
  } catch (e) {
    console.error('Errore nel caricamento del promemoria:', e);
    return DEFAULT_REMINDER;
  }
}

// Salva le impostazioni del promemoria sul telefono.
export async function saveReminder(reminder: ReminderSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(REMINDER_KEY, JSON.stringify(reminder));
  } catch (e) {
    console.error('Errore nel salvataggio del promemoria:', e);
  }
}
