// Server statico di prova: serve la cartella dist sotto /memorizza-scritture/.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = 8099;
const BASE = '/memorizza-scritture';
// dist sta accanto alla cartella scripts/, indipendente dalla cartella di lavoro.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.ico': 'image/x-icon', '.css': 'text/css',
  '.map': 'application/json', '.svg': 'image/svg+xml',
};

createServer(async (req, res) => {
  let url = decodeURIComponent(req.url.split('?')[0]);
  if (url.startsWith(BASE)) url = url.slice(BASE.length);
  if (url === '' || url === '/') url = '/index.html';
  const filePath = normalize(join(ROOT, url));
  try {
    const data = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': TYPES[extname(filePath)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    // fallback SPA
    try {
      const data = await readFile(join(ROOT, 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(data);
    } catch {
      res.writeHead(404); res.end('not found');
    }
  }
}).listen(PORT, () => console.log(`Serve dist su http://localhost:${PORT}${BASE}/`));
