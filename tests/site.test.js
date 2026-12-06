import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { buildSite, SITE_FILES } from '../scripts/build-site.mjs';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('las reglas no dependen de Node, para poder correr en el navegador', async () => {
  const rules = await read('eval/rules.mjs');
  assert.doesNotMatch(rules, /from ['"]node:/);
  assert.doesNotMatch(rules, /\bimport\b/);
});

test('la página arma todos sus archivos', async () => {
  const dir = await buildSite();
  for (const [, to] of SITE_FILES) await access(`${dir}/${to}`);
});

test('la página solo pide archivos que se publican', async () => {
  const app = await read('site/app.js');
  const publicados = new Set(SITE_FILES.map(([, to]) => to));
  const pedidos = [...app.matchAll(/['"]\.?\/?((?:eval|data)\/[\w.-]+)['"]/g)].map(m => m[1]);
  assert.ok(pedidos.length >= 3);
  for (const p of pedidos) assert.ok(publicados.has(p), `${p} no se publica`);
});

test('la página no contiene datos privados escritos a mano', async () => {
  for (const path of ['site/index.html', 'site/app.js']) {
    const text = await read(path);
    assert.doesNotMatch(text, /[\w.+-]+@[\w-]+\.[\w.]+/, `${path}: correo`);
    assert.doesNotMatch(text, /\+?\d[\d\s-]{8,}\d/, `${path}: teléfono`);
  }
});
