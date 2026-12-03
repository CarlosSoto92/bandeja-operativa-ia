// Arma la página pública en _site/: la página de site/ más los datos, el esquema y las reglas
// del validador, con las mismas rutas relativas que usa site/app.js. Sin dependencias.
import { cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const out = new URL('_site/', root);

export const SITE_FILES = [
  ['site/index.html', 'index.html'],
  ['site/styles.css', 'styles.css'],
  ['site/app.js', 'app.js'],
  ['data/cases.json', 'data/cases.json'],
  ['data/temas.json', 'data/temas.json'],
  ['eval/schema.json', 'eval/schema.json'],
  ['eval/rules.mjs', 'eval/rules.mjs']
];

export async function buildSite() {
  await rm(out, { recursive: true, force: true });
  for (const [from, to] of SITE_FILES) {
    const target = new URL(to, out);
    await mkdir(new URL('./', target), { recursive: true });
    await cp(new URL(from, root), target);
  }
  return fileURLToPath(out);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`Página armada en ${await buildSite()}`);
}
