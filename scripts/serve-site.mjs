// Servidor local mínimo para ver _site/ antes de publicar (npm run site). Solo para desarrollo.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize } from 'node:path';
import { buildSite } from './build-site.mjs';

const dir = await buildSite();
const port = Number(process.env.PORT ?? 4173);
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[/\\]+/, '');
  if (path.startsWith('..')) { res.writeHead(403).end(); return; }
  // La raíz sirve index.html; el tipo se toma del archivo real para que el navegador la muestre
  // como página y no la descargue.
  const file = path || 'index.html';
  try {
    const body = await readFile(`${dir}/${file}`);
    res.writeHead(200, { 'content-type': `${TYPES[extname(file)] ?? 'application/octet-stream'}; charset=utf-8` }).end(body);
  } catch {
    res.writeHead(404).end('No encontrado');
  }
}).listen(port, 'localhost', () => console.log(`Página en http://localhost:${port}`));
