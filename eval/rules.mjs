// Reglas puras de la Bandeja operativa (ciclo 1). Sin dependencias de Node: las usan el
// validador de línea de comandos, las pruebas y la página pública (site/).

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
    if (schema.minLength && value.trim().length < schema.minLength) errors.push(`${path}: texto vacío o demasiado corto`);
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

// Fecha de calendario real en formato AAAA-MM-DD (rechaza, por ejemplo, el 30 de febrero).
export function isCalendarDate(isoDate) {
  if (typeof isoDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const date = new Date(`${isoDate}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === isoDate;
}

// Recepción con fecha real, hora y zona horaria explícita.
export function isReceivedTimestamp(value) {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/.test(value)
    && isCalendarDate(value.slice(0, 10))
    && !Number.isNaN(Date.parse(value));
}

// Suma días hábiles (lunes a viernes) a una fecha AAAA-MM-DD. Sin festivos en v1.
export function addBusinessDays(isoDate, days) {
  if (!isCalendarDate(isoDate)) throw new RangeError(`fecha inexistente: ${isoDate}`);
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
  const preguntas = output.preguntas_pendientes.filter(p => p.trim());
  if (preguntas.length !== output.preguntas_pendientes.length) issues.push('R8: hay preguntas pendientes en blanco');
  if (!isReceivedTimestamp(caso.recibido)) {
    issues.push(`R7: fecha de recepción inválida o inexistente: ${caso.recibido}`);
    return issues;
  }
  if (output.fecha_compromiso !== '' && !isCalendarDate(output.fecha_compromiso)) {
    issues.push(`R7: fecha compromiso inexistente: ${output.fecha_compromiso}`);
  }
  const sinEstimar = output.alcance.horas_estimadas === null;
  if (sinEstimar) {
    if (output.fecha_compromiso !== '') issues.push('R6: sin horas estimadas no se compromete fecha');
    if (output.alcance.capacidad !== '') issues.push('R6: sin horas estimadas no se afirma capacidad');
    if (preguntas.length === 0) issues.push('R8: si no se puede estimar, hay que preguntar lo que falta');
  } else {
    const expected = addBusinessDays(caso.recibido.slice(0, 10), BUSINESS_DAYS[output.urgencia]);
    if (output.fecha_compromiso !== expected) {
      issues.push(`R7: fecha compromiso ${output.fecha_compromiso || '(vacía)'}, por regla debía ser ${expected}`);
    }
  }
  return issues;
}

// Revisa un caso (del núcleo o de un tema) contra el esquema, las reglas y la privacidad.
function caseIssues(caso, schema, empresa) {
  const issues = [];
  if (!['correo', 'formulario'].includes(caso.canal)) issues.push(`canal desconocido: ${caso.canal}`);
  if (!isReceivedTimestamp(caso.recibido)) issues.push(`fecha de recepción inválida o inexistente: ${caso.recibido}`);
  issues.push(...validateSchema(caso.esperado, schema, `${caso.id}.esperado`));
  if (issues.length === 0) issues.push(...ruleIssues(caso.esperado, caso, empresa));
  issues.push(...privacyIssues(caso, caso.id));
  return issues;
}

// Un tema traduce cada rol canónico a un rol local y cada revisión local a una categoría genérica.
export function temaIssues(tema, data, schema) {
  const issues = [];
  const canonicos = data.empresa.roles;
  const faltan = canonicos.filter(r => !tema.roles?.[r]?.trim());
  if (faltan.length) issues.push(`roles canónicos sin traducir: ${faltan.join(', ')}`);
  const sobran = Object.keys(tema.roles ?? {}).filter(r => !canonicos.includes(r));
  if (sobran.length) issues.push(`roles que no son canónicos: ${sobran.join(', ')}`);
  const categorias = schema.properties.revisiones.items.enum;
  for (const [id, rev] of Object.entries(tema.revisiones ?? {})) {
    if (!categorias.includes(rev.categoria)) issues.push(`revisión ${id}: categoría «${rev.categoria}» no existe`);
  }
  return issues;
}

// Las revisiones locales de un ejemplo deben traducirse exactamente a las genéricas de su salida.
export function revisionesTemaIssues(ejemplo, tema) {
  const issues = [];
  const traducidas = new Set();
  for (const id of ejemplo.revisiones_tema ?? []) {
    const rev = tema.revisiones?.[id];
    if (!rev) issues.push(`revisión «${id}» no está declarada en el tema ${tema.nombre}`);
    else traducidas.add(rev.categoria);
  }
  const genericas = new Set(ejemplo.esperado.revisiones ?? []);
  const iguales = traducidas.size === genericas.size && [...traducidas].every(c => genericas.has(c));
  if (!iguales) issues.push(`revisiones del tema (${[...traducidas].join(', ') || 'ninguna'}) no coinciden con las genéricas (${[...genericas].join(', ') || 'ninguna'})`);
  return issues;
}

export function validateDataset({ schema, data, temas = { temas: [] } }) {
  const report = [];
  const ids = new Set();
  const marcarId = (id, issues) => {
    if (ids.has(id)) issues.push('id duplicado');
    ids.add(id);
  };
  const situaciones = new Set(data.casos.map(c => c.id));
  for (const caso of data.casos) {
    const issues = [];
    marcarId(caso.id, issues);
    if (!caso.situacion?.trim() || !caso.criterio?.trim()) issues.push('falta la situación o el criterio que enseña el caso');
    issues.push(...caseIssues(caso, schema, data.empresa));
    report.push({ id: caso.id, issues });
  }
  for (const tema of temas.temas) {
    const propios = temaIssues(tema, data, schema);
    report.push({ id: `tema ${tema.id}`, issues: propios });
    const empresa = { nombre: tema.empresa.nombre, roles: [...new Set(Object.values(tema.roles ?? {}))] };
    for (const ejemplo of tema.ejemplos) {
      const issues = [];
      marcarId(ejemplo.id, issues);
      if (!situaciones.has(ejemplo.situacion)) issues.push(`situación desconocida: ${ejemplo.situacion}`);
      issues.push(...caseIssues(ejemplo, schema, empresa));
      if (issues.length === 0) issues.push(...revisionesTemaIssues(ejemplo, tema));
      report.push({ id: ejemplo.id, issues });
    }
  }
  return report;
}
