// Finestre di avviso e conferma. Sul telefono si usa quella di sistema; nel
// browser Alert.alert non fa nulla, quindi la finestra la disegna DialogHost.
import { useEffect, useState } from 'react';
import { Alert, AlertButton, Modal, Platform, Pressable, Text, View } from 'react-native';

import { useTheme } from './ThemeContext';

type Dialog = { title: string; message?: string; buttons: AlertButton[] };

// Finestre in attesa: si mostra sempre la prima.
let queue: Dialog[] = [];
let notify: (() => void) | null = null;

export function showDialog(title: string, message?: string, buttons?: AlertButton[]): void {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }
  queue = [...queue, { title, message, buttons: buttons?.length ? buttons : [{ text: 'OK' }] }];
  notify?.();
}

// Da montare una sola volta, dentro il ThemeProvider.
export function DialogHost() {
  const { styles, colors } = useTheme();
  const [current, setCurrent] = useState<Dialog | null>(null);

  useEffect(() => {
    notify = () => setCurrent(queue[0] ?? null);
    notify();
    return () => {
      notify = null;
    };
  }, []);

  if (!current) return null;

  const close = (button?: AlertButton) => {
    queue = queue.filter((d) => d !== current);
    notify?.();
    button?.onPress?.();
  };

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={() => close(current.buttons.find((b) => b.style === 'cancel'))}
    >
      <View style={styles.dialogWrap}>
        <View style={styles.dialogCard}>
          <Text style={styles.dialogTitle}>{current.title}</Text>
          {current.message ? <Text style={styles.dialogText}>{current.message}</Text> : null}
          <View style={styles.dialogBtns}>
            {current.buttons.map((b, i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                style={styles.settingsBtn}
                onPress={() => close(b)}
              >
                <Text
                  style={[
                    styles.settingsBtnText,
                    b.style === 'destructive' && { color: colors.again },
                  ]}
                >
                  {b.text}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}
