# APK pronta — come installarla e come ricompilarla

## ✅ L'APK è già pronta
File: **`MemorizzaScritture-v1.0.apk`** (nella cartella `MEMORIZZARE LE SCRITTURE`).
È stata compilata in locale con Gradle, senza nessun account online.

### Installarla sul telefono
1. Trasferisci `MemorizzaScritture-v1.0.apk` sul telefono (email a te stesso,
   cavo USB, Google Drive, Telegram…).
2. Aprila dal telefono.
3. Android chiederà di consentire l'installazione da "origini sconosciute":
   concedi il permesso solo per questa app.
4. Installa e apri **Memorizza le Scritture**. Fatto!

---

## 🔄 Come ricompilare l'APK (dopo modifiche)
L'ambiente è già configurato. Dalla cartella `memorizza-scritture`:

```
cd android
./gradlew assembleRelease
```

L'APK aggiornata finisce in:
`android/app/build/outputs/apk/release/app-release.apk`

Se cambi il codice in `App.tsx` o nella cartella `src/`, prima di ricompilare
ricorda di aumentare `versionCode` in `app.json` (es. da 1 a 2).

### Componenti già installati per la build
- NDK `27.1.12297006`
- CMake `3.22.1`
(installati una tantum via Android SDK Manager; non serve rifarlo)

---

## 📱 Provare l'app durante lo sviluppo (senza ricompilare)
1. Installa **Expo Go** dal Play Store sul telefono.
2. Dalla cartella `memorizza-scritture`: `npx expo start`
3. Inquadra il QR code: l'app si apre dentro Expo Go (solo per prove rapide).
