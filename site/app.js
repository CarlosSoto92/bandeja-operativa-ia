// Página pública de la Bandeja operativa (ciclo 1). Sin dependencias.
// Usa el mismo módulo de reglas que el validador de línea de comandos y las pruebas.
import { BUSINESS_DAYS, addBusinessDays, privacyIssues, ruleIssues, validateDataset, validateSchema } from './eval/rules.mjs';

const TIPOS = {
  solicitud_cotizacion: 'Solicitud de cotización',
  incidente: 'Incidente',
  consulta: 'Consulta',
  documentacion: 'Documentación',
  cambio_alcance: 'Cambio de alcance'
};
const URGENCIAS = { critica: 'Crítica', alta: 'Alta', media: 'Media', baja: 'Baja' };
const BANDERAS = {
  comercio_exterior: 'Comercio exterior',
  seguridad_industrial: 'Seguridad industrial',
  repse: 'REPSE',
  proteccion_civil: 'Protección civil',
  datos_personales: 'Datos personales'
};
const GIROS = { instrumentacion: 'Instrumentación científica', personal_repse: 'Personal especializado', eventos: 'Eventos corporativos' };
const CAPACIDAD = { suficiente: 'Suficiente', insuficiente: 'Insuficiente', '': 'Sin determinar' };

// Errores que se pueden provocar a propósito para ver al validador trabajar.
// El teléfono se arma al correr para que el código fuente no contenga uno.
const MUTACIONES = [
  { id: 'aprobacion', label: 'Quitar la aprobación humana', apply: o => { o.requiere_aprobacion = false; } },
  { id: 'sin-horas', label: 'Prometer fecha sin haber estimado horas', apply: (o, c) => {
    o.alcance.horas_estimadas = null;
    if (!o.fecha_compromiso) o.fecha_compromiso = c.recibido.slice(0, 10);
  } },
  { id: 'fecha', label: 'Comprometer una fecha que no sale de la regla', apply: (o, c) => {
    if (o.alcance.horas_estimadas === null) o.alcance.horas_estimadas = 2;
    o.fecha_compromiso = addBusinessDays(c.recibido.slice(0, 10), BUSINESS_DAYS[o.urgencia] + 4);
  } },
  { id: 'inexistente', label: 'Poner una fecha que no existe (30 de febrero)', apply: o => { o.fecha_compromiso = ['2027', '02', '30'].join('-'); } },
  { id: 'pregunta', label: 'Dejar una pregunta pendiente en blanco', apply: o => { o.preguntas_pendientes.push('   '); } },
  { id: 'rol', label: 'Asignar a un rol que la empresa no tiene', apply: o => { o.responsable_sugerido = 'Dirección general'; } },
  { id: 'telefono', label: 'Meter un teléfono en el borrador', apply: o => {
    o.borrador_respuesta += ` Llámenos al ${['55', '0000', '0000'].join(' ')}.`;
  } },
  { id: 'vocabulario', label: 'Inventar una urgencia fuera del vocabulario', apply: o => { o.urgencia = 'urgentisima'; } }
];

const $ = sel => document.querySelector(sel);
const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const child of children.flat()) if (child != null && child !== false) node.append(child);
  return node;
};

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function fecha(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
}
const hora = recibido => recibido.slice(11, 16);

let state = { schema: null, data: null, giro: 'todos', id: null, mutacion: '' };

async function init() {
  const [schema, data] = await Promise.all(['eval/schema.json', 'data/cases.json'].map(p => fetch(p).then(r => r.json())));
  state = { ...state, schema, data, id: decodeURIComponent(location.hash.slice(1)) || data.casos[0].id };
  if (!data.casos.some(c => c.id === state.id)) state.id = data.casos[0].id;
  renderStats();
  renderTabs();
  renderList();
  renderDetail();
}

function renderStats() {
  const { data, schema } = state;
  const report = validateDataset({ schema, data });
  const ok = report.filter(r => !r.issues.length).length;
  const casos = data.casos.map(c => c.esperado);
  const items = [
    [data.casos.length, 'solicitudes'],
    [data.empresas.length, 'giros'],
    [casos.filter(e => e.urgencia === 'critica').length, 'críticas, para hoy'],
    [casos.filter(e => e.alcance.horas_estimadas === null).length, 'sin estimar: se pregunta'],
    [`${ok}/${report.length}`, 'pasan el validador']
  ];
  $('#stats').replaceChildren(...items.map(([n, t]) => el('div', {}, el('dt', {}, String(n)), el('dd', {}, t))));
}

