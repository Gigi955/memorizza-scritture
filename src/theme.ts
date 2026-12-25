// Palette, temi, dimensioni del testo e stili condivisi dell'app.
import { StyleSheet } from 'react-native';

export const radius = 14;

// Tutte le chiavi di colore usate nell'app. Ogni tema le definisce tutte.
export type Colors = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  primary: string;
  primaryDark: string;
  text: string;
  textDim: string;
  good: string;
  hard: string;
  again: string;
  easy: string;
  onPrimary: string; // testo leggibile sopra i pulsanti color "primary"
  statusBar: 'light' | 'dark'; // stile della barra di stato del telefono
};

// --- I quattro temi ---
export const themes: Record<string, Colors> = {
  scuro: {
    bg: '#0f1419',
    surface: '#1a212b',
    surfaceAlt: '#222c39',
    border: '#2c3947',
    primary: '#c8a24a',
    primaryDark: '#a3812f',
    text: '#f2efe6',
    textDim: '#9aa7b4',
    good: '#4caf82',
    hard: '#d9a441',
    again: '#d96b6b',
    easy: '#5b8def',
    onPrimary: '#1a1305',
    statusBar: 'light',
  },
  chiaro: {
    bg: '#f7f5ef',
    surface: '#ffffff',
    surfaceAlt: '#ece7da',
    border: '#d8d2c4',
    primary: '#a3812f',
    primaryDark: '#7d6122',
    text: '#23262b',
    textDim: '#6b7280',
    good: '#2e8b63',
    hard: '#b9822a',
    again: '#c0504d',
    easy: '#3f6fd1',
    onPrimary: '#ffffff',
    statusBar: 'dark',
  },
  seppia: {
    bg: '#f3e9d2',
    surface: '#ece0c4',
    surfaceAlt: '#e3d4b2',
    border: '#cdbb95',
    primary: '#8a6d3b',
    primaryDark: '#6f562d',
    text: '#4a3b28',
    textDim: '#8a7b63',
    good: '#5a7d4f',
    hard: '#a07b2e',
    again: '#a85a4a',
    easy: '#5a6db0',
    onPrimary: '#f3e9d2',
    statusBar: 'dark',
  },
  altoContrasto: {
    bg: '#000000',
    surface: '#0b0b0b',
    surfaceAlt: '#181818',
    border: '#4a4a4a',
    primary: '#ffd23f',
    primaryDark: '#d9af1f',
    text: '#ffffff',
    textDim: '#d0d0d0',
    good: '#3ee08f',
    hard: '#ffc043',
    again: '#ff6b6b',
    easy: '#6ba6ff',
    onPrimary: '#000000',
    statusBar: 'light',
  },
};

export type ThemeName = keyof typeof themes;

export const themeLabels: Record<string, string> = {
  scuro: 'Scuro',
  chiaro: 'Chiaro',
  seppia: 'Seppia / Carta',
  altoContrasto: 'Alto contrasto',
};

// Ordine di visualizzazione nelle impostazioni.
export const themeOrder: ThemeName[] = ['scuro', 'chiaro', 'seppia', 'altoContrasto'];

// --- Dimensioni del testo ---
export const textScales: Record<string, number> = {
  normale: 1,
  grande: 1.15,
  moltoGrande: 1.3,
};

export type TextScaleName = keyof typeof textScales;

export const textScaleLabels: Record<string, string> = {
  normale: 'Normale',
  grande: 'Grande',
  moltoGrande: 'Molto grande',
};

export const textScaleOrder: TextScaleName[] = ['normale', 'grande', 'moltoGrande'];

// Testo scuro fisso sopra i pulsanti di valutazione (sfondi sempre vivaci).
const ON_GRADE = '#11161c';

