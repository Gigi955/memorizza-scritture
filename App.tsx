import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { exportVerses, importVerses, shareJsonFile } from './src/backup';
import { DialogHost, showDialog } from './src/dialog';
import {
  countMemorized,
  isMemorized,
  milestoneMessage,
  randomPraise,
} from './src/encouragement';
import { toFillGaps, toFirstLetters } from './src/hints';
import { compareByBibleOrder, compareByReference } from './src/reference';
import {
  cancelReminder,
  ensureAndroidChannel,
  onReminderTapped,
  reminderSupported,
  requestPermission,
  scheduleDailyReminder,
} from './src/notifications';
import { normalizeSearch } from './src/search';
import { applyGrade, createVerse, DAY_MS, getDueVerses, previewInterval } from './src/srs';
import {
  loadReminder,
  loadVerses,
  ReminderSettings,
  saveReminder,
  saveVerses,
} from './src/storage';
import {
  TextScaleName,
  textScaleLabels,
  textScaleOrder,
  ThemeName,
  themeLabels,
  themeOrder,
} from './src/theme';
import { ThemeProvider, useTheme } from './src/ThemeContext';
import { Grade, HelpMode, Verse } from './src/types';
import { useNow } from './src/useNow';
import { mergeVerses } from './src/verse';

type Tab = 'review' | 'verses' | 'stats' | 'settings';

