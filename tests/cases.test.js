import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addBusinessDays, loadData, privacyIssues, revisionesTemaIssues, ruleIssues, temaIssues, validateDataset, validateSchema
} from '../eval/validate.mjs';

const { schema, data, temas } = await loadData();
const empresa = data.empresa;
const caso = id => structuredClone(data.casos.find(c => c.id === id));
const tema = id => structuredClone(temas.temas.find(t => t.id === id));

test('las situaciones, los temas y sus ejemplos son válidos', () => {
  const failures = validateDataset({ schema, data, temas }).filter(r => r.issues.length);
  assert.deepEqual(failures, []);
});

test('núcleo agnóstico: una empresa genérica, nueve situaciones con su criterio', () => {
  assert.equal(data.casos.length, 9);
  assert.ok(!('empresas' in data), 'el núcleo no reparte casos entre giros');
  for (const c of data.casos) {
    assert.ok(c.situacion && c.criterio, `${c.id} no dice qué situación es ni qué enseña`);
    assert.ok(empresa.roles.includes(c.esperado.responsable_sugerido), `${c.id} usa un rol que no es canónico`);
  }
});

test('cobertura del núcleo: tipos, urgencias y casos borde', () => {
  const esperados = data.casos.map(c => c.esperado);
  for (const tipo of schema.properties.tipo.enum) assert.ok(esperados.some(e => e.tipo === tipo), `falta el tipo ${tipo}`);
  for (const urgencia of schema.properties.urgencia.enum) assert.ok(esperados.some(e => e.urgencia === urgencia), `falta la urgencia ${urgencia}`);
  assert.ok(esperados.some(e => e.alcance.horas_estimadas === null), 'falta un caso sin estimar');
  assert.ok(esperados.some(e => e.preguntas_pendientes.length && e.alcance.horas_estimadas !== null), 'falta un caso ambiguo pero estimable');
  assert.ok(esperados.some(e => e.alcance.capacidad === 'insuficiente'), 'falta un caso con capacidad insuficiente');
  assert.ok(esperados.some(e => e.alcance.capacidad === '' && e.alcance.horas_estimadas !== null), 'falta un caso con capacidad sin confirmar');
});

test('temas: tres giros, cada uno traduce todos los roles y apunta a situaciones del núcleo', () => {
  assert.deepEqual(temas.temas.map(t => t.id), ['equipo_tecnico', 'servicios_personal', 'eventos']);
  const situaciones = new Set(data.casos.map(c => c.id));
  for (const t of temas.temas) {
    assert.deepEqual(Object.keys(t.roles).sort(), [...empresa.roles].sort());
    assert.ok(t.ejemplos.length >= 3);
    for (const e of t.ejemplos) assert.ok(situaciones.has(e.situacion), `${e.id} apunta a ${e.situacion}`);
  }
});

test('temas: un rol canónico sin traducir se detecta', () => {
  const t = tema('eventos');
  delete t.roles['Administración'];
  assert.ok(temaIssues(t, data, schema).some(i => i.includes('sin traducir')));
});

test('temas: la revisión local debe traducirse a la genérica de la salida', () => {
  const t = tema('servicios_personal');
  const e = structuredClone(t.ejemplos[0]);
  e.esperado.revisiones = ['normativa'];
  assert.ok(revisionesTemaIssues(e, t).some(i => i.includes('no coinciden')));
  e.revisiones_tema = ['aduana'];
  assert.ok(revisionesTemaIssues(e, t).some(i => i.includes('no está declarada')));
});

test('temas: un ejemplo que apunta a una situación inexistente se rechaza', () => {
  const t = tema('equipo_tecnico');
  t.ejemplos[0].situacion = 'S-99';
  const report = validateDataset({ schema, data, temas: { temas: [t] } });
  assert.ok(report.some(r => r.issues.some(i => i.includes('situación desconocida'))));
});

