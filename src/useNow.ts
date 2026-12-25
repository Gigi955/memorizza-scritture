import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

// Ora corrente, aggiornata ogni 30 secondi e quando l'app torna in primo piano,
// così i versetti che scadono nel frattempo compaiono subito.
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, 30 * 1000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') update();
    });
    return () => {
      clearInterval(timer);
      sub?.remove();
    };
  }, []);

  return now;
}
