// Inietta nella pagina web esportata i meta tag che la rendono installabile
// come app ("Aggiungi a Home") su iPhone e Android.
// Uso: dopo `npx expo export --platform web`, eseguire `node scripts/web-postbuild.mjs`.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const BASE = '/memorizza-scritture';
const indexPath = 'dist/index.html';

if (!existsSync(indexPath)) {
  console.error(`Non trovo ${indexPath}. Esegui prima: npx expo export --platform web`);
  process.exit(1);
}

let html = readFileSync(indexPath, 'utf8');

const tags = [
  `<link rel="manifest" href="${BASE}/manifest.json">`,
  `<link rel="apple-touch-icon" href="${BASE}/apple-touch-icon.png">`,
  `<meta name="apple-mobile-web-app-capable" content="yes">`,
  `<meta name="mobile-web-app-capable" content="yes">`,
  `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`,
  `<meta name="apple-mobile-web-app-title" content="Scritture">`,
];

// Aggiunge solo i tag non ancora presenti, subito prima di </head>.
const toAdd = tags.filter((t) => {
  const key = t.match(/(rel|name)="([^"]+)"/);
  return key ? !html.includes(`${key[1]}="${key[2]}"`) : !html.includes(t);
});

if (toAdd.length > 0) {
  html = html.replace('</head>', `  ${toAdd.join('\n  ')}\n</head>`);
  writeFileSync(indexPath, html, 'utf8');
}

console.log(`web-postbuild: aggiunti ${toAdd.length} tag PWA a ${indexPath}`);