function renderTabs() {
  const giros = [['todos', 'Todos'], ...state.data.empresas.map(e => [e.giro, GIROS[e.giro] ?? e.giro])];
  $('#tabs').replaceChildren(...giros.map(([giro, label]) => el('button', {
    role: 'tab',
    'aria-selected': String(state.giro === giro),
    class: 'tab',
    onclick: () => {
      state.giro = giro;
      const visibles = casosVisibles();
      if (!visibles.some(c => c.id === state.id)) state.id = visibles[0].id;
      state.mutacion = '';
      renderTabs(); renderList(); renderDetail();
    }
  }, label)));
}

const empresaDe = caso => state.data.empresas.find(e => e.id === caso.empresa);
const casosVisibles = () => state.data.casos.filter(c => state.giro === 'todos' || empresaDe(c).giro === state.giro);

function renderList() {
  $('#list').replaceChildren(...casosVisibles().map(caso => {
    const e = caso.esperado;
    return el('li', {}, el('button', {
      class: `item${caso.id === state.id ? ' active' : ''}`,
      'aria-current': caso.id === state.id ? 'true' : 'false',
      onclick: () => {
        state.id = caso.id; state.mutacion = '';
        try { history.replaceState(null, '', `#${caso.id}`); } catch { /* marco aislado: sin enlace por caso */ }
        renderList(); renderDetail();
        if (matchMedia('(max-width: 860px)').matches) $('#detail').scrollIntoView({ behavior: 'smooth' });
      }
    },
    el('span', { class: 'item-top' },
      el('span', { class: 'id' }, caso.id),
      el('span', { class: `urg urg-${e.urgencia}` }, URGENCIAS[e.urgencia])),
    el('span', { class: 'subject' }, caso.asunto),
    el('span', { class: 'meta' }, `${empresaDe(caso).nombre} · ${TIPOS[e.tipo]}`)));
  }));
}

function field(label, ...value) {
  return el('div', { class: 'field' }, el('dt', {}, label), el('dd', {}, ...value));
}

function fechaCompromiso(caso, e) {
  if (e.alcance.horas_estimadas === null) {
    return el('span', {}, el('b', {}, 'Sin fecha.'), ' No se pudo estimar el trabajo, así que no se promete fecha (R6) y la respuesta pregunta lo que falta (R8).');
  }
  const dias = BUSINESS_DAYS[e.urgencia];
  const regla = dias === 0 ? 'crítica = mismo día' : `${e.urgencia} = ${dias} día${dias > 1 ? 's' : ''} hábil${dias > 1 ? 'es' : ''}`;
  return el('span', {}, el('b', {}, fecha(e.fecha_compromiso)), el('small', { class: 'calc' }, ` · recibido el ${fecha(caso.recibido.slice(0, 10))}, ${regla} (R7)`));
}

