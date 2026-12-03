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
const FILTROS = [
  ['todas', 'Todas'],
  ['solicitud_cotizacion', 'Cotizaciones'],
  ['incidente', 'Incidentes'],
  ['consulta', 'Consultas'],
  ['documentacion', 'Documentación'],
  ['cambio_alcance', 'Cambios de alcance']
];
const URGENCIAS = { critica: 'Crítica', alta: 'Alta', media: 'Media', baja: 'Baja' };
const REVISIONES = {
  normativa: 'Normativa',
  seguridad: 'Seguridad',
  logistica: 'Logística',
  contractual: 'Contractual',
  datos_personales: 'Datos personales'
};
const CAPACIDAD = { suficiente: 'Suficiente', insuficiente: 'Insuficiente', '': 'Sin determinar' };

// Errores que se pueden provocar a propósito para ver al validador trabajar.
// El teléfono y la fecha inexistente se arman al correr para que el código fuente no los contenga.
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

let state = { schema: null, data: null, temas: null, filtro: 'todas', id: null, tema: null, mutacion: '' };

async function init() {
  const [schema, data, temas] = await Promise.all(
    ['eval/schema.json', 'data/cases.json', 'data/temas.json'].map(p => fetch(p).then(r => r.json())));
  state = { ...state, schema, data, temas, id: decodeURIComponent(location.hash.slice(1)) || data.casos[0].id };
  if (!data.casos.some(c => c.id === state.id)) state.id = data.casos[0].id;
  renderStats();
  renderTabs();
  renderList();
  renderDetail();
  renderTemas();
}

function renderStats() {
  const { data, schema, temas } = state;
  const report = validateDataset({ schema, data, temas });
  const ok = report.filter(r => !r.issues.length).length;
  const casos = data.casos.map(c => c.esperado);
  const items = [
    [data.casos.length, 'situaciones de cualquier operación B2B'],
    [data.empresa.roles.length, 'roles canónicos'],
    [casos.filter(e => e.urgencia === 'critica').length, 'crítica, para hoy'],
    [casos.filter(e => e.alcance.horas_estimadas === null).length, 'sin estimar: se pregunta'],
    [temas.temas.length, 'temas por giro'],
    [`${ok}/${report.length}`, 'pasan el validador']
  ];
  $('#stats').replaceChildren(...items.map(([n, t]) => el('div', {}, el('dt', {}, String(n)), el('dd', {}, t))));
}

function seleccionar(id) {
  state.id = id; state.mutacion = ''; state.tema = null;
  try { history.replaceState(null, '', `#${id}`); } catch { /* marco aislado: sin enlace por caso */ }
  renderList(); renderDetail();
}

function renderTabs() {
  $('#tabs').replaceChildren(...FILTROS.map(([filtro, label]) => el('button', {
    role: 'tab',
    'aria-selected': String(state.filtro === filtro),
    class: 'tab',
    onclick: () => {
      state.filtro = filtro;
      const visibles = casosVisibles();
      renderTabs();
      if (!visibles.some(c => c.id === state.id)) seleccionar(visibles[0].id);
      else renderList();
    }
  }, label)));
}

const casosVisibles = () => state.data.casos.filter(c => state.filtro === 'todas' || c.esperado.tipo === state.filtro);
const ejemplosDe = id => state.temas.temas.flatMap(t => t.ejemplos.filter(e => e.situacion === id).map(e => ({ tema: t, ejemplo: e })));

