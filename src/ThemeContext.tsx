// Contesto del tema: fornisce colori, stili e dimensione del testo a tutta l'app,
// e salva le preferenze dell'utente sul telefono.
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { loadSettings, saveSettings } from './storage';
import {
  AppStyles,
  Colors,
  makeStyles,
  TextScaleName,
  textScales,
  ThemeName,
  themes,
} from './theme';

type ThemeContextValue = {
  colors: Colors;
  styles: AppStyles;
  themeName: ThemeName;
  textScale: TextScaleName;
  setThemeName: (name: ThemeName) => void;
  setTextScale: (scale: TextScaleName) => void;
  ready: boolean; // true quando le preferenze sono state caricate
};

const DEFAULT_THEME: ThemeName = 'scuro';
const DEFAULT_SCALE: TextScaleName = 'normale';

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeName, setThemeNameState] = useState<ThemeName>(DEFAULT_THEME);
  const [textScale, setTextScaleState] = useState<TextScaleName>(DEFAULT_SCALE);
  const [ready, setReady] = useState(false);

  // Carica le preferenze salvate all'avvio.
  useEffect(() => {
    loadSettings().then((s) => {
      if (s.themeName && themes[s.themeName]) setThemeNameState(s.themeName);
      if (s.textScale && textScales[s.textScale] != null) setTextScaleState(s.textScale);
      setReady(true);
    });
  }, []);

  // Salva ogni volta che cambia una preferenza (dopo il caricamento iniziale).
  useEffect(() => {
    if (ready) saveSettings({ themeName, textScale });
  }, [themeName, textScale, ready]);

  const colors = themes[themeName] ?? themes[DEFAULT_THEME];
  const scale = textScales[textScale] ?? 1;
  const styles = useMemo(() => makeStyles(colors, scale), [colors, scale]);

  const value: ThemeContextValue = {
    colors,
    styles,
    themeName,
    textScale,
    setThemeName: setThemeNameState,
    setTextScale: setTextScaleState,
    ready,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme deve essere usato dentro <ThemeProvider>');
  return ctx;
}
