// Validador determinista de la Bandeja operativa con IA (ciclo 1).
// Sin dependencias: valida los casos ficticios y cualquier salida contra eval/schema.json
// y contra las reglas de docs/spec.md (R1, R2, R6, R7, R8).
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);

export async function loadData() {
  const read = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
  return { schema: await read('eval/schema.json'), data: await read('data/cases.json') };
}

const typeOf = value => (value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value);

// Subconjunto de JSON Schema que usa eval/schema.json.
export function validateSchema(value, schema, path = '$') {
  const errors = [];
  if ('const' in schema && value !== schema.const) errors.push(`${path}: debe ser ${JSON.stringify(schema.const)}`);
  if (schema.type) {
    const allowed = [].concat(schema.type);
    if (!allowed.includes(typeOf(value))) return [`${path}: tipo ${typeOf(value)}, se esperaba ${allowed.join(' o ')}`];
  }
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${path}: «${value}» no está en el vocabulario`);
  if (typeof value === 'string') {
    if (schema.minLength && value.length < schema.minLength) errors.push(`${path}: texto demasiado corto`);
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push(`${path}: formato inválido`);
  }
  if (typeof value === 'number' && schema.minimum !== undefined && value < schema.minimum) {
    errors.push(`${path}: debe ser al menos ${schema.minimum}`);
  }
  if (Array.isArray(value) && schema.items) {
    value.forEach((item, i) => errors.push(...validateSchema(item, schema.items, `${path}[${i}]`)));
  }
  if (typeOf(value) === 'object' && schema.properties) {
    for (const key of schema.required ?? []) if (!(key in value)) errors.push(`${path}.${key}: falta`);
    for (const [key, item] of Object.entries(value)) {
      if (schema.properties[key]) errors.push(...validateSchema(item, schema.properties[key], `${path}.${key}`));
      else if (schema.additionalProperties === false) errors.push(`${path}.${key}: campo no permitido`);
    }
  }
  return errors;
}

export const BUSINESS_DAYS = { critica: 0, alta: 1, media: 3, baja: 5 };

// Suma días hábiles (lunes a viernes) a una fecha AAAA-MM-DD. Sin festivos en v1.
export function addBusinessDays(isoDate, days) {
  const date = new Date(`${isoDate}T12:00:00Z`);
  let added = 0;
  while (added < days) {
    date.setUTCDate(date.getUTCDate() + 1);
    const day = date.getUTCDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return date.toISOString().slice(0, 10);
}

const PRIVATE_PATTERNS = [
  [/[\w.+-]+@[\w-]+\.[\w.]+/, 'correo electrónico'],
  [/\+?\d[\d\s-]{8,}\d/, 'número de teléfono'],
  [/\$\s?\d|\b(MXN|USD)\b|\bpesos\b/i, 'monto'],
  [/https?:\/\//, 'enlace']
];

// Revisa textos libres; los campos de fecha ISO se excluyen porque parecen números largos.
export function privacyIssues(value, path = '$') {
  if (typeof value === 'string') {
    return PRIVATE_PATTERNS.filter(([re]) => re.test(value)).map(([, label]) => `${path}: contiene ${label}`);
  }
  if (value && typeof value === 'object') {
    return Object.entries(value)
      .filter(([key]) => !['recibido', 'fecha_compromiso'].includes(key))
      .flatMap(([key, item]) => privacyIssues(item, `${path}.${key}`));
  }
  return [];
}

// Reglas de negocio sobre una clasificación (esperada o producida por un modelo).
export function ruleIssues(output, caso, empresa) {
  const issues = [];
  if (output.requiere_aprobacion !== true) issues.push('R1: toda salida requiere aprobación humana');
  if (!output.modelo?.trim() || !output.explicacion?.trim()) issues.push('R2: faltan modelo o explicación');
  if (!empresa.roles.includes(output.responsable_sugerido)) {
    issues.push(`responsable «${output.responsable_sugerido}» no es un rol de ${empresa.nombre}`);
  }
  const sinEstimar = output.alcance.horas_estimadas === null;
  if (sinEstimar) {
    if (output.fecha_compromiso !== '') issues.push('R6: sin horas estimadas no se compromete fecha');
    if (output.preguntas_pendientes.length === 0) issues.push('R8: si no se puede estimar, hay que preguntar lo que falta');
  } else {
    const expected = addBusinessDays(caso.recibido.slice(0, 10), BUSINESS_DAYS[output.urgencia]);
    if (output.fecha_compromiso !== expected) {
      issues.push(`R7: fecha compromiso ${output.fecha_compromiso || '(vacía)'}, por regla debía ser ${expected}`);
    }
  }
  return issues;
}

export function validateDataset({ schema, data }) {
  const report = [];
  const empresas = new Map(data.empresas.map(e => [e.id, e]));
  const ids = new Set();
  for (const caso of data.casos) {
    const issues = [];
    if (ids.has(caso.id)) issues.push('id duplicado');
    ids.add(caso.id);
    const empresa = empresas.get(caso.empresa);
    if (!empresa) issues.push(`empresa desconocida: ${caso.empresa}`);
    if (!['correo', 'formulario'].includes(caso.canal)) issues.push(`canal desconocido: ${caso.canal}`);
    if (Number.isNaN(Date.parse(caso.recibido))) issues.push('fecha de recepción inválida');
    issues.push(...validateSchema(caso.esperado, schema, `${caso.id}.esperado`));
    if (empresa && issues.length === 0) issues.push(...ruleIssues(caso.esperado, caso, empresa));
    issues.push(...privacyIssues(caso, caso.id));
    report.push({ id: caso.id, issues });
  }
  return report;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const report = validateDataset(await loadData());
  for (const { id, issues } of report) {
    console.log(`${issues.length ? '✗' : '✓'} ${id}`);
    for (const issue of issues) console.log(`    ${issue}`);
  }
  const failed = report.filter(r => r.issues.length).length;
  console.log(`\n${report.length - failed}/${report.length} casos válidos`);
  process.exitCode = failed ? 1 : 0;
}
