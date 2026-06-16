// Configurazione Metro standard di Expo.
// Necessaria perché Metro sappia eseguire i moduli di inizializzazione di
// React Native (es. InitializeCore, che imposta FormData, fetch, ecc.) PRIMA
// del codice dell'app. Senza, l'app va in crash all'avvio in release.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

module.exports = config;
