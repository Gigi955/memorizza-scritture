// Promemoria giornaliero del ripasso tramite notifiche locali (nessun push).
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'ripasso';

// Le notifiche locali esistono solo nell'app vera (Android/iOS), non nel browser.
export const reminderSupported = Platform.OS === 'android' || Platform.OS === 'ios';

// Mostra la notifica anche quando l'app è aperta.
if (reminderSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// Crea il canale di notifica richiesto da Android 8+.
export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Promemoria ripasso',
    importance: Notifications.AndroidImportance.MAX,
  });
}

// Chiede il permesso di inviare notifiche; ritorna true se concesso.
export async function requestPermission(): Promise<boolean> {
  if (!reminderSupported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

// Programma (o riprogramma) la sveglia giornaliera all'orario indicato.
export async function scheduleDailyReminder(hour: number, minute: number): Promise<void> {
  if (!reminderSupported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '📖 È ora del ripasso',
      body: 'Apri l’app per ripassare le tue scritture.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });
}

// Annulla tutti i promemoria programmati.
export async function cancelReminder(): Promise<void> {
  if (!reminderSupported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// Registra la funzione chiamata quando l'utente tocca la notifica.
// Ritorna una funzione per annullare l'ascolto.
export function onReminderTapped(callback: () => void): () => void {
  if (!reminderSupported) return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener(() => callback());
  return () => sub.remove();
}