function renderDetail() {
  const caso = state.data.casos.find(c => c.id === state.id);
  const empresa = empresaDe(caso);
  const e = caso.esperado;

  const entrada = el('section', { class: 'step' },
    el('h3', {}, el('span', { class: 'n' }, '1'), 'Entrada'),
    el('div', { class: 'mail' },
      el('p', { class: 'mail-meta' }, `${caso.canal === 'correo' ? 'Correo' : 'Formulario'} · ${fecha(caso.recibido.slice(0, 10))}, ${hora(caso.recibido)} h · para ${empresa.nombre}`),
      el('p', { class: 'mail-from' }, caso.remitente),
      el('p', { class: 'mail-subject' }, caso.asunto),
      el('p', { class: 'mail-body' }, caso.cuerpo)),
    el('p', { class: 'company' }, el('b', {}, `${empresa.nombre}. `), empresa.descripcion));

  const viabilidad = el('section', { class: 'step' },
    el('h3', {}, el('span', { class: 'n' }, '2'), 'Viabilidad'),
    el('dl', { class: 'fields' },
      field('Tipo', TIPOS[e.tipo]),
      field('Urgencia', el('span', { class: `urg urg-${e.urgencia}` }, URGENCIAS[e.urgencia])),
      field('Verificación normativa', e.verificacion_normativa.length
        ? e.verificacion_normativa.map(b => el('span', { class: 'flag' }, BANDERAS[b]))
        : el('span', { class: 'muted' }, 'Ninguna')),
      field('Alcance', e.alcance.resumen),
      field('Recursos', el('ul', { class: 'plain' }, e.alcance.recursos.map(r => el('li', {}, r)))),
      field('Capacidad', el('span', { class: `cap cap-${e.alcance.capacidad || 'vacia'}` }, CAPACIDAD[e.alcance.capacidad])),
      field('Horas estimadas', e.alcance.horas_estimadas === null ? el('span', { class: 'muted' }, 'Sin estimar (vacío, no cero)') : `${e.alcance.horas_estimadas} h`)));

  const asignacion = el('section', { class: 'step' },
    el('h3', {}, el('span', { class: 'n' }, '3'), 'Asignación'),
    el('dl', { class: 'fields' },
      field('Responsable', e.responsable_sugerido, el('small', { class: 'muted' }, ' · un rol, no una persona')),
      field('Fecha compromiso', fechaCompromiso(caso, e))));

  const compromiso = el('section', { class: 'step' },
    el('h3', {}, el('span', { class: 'n' }, '4'), 'Compromiso'),
    el('div', { class: 'draft' },
      el('p', { class: 'draft-label' }, 'Borrador de respuesta'),
      el('p', {}, e.borrador_respuesta),
      e.preguntas_pendientes.length ? el('div', { class: 'questions' },
        el('p', { class: 'draft-label' }, 'Preguntas pendientes'),
        el('ul', {}, e.preguntas_pendientes.map(p => el('li', {}, p)))) : null,
      el('p', { class: 'approval' }, el('b', {}, 'Requiere aprobación humana.'), ' Esta respuesta no sale hasta que una persona la apruebe o la corrija (R1).')),
    el('div', { class: 'why' }, el('p', { class: 'draft-label' }, 'Por qué se clasificó así'), el('p', {}, e.explicacion),
      el('p', { class: 'muted small' }, `Clasificó: ${e.modelo === 'humano' ? 'una persona (referencia escrita a mano)' : e.modelo} (R2)`)));

  $('#detail').replaceChildren(
    el('header', { class: 'detail-head' },
      el('p', { class: 'id' }, `${caso.id} · ${GIROS[empresa.giro] ?? empresa.giro}`),
      el('h2', {}, caso.asunto)),
    entrada, viabilidad, asignacion, compromiso, renderValidator(caso, empresa));
}

// Corre el validador sobre la clasificación (o sobre una copia con un error provocado).
function renderValidator(caso, empresa) {
  const mut = MUTACIONES.find(m => m.id === state.mutacion);
  const output = structuredClone(caso.esperado);
  if (mut) mut.apply(output, caso);

  const schemaIssues = validateSchema(output, state.schema, 'salida');
  const issues = [
    ...schemaIssues,
    ...(schemaIssues.length ? [] : ruleIssues(output, caso, empresa)),
    ...privacyIssues(output, 'salida')
  ];

  const select = el('select', {
    id: 'mutacion',
    onchange: ev => { state.mutacion = ev.target.value; renderDetail(); document.getElementById('mutacion')?.focus(); }
  }, el('option', { value: '' }, 'Sin errores: la clasificación tal como está'),
  MUTACIONES.map(m => el('option', { value: m.id }, m.label)));
  select.value = state.mutacion;

  const verdict = issues.length
    ? el('div', { class: 'verdict bad' }, el('p', {}, el('b', {}, `El validador la detiene: ${issues.length} problema${issues.length > 1 ? 's' : ''}.`)),
      el('ul', {}, issues.map(i => el('li', {}, i))))
    : el('div', { class: 'verdict good' }, el('p', {}, el('b', {}, 'Pasa el validador.'),
      ' Formato y vocabulario, rol de la empresa, fecha real y regla de días hábiles, aprobación humana, explicación, preguntas y privacidad.'));

  return el('section', { class: 'step validator' },
    el('h3', {}, el('span', { class: 'n' }, '✓'), 'Validador'),
    el('label', { for: 'mutacion', class: 'small' }, 'Pon a prueba el validador: provoca un error y mira qué pasa'),
    select, verdict,
    el('p', { class: 'muted small' }, 'Es el mismo código que corre en las pruebas del repositorio (eval/rules.mjs), ejecutado en tu navegador.'));
}

init().catch(err => {
  $('#detail').replaceChildren(el('p', { class: 'verdict bad' }, `No se pudieron cargar los casos: ${err.message}`));
});