// Crea gli stili in base al tema (c) e al fattore di ingrandimento del testo (fs).
export function makeStyles(c: Colors, fs: number) {
  const f = (n: number) => Math.round(n * fs);
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.bg },
    header: {
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    headerTitle: { color: c.primary, fontSize: f(20), fontWeight: '700', letterSpacing: 0.3 },
    body: { flex: 1 },

    // Tab bar
    tabBar: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: c.border,
      backgroundColor: c.surface,
      paddingTop: 8,
    },
    tabBtn: { flex: 1, alignItems: 'center', gap: 2 },
    tabIcon: { fontSize: f(20), opacity: 0.5 },
    tabIconActive: { opacity: 1 },
    tabLabel: { color: c.textDim, fontSize: f(11) },
    tabLabelActive: { color: c.primary, fontWeight: '700' },

    // Empty / centered
    centerContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
    emptyBox: { alignItems: 'center', gap: 12 },
    bigEmoji: { fontSize: f(56) },
    emptyTitle: { color: c.text, fontSize: f(22), fontWeight: '700', textAlign: 'center' },
    emptyText: { color: c.textDim, fontSize: f(15), textAlign: 'center', lineHeight: f(22), paddingHorizontal: 10 },

    primaryBtn: {
      backgroundColor: c.primary,
      paddingHorizontal: 28,
      paddingVertical: 14,
      borderRadius: radius,
      marginTop: 10,
    },
    primaryBtnText: { color: c.onPrimary, fontSize: f(16), fontWeight: '800' },

    // Review
    reviewScroll: { padding: 18, paddingBottom: 40 },
    praiseBanner: {
      backgroundColor: c.good,
      borderRadius: radius,
      paddingVertical: 12,
      paddingHorizontal: 16,
      marginBottom: 12,
    },
    praiseBannerText: { color: ON_GRADE, fontSize: f(15), fontWeight: '800', textAlign: 'center' },
    queueInfo: { color: c.textDim, fontSize: f(13), textAlign: 'right', marginBottom: 8 },
    card: {
      backgroundColor: c.surface,
      borderRadius: radius,
      padding: 20,
      borderWidth: 1,
      borderColor: c.border,
    },
    reference: { color: c.primary, fontSize: f(18), fontWeight: '800', marginBottom: 14 },
    verseTextBox: { minHeight: 120, justifyContent: 'center' },
    verseText: { color: c.text, fontSize: f(20), lineHeight: f(30) },
    verseHidden: { color: c.textDim, fontSize: f(15), fontStyle: 'italic', textAlign: 'center' },

    helpRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.surfaceAlt,
    },
    chipActive: { backgroundColor: c.primary, borderColor: c.primary },
    chipText: { color: c.textDim, fontSize: f(13), fontWeight: '600' },
    chipTextActive: { color: c.onPrimary },

    actionRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
    secondaryBtn: {
      flex: 1,
      backgroundColor: c.surfaceAlt,
      paddingVertical: 12,
      borderRadius: radius,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: c.border,
    },
    secondaryBtnText: { color: c.text, fontSize: f(15), fontWeight: '600' },

    gradeBox: { marginTop: 18 },
    gradeTitle: { color: c.text, fontSize: f(15), fontWeight: '700', marginBottom: 10, textAlign: 'center' },
    gradeRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
    gradeBtn: { flex: 1, paddingVertical: 14, borderRadius: radius, alignItems: 'center' },
    gradeBtnLabel: { color: ON_GRADE, fontSize: f(15), fontWeight: '800' },
    gradeBtnSub: { color: ON_GRADE, fontSize: f(12), opacity: 0.8, marginTop: 2 },

    quitBtn: { marginTop: 20, alignItems: 'center', padding: 10 },
    quitBtnText: { color: c.textDim, fontSize: f(14) },

    // Verses list
    sortBar: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 4,
    },
    sortBarLabel: { color: c.textDim, fontSize: f(14), fontWeight: '700', marginRight: 2 },
    listScroll: { padding: 16 },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginHorizontal: 16,
      marginTop: 10,
      paddingHorizontal: 12,
      backgroundColor: c.bg,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: c.border,
    },
    searchIcon: { fontSize: f(15) },
    searchInput: { flex: 1, color: c.text, fontSize: f(16), paddingVertical: 10 },
    searchCount: { color: c.textDim, fontSize: f(14), marginBottom: 10 },
    verseRow: {
      flexDirection: 'row',
      backgroundColor: c.surface,
      borderRadius: radius,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: 'center',
      gap: 12,
    },
    verseRowRef: { color: c.primary, fontSize: f(16), fontWeight: '700' },
    verseRowText: { color: c.text, fontSize: f(14), marginTop: 4, lineHeight: f(20) },
    verseRowMeta: { color: c.textDim, fontSize: f(12), marginTop: 6 },
    deleteX: { color: c.textDim, fontSize: f(18), paddingHorizontal: 4 },

    fab: {
      position: 'absolute',
      alignSelf: 'center',
      backgroundColor: c.primary,
      paddingHorizontal: 26,
      paddingVertical: 14,
      borderRadius: 30,
      shadowColor: '#000',
      shadowOpacity: 0.3,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      elevation: 6,
    },
    fabText: { color: c.onPrimary, fontWeight: '800', fontSize: f(15) },

    // Modal
    modalWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
    modalCard: {
      backgroundColor: c.surface,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      padding: 22,
      paddingBottom: 34,
      borderWidth: 1,
      borderColor: c.border,
      maxHeight: '88%',
    },
    modalScroll: { flexGrow: 0, flexShrink: 1 },
    modalScrollContent: { paddingBottom: 4 },
    modalTitle: { color: c.text, fontSize: f(20), fontWeight: '800', marginBottom: 16 },
    inputLabel: { color: c.textDim, fontSize: f(13), marginBottom: 6, marginTop: 8 },
    input: {
      backgroundColor: c.bg,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: c.border,
      color: c.text,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: f(16),
    },
    inputMultiline: { minHeight: 110, textAlignVertical: 'top' },
    modalBtns: { flexDirection: 'row', gap: 12, marginTop: 20 },
    modalCancel: { flex: 1, paddingVertical: 14, borderRadius: radius, alignItems: 'center', backgroundColor: c.surfaceAlt },
    modalCancelText: { color: c.text, fontWeight: '700', fontSize: f(15) },
    modalSave: { flex: 1, paddingVertical: 14, borderRadius: radius, alignItems: 'center', backgroundColor: c.primary },
    modalSaveText: { color: c.onPrimary, fontWeight: '800', fontSize: f(15) },

    // Finestra di avviso (solo web)
    dialogWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.6)' },
    dialogCard: {
      width: '100%',
      maxWidth: 420,
      backgroundColor: c.surface,
      borderRadius: radius,
      padding: 22,
      borderWidth: 1,
      borderColor: c.border,
    },
    dialogTitle: { color: c.text, fontSize: f(18), fontWeight: '800' },
    dialogText: { color: c.text, fontSize: f(15), lineHeight: f(22), marginTop: 10 },
    dialogBtns: { gap: 10, marginTop: 20 },

    // Stats
    statsScroll: { padding: 18, gap: 14 },
    statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    statCard: {
      backgroundColor: c.surface,
      borderRadius: radius,
      padding: 18,
      borderWidth: 1,
      borderColor: c.border,
      flexBasis: '47%',
      flexGrow: 1,
      alignItems: 'center',
    },
    statCardBig: { flexBasis: '100%' },
    statValue: { color: c.text, fontSize: f(34), fontWeight: '900' },
    statLabel: { color: c.textDim, fontSize: f(13), marginTop: 4, textAlign: 'center' },
    statsHint: { color: c.textDim, fontSize: f(14), lineHeight: f(22), marginTop: 6 },

    // Settings (Impostazioni)
    settingsScroll: { padding: 18, paddingBottom: 40, gap: 16 },
    settingsSection: {
      backgroundColor: c.surface,
      borderRadius: radius,
      padding: 18,
      borderWidth: 1,
      borderColor: c.border,
      gap: 12,
    },
    settingsSectionTitle: { color: c.text, fontSize: f(17), fontWeight: '800' },
    settingsSectionText: { color: c.textDim, fontSize: f(14), lineHeight: f(21) },
    reminderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    reminderRowText: { color: c.text, fontSize: f(15), fontWeight: '600', flex: 1 },
    optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    optionBtn: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.surfaceAlt,
    },
    optionBtnActive: { backgroundColor: c.primary, borderColor: c.primary },
    optionBtnText: { color: c.text, fontSize: f(14), fontWeight: '600' },
    optionBtnTextActive: { color: c.onPrimary, fontWeight: '800' },
    settingsBtn: {
      backgroundColor: c.surfaceAlt,
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: radius,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: 'center',
    },
    settingsBtnText: { color: c.text, fontSize: f(15), fontWeight: '700' },
    settingsBtnPrimary: { backgroundColor: c.primary, borderColor: c.primary },
    settingsBtnPrimaryText: { color: c.onPrimary, fontSize: f(15), fontWeight: '800' },
    versionText: { color: c.textDim, fontSize: f(12), textAlign: 'center', marginTop: 4 },

    // Guida (modale a tutto schermo)
    guideContainer: { flex: 1, backgroundColor: c.bg },
    guideScroll: { padding: 20, paddingBottom: 40, gap: 14 },
    guideTitle: { color: c.primary, fontSize: f(22), fontWeight: '800', marginBottom: 4 },
    guideH: { color: c.text, fontSize: f(16), fontWeight: '800', marginTop: 10 },
    guideP: { color: c.textDim, fontSize: f(15), lineHeight: f(23) },
    guideClose: {
      backgroundColor: c.primary,
      paddingVertical: 14,
      borderRadius: radius,
      alignItems: 'center',
      marginTop: 16,
    },
    guideCloseText: { color: c.onPrimary, fontSize: f(16), fontWeight: '800' },
  });
}

export type AppStyles = ReturnType<typeof makeStyles>;
