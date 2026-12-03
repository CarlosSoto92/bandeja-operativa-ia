// Validador determinista de la Bandeja operativa con IA (ciclo 1).
// Sin dependencias: valida los casos ficticios y cualquier salida contra eval/schema.json
// y contra las reglas de docs/spec.md (R1, R2, R6, R7, R8). Las reglas viven en eval/rules.mjs.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { validateDataset } from './rules.mjs';

export * from './rules.mjs';

const root = new URL('../', import.meta.url);

export async function loadData() {
  const read = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
  return { schema: await read('eval/schema.json'), data: await read('data/cases.json'), temas: await read('data/temas.json') };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const report = validateDataset(await loadData());
  for (const { id, issues } of report) {
    console.log(`${issues.length ? '✗' : '✓'} ${id}`);
    for (const issue of issues) console.log(`    ${issue}`);
  }
  const failed = report.filter(r => r.issues.length).length;
  console.log(`\n${report.length - failed}/${report.length} entradas válidas: situaciones, temas y ejemplos`);
  process.exitCode = failed ? 1 : 0;
}