function renderList() {
  $('#list').replaceChildren(...casosVisibles().map(caso => {
    const e = caso.esperado;
    const temas = ejemplosDe(caso.id).length;
    return el('li', {}, el('button', {
      class: `item${caso.id === state.id ? ' active' : ''}`,
      'aria-current': caso.id === state.id ? 'true' : 'false',
      onclick: () => {
        seleccionar(caso.id);
        if (matchMedia('(max-width: 860px)').matches) $('#detail').scrollIntoView({ behavior: 'smooth' });
      }
    },
    el('span', { class: 'item-top' },
      el('span', { class: 'id' }, caso.id),
      el('span', { class: `urg urg-${e.urgencia}` }, URGENCIAS[e.urgencia])),
    el('span', { class: 'subject' }, caso.situacion),
    el('span', { class: 'meta' }, `${TIPOS[e.tipo]}${temas ? ` · en ${temas} tema${temas > 1 ? 's' : ''}` : ''}`)));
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

const revisionesDe = lista => lista.length
  ? lista.map(r => el('span', { class: 'flag' }, REVISIONES[r] ?? r))
  : el('span', { class: 'muted' }, 'Ninguna');

function renderDetail() {
  const caso = state.data.casos.find(c => c.id === state.id);
  const empresa = state.data.empresa;
  const e = caso.esperado;

  const entrada = el('section', { class: 'step' },
    el('h3', {}, el('span', { class: 'n' }, '1'), 'Entrada'),
    el('div', { class: 'mail' },
      el('p', { class: 'mail-meta' }, `${caso.canal === 'correo' ? 'Correo' : 'Formulario'} · ${fecha(caso.recibido.slice(0, 10))}, ${hora(caso.recibido)} h · para ${empresa.nombre}`),
      el('p', { class: 'mail-from' }, caso.remitente),
      el('p', { class: 'mail-subject' }, caso.asunto),
      el('p', { class: 'mail-body' }, caso.cuerpo)));

  const viabilidad = el('section', { class: 'step' },
    el('h3', {}, el('span', { class: 'n' }, '2'), 'Viabilidad'),
    el('dl', { class: 'fields' },
      field('Tipo', TIPOS[e.tipo]),
      field('Urgencia', el('span', { class: `urg urg-${e.urgencia}` }, URGENCIAS[e.urgencia])),
      field('Revisiones', revisionesDe(e.revisiones)),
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
      el('p', { class: 'id' }, `${caso.id} · ${TIPOS[e.tipo]}`),
      el('h2', {}, caso.situacion),
      el('p', { class: 'lesson' }, el('b', {}, 'Qué enseña: '), caso.criterio)),
    entrada, viabilidad, asignacion, compromiso, renderEnGiro(caso), renderValidator(caso, empresa));
}

// La misma situación vista con el vocabulario de un giro (segunda capa).
function renderEnGiro(caso) {
  const ejemplos = ejemplosDe(caso.id);
  const head = el('h3', {}, el('span', { class: 'n' }, '↻'), 'Así se ve en un giro');
  if (!ejemplos.length) {
    return el('section', { class: 'step giro' }, head,
      el('p', { class: 'muted' }, 'Esta situación todavía no tiene ejemplo por tema. En la siguiente etapa cada tema traducirá las nueve situaciones.'));
  }
  const actual = ejemplos.find(x => x.tema.id === state.tema) ?? ejemplos[0];
  const { tema, ejemplo } = actual;
  const x = ejemplo.esperado;
  const candidatos = Object.entries(tema.roles).filter(([, local]) => local === x.responsable_sugerido).map(([c]) => c);
  // Si el tema junta dos roles canónicos en uno local, se muestra el de la situación del núcleo.
  const canonico = candidatos.includes(caso.esperado.responsable_sugerido) ? [caso.esperado.responsable_sugerido] : candidatos;
  return el('section', { class: 'step giro' }, head,
    el('p', { class: 'muted small' }, 'Misma situación y mismas reglas; cambian las palabras, los roles y las revisiones propias del giro.'),
    el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Tema' }, ejemplos.map(({ tema: t }) => el('button', {
      role: 'tab', class: 'tab', 'aria-selected': String(t.id === tema.id),
      onclick: () => { state.tema = t.id; renderDetail(); }
    }, t.nombre))),
    el('div', { class: 'mail' },
      el('p', { class: 'mail-meta' }, `${ejemplo.id} · para ${tema.empresa.nombre}`),
      el('p', { class: 'mail-subject' }, ejemplo.asunto),
      el('p', { class: 'mail-body' }, ejemplo.cuerpo)),
    el('dl', { class: 'fields' },
      field('Urgencia', el('span', { class: `urg urg-${x.urgencia}` }, URGENCIAS[x.urgencia])),
      field('Responsable', x.responsable_sugerido, canonico.length ? el('small', { class: 'muted' }, ` · rol canónico: ${canonico.join(' o ')}`) : null),
      field('Revisiones del giro', ejemplo.revisiones_tema.length
        ? ejemplo.revisiones_tema.map(id => el('span', { class: 'flag' }, `${tema.revisiones[id].etiqueta} → ${REVISIONES[tema.revisiones[id].categoria]}`))
        : el('span', { class: 'muted' }, 'Ninguna')),
      field('Fecha compromiso', x.fecha_compromiso ? fecha(x.fecha_compromiso) : el('span', { class: 'muted' }, 'Sin fecha: se pregunta lo que falta')),
      field('Borrador', x.borrador_respuesta)));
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

// Tabla de traducción: roles canónicos del núcleo y su nombre en cada tema.
function renderTemas() {
  const { data, temas } = state;
  const head = el('tr', {}, el('th', {}, 'Rol canónico'), temas.temas.map(t => el('th', {}, t.nombre)));
  const rows = data.empresa.roles.map(rol => el('tr', {}, el('td', {}, el('b', {}, rol)), temas.temas.map(t => el('td', {}, t.roles[rol]))));
  const revs = el('tr', {}, el('td', {}, el('b', {}, 'Revisiones propias')), temas.temas.map(t => el('td', {},
    Object.values(t.revisiones).map(r => el('span', { class: 'flag' }, `${r.etiqueta} → ${REVISIONES[r.categoria]}`)))));
  $('#temas-tabla').replaceChildren(el('thead', {}, head), el('tbody', {}, rows, revs));
}

init().catch(err => {
  $('#detail').replaceChildren(el('p', { class: 'verdict bad' }, `No se pudieron cargar los casos: ${err.message}`));
});
