import AsyncStorage from '@react-native-async-storage/async-storage';
import { Verse } from './types';
import { TextScaleName, ThemeName } from './theme';

const STORAGE_KEY = 'memorizza-scritture:verses:v1';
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

// Carica tutti i versetti salvati sul telefono.
export async function loadVerses(): Promise<Verse[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Verse[]) : [];
  } catch (e) {
    console.error('Errore nel caricamento dei versetti:', e);
    return [];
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