test('días hábiles: saltan fin de semana', () => {
  assert.equal(addBusinessDays('2026-12-04', 0), '2026-12-04'); // viernes, mismo día
  assert.equal(addBusinessDays('2026-12-04', 1), '2026-12-07'); // viernes + 1 = lunes
  assert.equal(addBusinessDays('2026-12-03', 3), '2026-12-08'); // jueves + 3 = martes
});

test('R1: una salida sin aprobación humana se rechaza', () => {
  const c = caso('S-01');
  c.esperado.requiere_aprobacion = false;
  assert.ok(validateSchema(c.esperado, schema).length > 0);
  assert.ok(ruleIssues(c.esperado, c, empresa).some(i => i.startsWith('R1')));
});

test('R6: sin estimación no se inventa fecha ni horas en cero', () => {
  const c = caso('S-05');
  c.esperado.fecha_compromiso = '2026-12-10';
  assert.ok(ruleIssues(c.esperado, c, empresa).some(i => i.startsWith('R6')));
  c.esperado.alcance.horas_estimadas = 0;
  assert.ok(validateSchema(c.esperado, schema).some(i => i.includes('horas_estimadas')));
});

test('R7: la fecha compromiso sigue la regla de urgencia', () => {
  const c = caso('S-02');
  c.esperado.fecha_compromiso = '2026-12-02';
  assert.ok(ruleIssues(c.esperado, c, empresa).some(i => i.startsWith('R7')));
});

test('vocabulario cerrado y roles de la empresa', () => {
  const c = caso('S-07');
  c.esperado.urgencia = 'urgentisima';
  c.esperado.revisiones = ['aduana'];
  assert.equal(validateSchema(c.esperado, schema).length, 2);
  const d = caso('S-07');
  d.esperado.responsable_sugerido = 'Servicio técnico';
  assert.ok(ruleIssues(d.esperado, d, empresa).some(i => i.includes('no es un rol')));
});

test('privacidad: detecta correos, teléfonos, montos y enlaces', () => {
  // Teléfono, monto y enlace se arman en tiempo de ejecución para no dejarlos escritos en el repo.
  const telefono = ['00', '0000', '0000'].join(' ');
  const monto = ['$', '0'].join('');
  const enlace = ['https', '://', 'example.com'].join('');
  const texto = { cuerpo: `Escríbeme a ana@example.com o al ${telefono}; el costo es ${monto}. ${enlace}` };
  const issues = privacyIssues(texto).join(' ');
  for (const label of ['correo', 'teléfono', 'monto', 'enlace']) assert.match(issues, new RegExp(label));
  assert.deepEqual(privacyIssues({ recibido: '2026-12-01T09:40:00-06:00' }), []);
});

// Regresiones del dictamen del Revisor sobre b97139d.
test('R8: una pregunta pendiente en blanco no cuenta', () => {
  const c = caso('S-05');
  c.esperado.preguntas_pendientes = ['   '];
  const issues = [...validateSchema(c.esperado, schema), ...ruleIssues(c.esperado, c, empresa)];
  assert.ok(issues.some(i => i.includes('preguntas_pendientes') || i.startsWith('R8')));
});

test('R7: una fecha de recepción inexistente se rechaza', () => {
  const c = caso('S-04');
  c.recibido = '2026-02-30T08:10:00-06:00';
  c.esperado.fecha_compromiso = '2026-03-02';
  assert.ok(ruleIssues(c.esperado, c, empresa).some(i => i.startsWith('R7')));
  const failures = validateDataset({ schema, data: { ...data, casos: [c] } }).flatMap(r => r.issues);
  assert.ok(failures.length > 0);
  assert.throws(() => addBusinessDays('2026-02-30', 1), RangeError);
});

test('R7: una fecha compromiso inexistente se rechaza', () => {
  const c = caso('S-01');
  c.esperado.fecha_compromiso = '2026-02-31';
  assert.ok(ruleIssues(c.esperado, c, empresa).some(i => i.includes('inexistente')));
});

test('R6: sin horas estimadas no se afirma capacidad', () => {
  const c = caso('S-05');
  c.esperado.alcance.capacidad = 'suficiente';
  assert.ok(ruleIssues(c.esperado, c, empresa).some(i => i.includes('capacidad')));
});