// Punto di ingresso: avvolge l'app nei provider di area sicura e tema.
export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Root />
        <DialogHost />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function Root() {
  const { styles, colors } = useTheme();
  const insets = useSafeAreaInsets();

  const [verses, setVerses] = useState<Verse[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [tab, setTab] = useState<Tab>('review');
  const now = useNow();
  const loaded = loadState === 'ready';

  // Carica i versetti. Se la lettura non riesce non si passa a "ready", così
  // il salvataggio automatico non può sovrascrivere i dati esistenti.
  const load = useCallback(async () => {
    setLoadState('loading');
    const result = await loadVerses();
    if (result.status === 'error') {
      setLoadState('error');
      return;
    }
    setVerses(result.verses);
    setLoadState('ready');
    if (result.status === 'damaged') {
      const { raw } = result;
      const n = result.verses.length;
      showDialog(
        'Dati danneggiati',
        `Una parte dei versetti salvati non è leggibile. ${
          n === 0
            ? 'Non è stato possibile recuperarne nessuno.'
            : `Versetti recuperati: ${n}.`
        } Una copia dei dati originali è stata conservata: puoi salvarla in un file, oppure importare un tuo backup dalle Impostazioni.`,
        [
          { text: 'Chiudi', style: 'cancel' },
          {
            text: 'Salva la copia',
            onPress: () => {
              shareJsonFile('versetti-danneggiati.json', raw).catch((e: any) =>
                showDialog('Errore', e?.message ?? 'Salvataggio non riuscito.')
              );
            },
          },
        ]
      );
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Prepara il canale delle notifiche e, quando l'utente tocca il promemoria,
  // apre direttamente la schermata del ripasso.
  useEffect(() => {
    ensureAndroidChannel();
    const unsubscribe = onReminderTapped(() => setTab('review'));
    return unsubscribe;
  }, []);

  // Salva ogni volta che cambiano (dopo il primo caricamento).
  useEffect(() => {
    if (loaded) saveVerses(verses);
  }, [verses, loaded]);

  const upsertVerse = useCallback((verse: Verse) => {
    setVerses((prev) => {
      const idx = prev.findIndex((v) => v.id === verse.id);
      if (idx === -1) return [...prev, verse];
      const copy = [...prev];
      copy[idx] = verse;
      return copy;
    });
  }, []);

  const deleteVerse = useCallback((id: string) => {
    setVerses((prev) => prev.filter((v) => v.id !== id));
  }, []);

  // Import: unisce ai versetti presenti oppure sostituisce tutto.
  const importMerge = useCallback((imported: Verse[], mode: 'merge' | 'replace') => {
    setVerses((prev) => (mode === 'replace' ? imported : mergeVerses(prev, imported)));
  }, []);

  return (
    <View style={styles.safe}>
      <StatusBar style={colors.statusBar} />
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Text style={styles.headerTitle}>Memorizza le Scritture</Text>
      </View>

      <View style={styles.body}>
        {loadState === 'error' && (
          <ScrollView contentContainerStyle={styles.centerContent}>
            <View style={styles.emptyBox}>
              <Text style={styles.bigEmoji}>⚠️</Text>
              <Text style={styles.emptyTitle}>Non riesco a leggere i versetti</Text>
              <Text style={styles.emptyText}>
                I dati salvati non sono stati modificati. Riprova; se il problema
                resta, chiudi e riapri l'app.
              </Text>
              <Pressable style={styles.primaryBtn} onPress={load}>
                <Text style={styles.primaryBtnText}>Riprova</Text>
              </Pressable>
            </View>
          </ScrollView>
        )}
        {/* Il ripasso resta montato anche nelle altre schede, così la sessione non si perde. */}
        {loaded && (
          <View style={{ flex: 1, display: tab === 'review' ? 'flex' : 'none' }}>
            <ReviewScreen
              verses={verses}
              now={now}
              active={tab === 'review'}
              onUpdate={upsertVerse}
            />
          </View>
        )}
        {loaded && tab === 'verses' && (
          <VersesScreen verses={verses} onSave={upsertVerse} onDelete={deleteVerse} />
        )}
        {loaded && tab === 'stats' && <StatsScreen verses={verses} />}
        {loaded && tab === 'settings' && (
          <SettingsScreen verses={verses} onImportVerses={importMerge} />
        )}
      </View>

      <View style={[styles.tabBar, { paddingBottom: insets.bottom + 8 }]}>
        <TabButton label="Ripasso" icon="📖" active={tab === 'review'} onPress={() => setTab('review')} />
        <TabButton label="Versetti" icon="✍️" active={tab === 'verses'} onPress={() => setTab('verses')} />
        <TabButton label="Progressi" icon="📊" active={tab === 'stats'} onPress={() => setTab('stats')} />
        <TabButton label="Impostazioni" icon="⚙️" active={tab === 'settings'} onPress={() => setTab('settings')} />
      </View>
    </View>
  );
}

function TabButton({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: string;
  active: boolean;
  onPress: () => void;
}) {
  const { styles } = useTheme();
  return (
    <Pressable style={styles.tabBtn} onPress={onPress}>
      <Text style={[styles.tabIcon, active && styles.tabIconActive]}>{icon}</Text>
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </Pressable>
  );
}

/* ----------------------------- RIPASSO ----------------------------- */

function ReviewScreen({
  verses,
  now,
  active,
  onUpdate,
}: {
  verses: Verse[];
  now: number;
  active: boolean; // false quando è aperta un'altra scheda
  onUpdate: (v: Verse) => void;
}) {
  const { styles, colors } = useTheme();
  // Versetti ancora da ripassare nella sessione (id); null = sessione non avviata.
  const [queueIds, setQueueIds] = useState<string[] | null>(null);
  const [help, setHelp] = useState<HelpMode>('hidden');
  const [revealed, setRevealed] = useState(false);
  const [praise, setPraise] = useState<string | null>(null);
  const [finalPraise, setFinalPraise] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const speechId = useRef(0);

  // I versetti si leggono sempre dall'elenco aggiornato: durante la sessione
  // possono essere modificati, eliminati o importati da un'altra scheda.
  const queue = useMemo(() => {
    if (queueIds === null) return null;
    const byId = new Map(verses.map((v) => [v.id, v]));
    const items = queueIds.flatMap((id) => byId.get(id) ?? []);
    // Se quelli rimasti sono stati tutti eliminati, si torna all'inizio.
    return queueIds.length > 0 && items.length === 0 ? null : items;
  }, [queueIds, verses]);

  const dueCount = useMemo(() => getDueVerses(verses).length, [verses, now]);

  const stopSpeech = useCallback(() => {
    speechId.current += 1;
    setSpeaking(false);
    Speech.stop();
  }, []);

  const toggleSpeech = (text: string) => {
    if (speaking) {
      stopSpeech();
      return;
    }
    // Ignora gli eventi di una lettura precedente, che possono arrivare in ritardo.
    const id = (speechId.current += 1);
    const ended = () => {
      if (speechId.current === id) setSpeaking(false);
    };
    setSpeaking(true);
    Speech.speak(text, {
      language: 'it-IT',
      rate: 0.92,
      onDone: ended,
      onStopped: ended,
      onError: ended,
    });
  };

  // Cambiando scheda la lettura si ferma.
  useEffect(() => {
    if (!active) stopSpeech();
  }, [active, stopSpeech]);

  // Il messaggio di incoraggiamento sparisce da solo dopo qualche secondo,
  // tranne nella schermata finale, dove resta visibile.
  const finished = queue !== null && queue.length === 0;
  useEffect(() => {
    if (!praise || finished) return;
    const t = setTimeout(() => setPraise(null), 6000);
    return () => clearTimeout(t);
  }, [praise, finished]);

  const startSession = () => {
    setQueueIds(getDueVerses(verses).map((v) => v.id));
    setFinalPraise(randomPraise());
    setHelp('hidden');
    setRevealed(false);
    setPraise(null);
  };

  const grade = (g: Grade) => {
    if (!queue || queue.length === 0) return;
    const current = queue[0];
    const updated = applyGrade(current, g);
    onUpdate(updated);

    // Incoraggiamento quando si fanno progressi.
    const justMemorized = isMemorized(updated) && !isMemorized(current);
    if (justMemorized) {
      const total = countMemorized(verses) + 1; // +1: questo è appena diventato memorizzato
      setPraise(
        milestoneMessage(total) ??
          `🌟 Hai memorizzato «${current.reference}»! ${randomPraise()}`
      );
    } else if ((g === 'good' || g === 'easy') && updated.repetitions === 1) {
      setPraise(`👏 Buon inizio con «${current.reference}»! ${randomPraise()}`);
    }

    stopSpeech();
    const rest = queue.slice(1).map((v) => v.id);
    // Se non ricordato, lo rimetto in fondo per rivederlo nella sessione.
    setQueueIds(g === 'again' ? [...rest, current.id] : rest);
    setHelp('hidden');
    setRevealed(false);
  };

  // Schermata iniziale del ripasso (sessione non avviata).
  if (queue === null) {
    return (
      <ScrollView contentContainerStyle={styles.centerContent}>
        {verses.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.bigEmoji}>📖</Text>
            <Text style={styles.emptyTitle}>Nessun versetto ancora</Text>
            <Text style={styles.emptyText}>
              Vai su “Versetti” e aggiungi il primo passo che vuoi imparare a
              memoria.
            </Text>
          </View>
        ) : (
          <View style={styles.emptyBox}>
            <Text style={styles.bigEmoji}>{dueCount > 0 ? '🔔' : '✅'}</Text>
            <Text style={styles.emptyTitle}>
              {dueCount > 0
                ? `${dueCount} ${dueCount === 1 ? 'versetto' : 'versetti'} da ripassare`
                : 'Tutto ripassato!'}
            </Text>
            <Text style={styles.emptyText}>
              {dueCount > 0
                ? 'Pronto per allenare la memoria?'
                : 'Torna più tardi: i versetti riappariranno quando sarà ora di ripassarli.'}
            </Text>
            {dueCount > 0 && (
              <Pressable style={styles.primaryBtn} onPress={startSession}>
                <Text style={styles.primaryBtnText}>Inizia il ripasso</Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>
    );
  }

  // Sessione finita.
  if (queue.length === 0) {
    const memorized = countMemorized(verses);
    return (
      <ScrollView contentContainerStyle={styles.centerContent}>
        {praise && (
          <View style={styles.praiseBanner}>
            <Text style={styles.praiseBannerText}>{praise}</Text>
          </View>
        )}
        <View style={styles.emptyBox}>
          <Text style={styles.bigEmoji}>🎉</Text>
          <Text style={styles.emptyTitle}>Ripasso completato</Text>
          <Text style={styles.emptyText}>Ottimo lavoro. {finalPraise}</Text>
          {memorized > 0 && (
            <Text style={styles.emptyText}>
              Hai già memorizzato {memorized}{' '}
              {memorized === 1 ? 'versetto' : 'versetti'}. 🙌
            </Text>
          )}
          <Pressable style={styles.primaryBtn} onPress={() => setQueueIds(null)}>
            <Text style={styles.primaryBtnText}>Torna all'inizio</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  const current = queue[0];
  let shownText = current.text;
  if (!revealed) {
    if (help === 'firstLetters') shownText = toFirstLetters(current.text);
    else if (help === 'fillGaps') shownText = toFillGaps(current.text);
    else shownText = '';
  }

  return (
    <ScrollView contentContainerStyle={styles.reviewScroll}>
      {praise && (
        <Pressable style={styles.praiseBanner} onPress={() => setPraise(null)}>
          <Text style={styles.praiseBannerText}>{praise}</Text>
        </Pressable>
      )}
      <Text style={styles.queueInfo}>Restano {queue.length}</Text>

      <View style={styles.card}>
        <Text style={styles.reference}>{current.reference}</Text>

        <View style={styles.verseTextBox}>
          {revealed || help !== 'hidden' ? (
            <Text style={styles.verseText}>{shownText}</Text>
          ) : (
            <Text style={styles.verseHidden}>
              Prova a recitarlo a memoria, poi mostra il testo.
            </Text>
          )}
        </View>

        {/* Aiuti */}
        {!revealed && (
          <View style={styles.helpRow}>
            <HelpChip label="Nascosto" active={help === 'hidden'} onPress={() => setHelp('hidden')} />
            <HelpChip label="Prime lettere" active={help === 'firstLetters'} onPress={() => setHelp('firstLetters')} />
            <HelpChip label="Riempi spazi" active={help === 'fillGaps'} onPress={() => setHelp('fillGaps')} />
          </View>
        )}

        <View style={styles.actionRow}>
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => toggleSpeech(current.text)}
          >
            <Text style={styles.secondaryBtnText}>{speaking ? '⏹ Ferma' : '🔊 Ascolta'}</Text>
          </Pressable>
          {!revealed && (
            <Pressable style={styles.secondaryBtn} onPress={() => setRevealed(true)}>
              <Text style={styles.secondaryBtnText}>👁 Mostra testo</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Valutazione (solo dopo aver mostrato il testo) */}
      {revealed && (
        <View style={styles.gradeBox}>
          <Text style={styles.gradeTitle}>Quanto l'hai ricordato?</Text>
          <View style={styles.gradeRow}>
            <GradeBtn color={colors.again} label="Da rivedere" sub={previewInterval(current, 'again')} onPress={() => grade('again')} />
            <GradeBtn color={colors.hard} label="Difficile" sub={previewInterval(current, 'hard')} onPress={() => grade('hard')} />
          </View>
          <View style={styles.gradeRow}>
            <GradeBtn color={colors.good} label="Bene" sub={previewInterval(current, 'good')} onPress={() => grade('good')} />
            <GradeBtn color={colors.easy} label="Facile" sub={previewInterval(current, 'easy')} onPress={() => grade('easy')} />
          </View>
        </View>
      )}

      <Pressable style={styles.quitBtn} onPress={() => { stopSpeech(); setQueueIds(null); }}>
        <Text style={styles.quitBtnText}>Termina sessione</Text>
      </Pressable>
    </ScrollView>
  );
}

function HelpChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { styles } = useTheme();
  return (
    <Pressable style={[styles.chip, active && styles.chipActive]} onPress={onPress}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

function GradeBtn({ color, label, sub, onPress }: { color: string; label: string; sub: string; onPress: () => void }) {
  const { styles } = useTheme();
  return (
    <Pressable style={[styles.gradeBtn, { backgroundColor: color }]} onPress={onPress}>
      <Text style={styles.gradeBtnLabel}>{label}</Text>
      <Text style={styles.gradeBtnSub}>{sub}</Text>
    </Pressable>
  );
}

/* ----------------------------- VERSETTI ----------------------------- */

function VersesScreen({
  verses,
  onSave,
  onDelete,
}: {
  verses: Verse[];
  onSave: (v: Verse) => void;
  onDelete: (id: string) => void;
}) {
  const { styles, colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Verse | null>(null);
  const [reference, setReference] = useState('');
  const [text, setText] = useState('');
  const [sortBy, setSortBy] = useState<'recente' | 'riferimento' | 'biblico'>('recente');
  const [query, setQuery] = useState('');

  const openNew = () => {
    setEditing(null);
    setReference('');
    setText('');
    setModal(true);
  };

  const openEdit = (v: Verse) => {
    setEditing(v);
    setReference(v.reference);
    setText(v.text);
    setModal(true);
  };

  const save = () => {
    if (!reference.trim() || !text.trim()) {
      showDialog('Campi mancanti', 'Inserisci sia il riferimento sia il testo.');
      return;
    }
    if (editing) {
      // Modifica: conserva id, data di creazione e stato del ripasso.
      onSave({ ...editing, reference: reference.trim(), text: text.trim() });
    } else {
      onSave(createVerse(reference, text));
    }
    setReference('');
    setText('');
    setEditing(null);
    setModal(false);
  };

  const confirmDelete = (v: Verse) => {
    showDialog('Eliminare?', `Vuoi eliminare "${v.reference}"?`, [
      { text: 'Annulla', style: 'cancel' },
      { text: 'Elimina', style: 'destructive', onPress: () => onDelete(v.id) },
    ]);
  };

  const sorted = useMemo(() => {
    const list = [...verses];
    if (sortBy === 'riferimento') return list.sort(compareByReference);
    if (sortBy === 'biblico') return list.sort(compareByBibleOrder);
    return list.sort((a, b) => b.createdAt - a.createdAt);
  }, [verses, sortBy]);

  // Ricerca: ogni parola cercata deve comparire nel riferimento o nel testo
  // (senza distinguere maiuscole/minuscole e lettere accentate).
  const searchKey = normalizeSearch(query);
  const shown = useMemo(() => {
    const words = searchKey.split(/\s+/).filter(Boolean);
    if (words.length === 0) return sorted;
    return sorted.filter((v) => {
      const hay = normalizeSearch(`${v.reference} ${v.text}`);
      return words.every((w) => hay.includes(w));
    });
  }, [sorted, searchKey]);

  return (
    <View style={{ flex: 1 }}>
      {verses.length > 0 && (
        <View style={styles.sortBar}>
          <Text style={styles.sortBarLabel}>Ordina:</Text>
          <OptionBtn
            label="Più recenti"
            active={sortBy === 'recente'}
            onPress={() => setSortBy('recente')}
          />
          <OptionBtn
            label="Ordine biblico"
            active={sortBy === 'biblico'}
            onPress={() => setSortBy('biblico')}
          />
          <OptionBtn
            label="Alfabetico"
            active={sortBy === 'riferimento'}
            onPress={() => setSortBy('riferimento')}
          />
        </View>
      )}
      {verses.length > 0 && (
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Cerca nei versetti…"
            placeholderTextColor={colors.textDim}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable hitSlop={10} onPress={() => setQuery('')}>
              <Text style={styles.deleteX}>✕</Text>
            </Pressable>
          )}
        </View>
      )}
      <ScrollView contentContainerStyle={styles.listScroll} keyboardShouldPersistTaps="handled">
        {verses.length === 0 && (
          <Text style={styles.emptyText}>
            Nessun versetto. Tocca “＋ Aggiungi versetto” per iniziare.
          </Text>
        )}
        {verses.length > 0 && searchKey !== '' && (
          <Text style={styles.searchCount}>
            {shown.length === 0
              ? `Nessun versetto trovato per “${query.trim()}”.`
              : `${shown.length} ${shown.length === 1 ? 'versetto trovato' : 'versetti trovati'}`}
          </Text>
        )}
        {shown.map((v) => (
          <Pressable
            key={v.id}
            style={styles.verseRow}
            onPress={() => openEdit(v)}
            onLongPress={() => confirmDelete(v)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.verseRowRef}>{v.reference}</Text>
              <Text style={styles.verseRowText} numberOfLines={2}>{v.text}</Text>
              <Text style={styles.verseRowMeta}>{statusLabel(v)}</Text>
            </View>
            <Pressable hitSlop={10} onPress={() => confirmDelete(v)}>
              <Text style={styles.deleteX}>✕</Text>
            </Pressable>
          </Pressable>
        ))}
        <View style={{ height: 100 + insets.bottom }} />
      </ScrollView>

      <Pressable style={[styles.fab, { bottom: insets.bottom + 18 }]} onPress={openNew}>
        <Text style={styles.fabText}>＋ Aggiungi versetto</Text>
      </Pressable>

      <Modal visible={modal} animationType="slide" transparent statusBarTranslucent onRequestClose={() => setModal(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalWrap}
        >
          <View style={styles.modalCard}>
            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={styles.modalScrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.modalTitle}>{editing ? 'Modifica versetto' : 'Nuovo versetto'}</Text>
              <Text style={styles.inputLabel}>Riferimento</Text>
              <TextInput
                style={styles.input}
                placeholder="es. Giovanni 3:16"
                placeholderTextColor={colors.textDim}
                value={reference}
                onChangeText={setReference}
              />
              <Text style={styles.inputLabel}>Testo del versetto</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="Scrivi qui il testo da memorizzare…"
                placeholderTextColor={colors.textDim}
                value={text}
                onChangeText={setText}
                multiline
              />
            </ScrollView>
            <View style={styles.modalBtns}>
              <Pressable style={styles.modalCancel} onPress={() => setModal(false)}>
                <Text style={styles.modalCancelText}>Annulla</Text>
              </Pressable>
              <Pressable style={styles.modalSave} onPress={save}>
                <Text style={styles.modalSaveText}>Salva</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function statusLabel(v: Verse): string {
  if (v.lastReviewedAt === null) return '🆕 Mai ripassato';
  const now = Date.now();
  if (v.dueAt <= now) return '🔔 Da ripassare';
  const minutes = Math.ceil((v.dueAt - now) / (60 * 1000));
  if (minutes < 60) {
    return `⏳ Prossimo ripasso tra ${minutes} ${minutes === 1 ? 'minuto' : 'minuti'}`;
  }
  // Giorni di calendario, non blocchi di 24 ore.
  const days = Math.round(
    (new Date(v.dueAt).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / DAY_MS
  );
  if (days === 0) return '⏳ Prossimo ripasso: più tardi oggi';
  return days === 1 ? '⏳ Prossimo ripasso: domani' : `⏳ Prossimo ripasso tra ${days} giorni`;
}

/* ----------------------------- PROGRESSI ----------------------------- */

function StatsScreen({ verses }: { verses: Verse[] }) {
  const { styles, colors } = useTheme();
  const now = Date.now();
  const due = verses.filter((v) => v.dueAt <= now).length;
  const learned = verses.filter((v) => v.repetitions >= 3).length;
  const inProgress = verses.filter((v) => v.lastReviewedAt !== null && v.repetitions < 3).length;
  const fresh = verses.filter((v) => v.lastReviewedAt === null).length;

  return (
    <ScrollView contentContainerStyle={styles.statsScroll}>
      <StatCard big value={verses.length} label="Versetti in totale" />
      <View style={styles.statGrid}>
        <StatCard value={due} label="Da ripassare ora" color={colors.again} />
        <StatCard value={fresh} label="Nuovi" color={colors.easy} />
        <StatCard value={inProgress} label="In apprendimento" color={colors.hard} />
        <StatCard value={learned} label="Memorizzati" color={colors.good} />
      </View>
      <Text style={styles.statsHint}>
        Un versetto è considerato “memorizzato” dopo 3 ripassi riusciti di fila.
        Gli intervalli si allungano da soli man mano che lo ricordi: è la
        ripetizione spaziata che fissa il testo nella memoria a lungo termine.
      </Text>
    </ScrollView>
  );
}

function StatCard({ value, label, color, big }: { value: number; label: string; color?: string; big?: boolean }) {
  const { styles } = useTheme();
  return (
    <View style={[styles.statCard, big && styles.statCardBig]}>
      <Text style={[styles.statValue, color ? { color } : null]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/* ----------------------------- IMPOSTAZIONI ----------------------------- */

function SettingsScreen({
  verses,
  onImportVerses,
}: {
  verses: Verse[];
  onImportVerses: (imported: Verse[], mode: 'merge' | 'replace') => void;
}) {
  const { styles, colors, themeName, setThemeName, textScale, setTextScale } = useTheme();
  const [guide, setGuide] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reminder, setReminder] = useState<ReminderSettings>({
    enabled: false,
    hour: 8,
    minute: 0,
  });

  // Carica le impostazioni del promemoria all'apertura.
  useEffect(() => {
    loadReminder().then(setReminder);
  }, []);

  const formatTime = (h: number, m: number) =>
    `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;

  const persistReminder = (next: ReminderSettings) => {
    setReminder(next);
    saveReminder(next);
  };

  const toggleReminder = async (value: boolean) => {
    if (value) {
      const ok = await requestPermission();
      if (!ok) {
        showDialog(
          'Permesso necessario',
          'Per ricevere il promemoria devi consentire le notifiche all’app nelle impostazioni del telefono.'
        );
        return;
      }
      await scheduleDailyReminder(reminder.hour, reminder.minute);
      persistReminder({ ...reminder, enabled: true });
    } else {
      await cancelReminder();
      persistReminder({ ...reminder, enabled: false });
    }
  };

  const changeReminderTime = () => {
    const value = new Date();
    value.setHours(reminder.hour, reminder.minute, 0, 0);
    DateTimePickerAndroid.open({
      value,
      mode: 'time',
      is24Hour: true,
      onChange: async (event, date) => {
        if (event.type !== 'set' || !date) return;
        const next = { ...reminder, hour: date.getHours(), minute: date.getMinutes() };
        if (next.enabled) await scheduleDailyReminder(next.hour, next.minute);
        persistReminder(next);
      },
    });
  };

  const doExport = async () => {
    if (verses.length === 0) {
      showDialog('Niente da esportare', 'Non hai ancora versetti da salvare.');
      return;
    }
    try {
      setBusy(true);
      await exportVerses(verses);
    } catch (e: any) {
      showDialog('Errore', e?.message ?? 'Esportazione non riuscita.');
    } finally {
      setBusy(false);
    }
  };

  const doImport = async () => {
    try {
      setBusy(true);
      const imported = await importVerses();
      if (!imported) return; // annullato dall'utente
      showDialog(
        'Importare versetti',
        `${
          imported.length === 1 ? 'Trovato 1 versetto' : `Trovati ${imported.length} versetti`
        } nel file. Se unisci, i versetti che hai già mantengono il tuo testo e i progressi più recenti.`,
        [
          { text: 'Annulla', style: 'cancel' },
          {
            text: 'Unisci ai miei',
            onPress: () => {
              onImportVerses(imported, 'merge');
              showDialog('Fatto', 'Versetti importati e uniti ai tuoi.');
            },
          },
          {
            text: 'Sostituisci tutto',
            style: 'destructive',
            onPress: () => {
              onImportVerses(imported, 'replace');
              showDialog('Fatto', 'I versetti sono stati sostituiti.');
            },
          },
        ]
      );
    } catch (e: any) {
      showDialog('Errore', e?.message ?? 'Importazione non riuscita.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.settingsScroll}>
      {/* Guida */}
      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionTitle}>Guida</Text>
        <Text style={styles.settingsSectionText}>
          Non sai da dove iniziare? Apri la guida con spiegazioni passo passo.
        </Text>
        <Pressable style={styles.settingsBtn} onPress={() => setGuide(true)}>
          <Text style={styles.settingsBtnText}>📖 Come usare l'app</Text>
        </Pressable>
      </View>

      {/* Promemoria del ripasso (solo nell'app vera, non nel browser) */}
      {reminderSupported && (
      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionTitle}>Promemoria del ripasso</Text>
        <Text style={styles.settingsSectionText}>
          Ricevi ogni giorno una notifica che ti ricorda di ripassare le scritture.
        </Text>
        <View style={styles.reminderRow}>
          <Text style={styles.reminderRowText}>Promemoria giornaliero</Text>
          <Switch
            value={reminder.enabled}
            onValueChange={toggleReminder}
            trackColor={{ true: colors.primary }}
          />
        </View>
        {reminder.enabled && (
          <Pressable style={styles.settingsBtn} onPress={changeReminderTime}>
            <Text style={styles.settingsBtnText}>
              🕐 Ogni giorno alle {formatTime(reminder.hour, reminder.minute)} — Cambia orario
            </Text>
          </Pressable>
        )}
      </View>
      )}

      {/* Tema */}
      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionTitle}>Tema</Text>
        <Text style={styles.settingsSectionText}>Scegli i colori che preferisci.</Text>
        <View style={styles.optionRow}>
          {themeOrder.map((name) => (
            <OptionBtn
              key={name}
              label={themeLabels[name]}
              active={themeName === name}
              onPress={() => setThemeName(name as ThemeName)}
            />
          ))}
        </View>
      </View>

      {/* Dimensione testo */}
      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionTitle}>Dimensione testo</Text>
        <Text style={styles.settingsSectionText}>Ingrandisci il testo per leggere meglio.</Text>
        <View style={styles.optionRow}>
          {textScaleOrder.map((name) => (
            <OptionBtn
              key={name}
              label={textScaleLabels[name]}
              active={textScale === name}
              onPress={() => setTextScale(name as TextScaleName)}
            />
          ))}
        </View>
      </View>

      {/* Backup */}
      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionTitle}>Backup dei dati</Text>
        <Text style={styles.settingsSectionText}>
          Salva i tuoi versetti in un file (per sicurezza o per spostarli su un
          altro telefono) e reimportali quando vuoi.
        </Text>
        <Pressable
          style={[styles.settingsBtn, styles.settingsBtnPrimary]}
          onPress={doExport}
          disabled={busy}
        >
          <Text style={styles.settingsBtnPrimaryText}>⬆️ Esporta dati</Text>
        </Pressable>
        <Pressable style={styles.settingsBtn} onPress={doImport} disabled={busy}>
          <Text style={styles.settingsBtnText}>⬇️ Importa dati</Text>
        </Pressable>
      </View>

      <Text style={styles.versionText}>
        Memorizza le Scritture — Versione {Constants.expoConfig?.version ?? ''}
      </Text>

      <GuideModal visible={guide} onClose={() => setGuide(false)} />
    </ScrollView>
  );
}

function OptionBtn({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { styles } = useTheme();
  return (
    <Pressable style={[styles.optionBtn, active && styles.optionBtnActive]} onPress={onPress}>
      <Text style={[styles.optionBtnText, active && styles.optionBtnTextActive]}>{label}</Text>
    </Pressable>
  );
}

/* ----------------------------- GUIDA ----------------------------- */

function GuideModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { styles, colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.guideContainer, { paddingTop: insets.top }]}>
        <ScrollView contentContainerStyle={styles.guideScroll}>
          <Text style={styles.guideTitle}>Come usare l'app</Text>
          <Text style={[styles.guideP, { color: colors.textDim, marginTop: -4 }]}>
            Versione {Constants.expoConfig?.version ?? ''}
          </Text>
          <Text style={styles.guideP}>
            Questa app ti aiuta a imparare a memoria i versetti usando la
            “ripetizione spaziata”: ti ripropone ogni versetto al momento giusto,
            allungando le pause man mano che lo ricordi.
          </Text>

          <Text style={styles.guideH}>1. Aggiungere un versetto</Text>
          <Text style={styles.guideP}>
            Vai su “Versetti” e tocca “＋ Aggiungi versetto”. Scrivi il
            riferimento (es. Giovanni 3:16) e il testo, poi tocca “Salva”.
          </Text>

          <Text style={styles.guideH}>2. Modificare o eliminare</Text>
          <Text style={styles.guideP}>
            Tocca un versetto nell'elenco per modificarne il testo. Per
            eliminarlo, tocca la ✕ a destra oppure tieni premuto sul versetto.
            In alto puoi ordinare l'elenco: “Più recenti”, “Ordine biblico”
            (da Genesi a Rivelazione, per capitolo e versetto) o “Alfabetico”.
            Con la casella “🔍 Cerca nei versetti” trovi un versetto scrivendo
            una parola del testo o del riferimento.
          </Text>

          <Text style={styles.guideH}>3. Ripassare</Text>
          <Text style={styles.guideP}>
            Vai su “Ripasso” e tocca “Inizia il ripasso”. Prova a recitare il
            versetto a memoria, poi tocca “👁 Mostra testo” per controllare. Puoi
            anche toccare “🔊 Ascolta” per sentirlo letto ad alta voce e
            “⏹ Ferma” per interromperlo. Se passi a un'altra scheda, il ripasso
            riprende da dove eri rimasto.
          </Text>

          <Text style={styles.guideH}>4. Gli aiuti</Text>
          <Text style={styles.guideP}>
            Prima di mostrare il testo puoi usare un aiuto: “Prime lettere”
            mostra solo l'iniziale di ogni parola; “Riempi spazi” nasconde alcune
            parole. “Nascosto” non mostra nulla.
          </Text>

          <Text style={styles.guideH}>5. Valutare il ricordo</Text>
          <Text style={styles.guideP}>
            Dopo aver visto il testo, dì quanto l'hai ricordato: “Da rivedere”,
            “Difficile”, “Bene” o “Facile”. In base alla tua risposta l'app
            decide quando riproportelo. Sotto ogni pulsante vedi tra quanto tempo
            tornerà.
          </Text>

          <Text style={styles.guideH}>6. I progressi</Text>
          <Text style={styles.guideP}>
            Nella scheda “Progressi” vedi quanti versetti hai in tutto, quanti
            sono da ripassare e quanti sono già memorizzati. Un versetto è
            “memorizzato” dopo 3 ripassi riusciti di fila.
          </Text>

          <Text style={styles.guideH}>7. Temi e dimensione del testo</Text>
          <Text style={styles.guideP}>
            In “Impostazioni” puoi cambiare i colori (tema) e ingrandire il
            testo per leggerlo più comodamente.
          </Text>

          <Text style={styles.guideH}>8. Backup (salvataggio dei dati)</Text>
          <Text style={styles.guideP}>
            Sempre in “Impostazioni”, “Esporta dati” crea un file con i tuoi
            versetti che puoi salvare o inviarti (Drive, WhatsApp, email).
            “Importa dati” ti permette di ricaricarli, ad esempio su un nuovo
            telefono. Con “Unisci ai miei” i versetti che hai già mantengono il
            tuo testo e i progressi più recenti.
          </Text>

          <Text style={styles.guideH}>📞 Hai bisogno di aiuto?</Text>
          <Text style={styles.guideP}>
            Se riscontri dei problemi nell'uso dell'App o vorresti fossero
            aggiunte delle funzionalità puoi mandarmi un messaggio su WhatsApp a
            questo numero{' '}
            <Text
              style={{ color: colors.primary, fontWeight: '700', textDecorationLine: 'underline' }}
              onPress={() => Linking.openURL('https://wa.me/393289696744')}
            >
              3289696744
            </Text>{' '}
            sarà un piacere soddisfare le tue esigenze!
          </Text>

          <Pressable style={[styles.guideClose, { marginBottom: insets.bottom }]} onPress={onClose}>
            <Text style={styles.guideCloseText}>Ho capito</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}
