import test from 'node:test';
import assert from 'node:assert/strict';
import { addBusinessDays, loadData, privacyIssues, ruleIssues, validateDataset, validateSchema } from '../eval/validate.mjs';

const { schema, data } = await loadData();
const empresa = id => data.empresas.find(e => e.id === id);
const caso = id => structuredClone(data.casos.find(c => c.id === id));

test('los 9 casos esperados son válidos', () => {
  const failures = validateDataset({ schema, data }).filter(r => r.issues.length);
  assert.deepEqual(failures, []);
});

test('cobertura: tres giros, tres casos por giro', () => {
  const porGiro = {};
  for (const c of data.casos) {
    const giro = empresa(c.empresa).giro;
    porGiro[giro] = (porGiro[giro] ?? 0) + 1;
  }
  assert.deepEqual(porGiro, { instrumentacion: 3, personal_repse: 3, eventos: 3 });
});

test('cobertura: casos borde presentes', () => {
  const esperados = data.casos.map(c => c.esperado);
  assert.ok(esperados.some(e => e.alcance.horas_estimadas === null), 'falta un caso sin estimar');
  assert.ok(esperados.some(e => e.preguntas_pendientes.length && e.alcance.horas_estimadas !== null), 'falta un caso ambiguo pero estimable');
  assert.ok(esperados.some(e => e.urgencia === 'critica'), 'falta un caso crítico');
  assert.ok(esperados.some(e => e.alcance.capacidad === 'insuficiente'), 'falta un caso con capacidad insuficiente');
  for (const tipo of schema.properties.tipo.enum) {
    assert.ok(esperados.some(e => e.tipo === tipo), `falta el tipo ${tipo}`);
  }
});

test('días hábiles: saltan fin de semana', () => {
  assert.equal(addBusinessDays('2026-12-04', 0), '2026-12-04'); // viernes, mismo día
  assert.equal(addBusinessDays('2026-12-04', 1), '2026-12-07'); // viernes + 1 = lunes
  assert.equal(addBusinessDays('2026-12-03', 3), '2026-12-08'); // jueves + 3 = martes
});

test('R1: una salida sin aprobación humana se rechaza', () => {
  const c = caso('INS-01');
  c.esperado.requiere_aprobacion = false;
  assert.ok(validateSchema(c.esperado, schema).length > 0);
  assert.ok(ruleIssues(c.esperado, c, empresa('vertice')).some(i => i.startsWith('R1')));
});

test('R6: sin estimación no se inventa fecha ni horas en cero', () => {
  const c = caso('INS-03');
  c.esperado.fecha_compromiso = '2026-12-10';
  assert.ok(ruleIssues(c.esperado, c, empresa('vertice')).some(i => i.startsWith('R6')));
  c.esperado.alcance.horas_estimadas = 0;
  assert.ok(validateSchema(c.esperado, schema).some(i => i.includes('horas_estimadas')));
});

test('R7: la fecha compromiso sigue la regla de urgencia', () => {
  const c = caso('REP-01');
  c.esperado.fecha_compromiso = '2026-12-02';
  assert.ok(ruleIssues(c.esperado, c, empresa('nodo')).some(i => i.startsWith('R7')));
});

test('vocabulario cerrado y roles de la empresa', () => {
  const c = caso('EVE-01');
  c.esperado.urgencia = 'urgentisima';
  c.esperado.verificacion_normativa = ['aduana'];
  assert.equal(validateSchema(c.esperado, schema).length, 2);
  const d = caso('EVE-01');
  d.esperado.responsable_sugerido = 'Servicio técnico';
  assert.ok(ruleIssues(d.esperado, d, empresa('marea')).some(i => i.includes('no es un rol')));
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
  const c = caso('INS-03');
  c.esperado.preguntas_pendientes = ['   '];
  const issues = [...validateSchema(c.esperado, schema), ...ruleIssues(c.esperado, c, empresa('vertice'))];
  assert.ok(issues.some(i => i.includes('preguntas_pendientes') || i.startsWith('R8')));
});

test('R7: una fecha de recepción inexistente se rechaza', () => {
  const c = caso('EVE-02');
  c.recibido = '2026-02-30T08:10:00-06:00';
  c.esperado.fecha_compromiso = '2026-03-02';
  assert.ok(ruleIssues(c.esperado, c, empresa('marea')).some(i => i.startsWith('R7')));
  const failures = validateDataset({ schema, data: { ...data, casos: [c] } }).flatMap(r => r.issues);
  assert.ok(failures.length > 0);
  assert.throws(() => addBusinessDays('2026-02-30', 1), RangeError);
});

test('R7: una fecha compromiso inexistente se rechaza', () => {
  const c = caso('INS-01');
  c.esperado.fecha_compromiso = '2026-02-31';
  assert.ok(ruleIssues(c.esperado, c, empresa('vertice')).some(i => i.includes('inexistente')));
});

test('R6: sin horas estimadas no se afirma capacidad', () => {
  const c = caso('INS-03');
  c.esperado.alcance.capacidad = 'suficiente';
  assert.ok(ruleIssues(c.esperado, c, empresa('vertice')).some(i => i.includes('capacidad')));
});
