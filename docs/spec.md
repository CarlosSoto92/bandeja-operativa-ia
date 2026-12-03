# Especificación · Bandeja operativa con IA (v0.3, borrador)

- **Fecha:** 2026-12-02
- **Autoridad:** el autor del portafolio (aprueba alcance y merge)
- **Estado:** borrador · ciclo 1 (especificación y casos ficticios)
- **Cambios frente a v0.2:** núcleo agnóstico al giro (empresa genérica, roles canónicos, nueve
  situaciones y revisiones genéricas) y los giros como temas en una segunda capa.

## 1. Para quién es

- **Reclutador o jefe de operaciones:** en dos minutos debe ver que el autor entiende el ciclo de una
  operación, tiene criterio sobre cuándo decide una persona y sabe ponerlo a funcionar.
- **El propio autor:** la usará en su propia operación y su consultoría a partir del ciclo 5
  (datos privados, fuera de este repositorio).

## 2. Dos capas: núcleo agnóstico y temas

Toda operación B2B vive el mismo ciclo: llega una solicitud, se decide si se puede, se asigna, se
compromete una respuesta y se le da seguimiento. La bandeja trabaja en dos capas
([decisión del 2026-12-02](decisiones/2026-12-02-nucleo-agnostico.md)):

1. **Núcleo agnóstico** ([`data/cases.json`](../data/cases.json)). Una empresa B2B genérica y
   ficticia, *Norte Proyectos y Servicios*, con seis **roles canónicos**: Comercial, Atención a
   clientes, Proyectos y operación, Servicio y soporte, Compras y proveedores, y Administración.
   Nueve **situaciones** que cualquier operación reconoce; cada una dice qué criterio enseña.
2. **Temas** ([`data/temas.json`](../data/temas.json)). Una segunda capa opcional que traduce el
   núcleo al vocabulario de un giro: nombres locales de los roles, revisiones propias del giro y
   ejemplos que corresponden a situaciones del núcleo. La situación no cambia; cambian las palabras.

| Tema | Empresa ficticia | Revisiones propias → categoría genérica |
| --- | --- | --- |
| `equipo_tecnico` | Vértice Instrumentos | comercio exterior → `logistica` |
| `servicios_personal` | Nodo Servicios de Personal | registro de servicios especializados → `normativa`; seguridad e higiene → `seguridad` |
| `eventos` | Marea Eventos Corporativos | protección civil → `seguridad`; datos personales → `datos_personales` |

Los temas se inspiran en giros donde el autor ha operado. Ningún dato corresponde a una empresa real.
Agregar un giro es agregar un tema: no cambia el núcleo, el esquema ni las reglas.

## 3. Historias de usuario

1. **Registrar una solicitud** que llega por correo o formulario, sin capturarla a mano.
2. **Clasificarla** por tipo, urgencia y revisiones especializadas, con una explicación breve.
3. **Asignarla** con responsable, fecha compromiso y recursos estimados.
4. **Aprobar o corregir** el borrador de respuesta antes de enviarlo.
5. **Recibir recordatorios** de lo que vence y de los incidentes abiertos.
6. **Ver el tablero semanal** de cumplidos, vencidos y tiempo de primera respuesta.

## 4. Vocabulario cerrado

- **tipo:** `solicitud_cotizacion`, `incidente`, `consulta`, `documentacion`, `cambio_alcance`.
- **urgencia:** `critica` (mismo día), `alta` (1 día hábil), `media` (3 días hábiles), `baja` (5 días hábiles).
- **revisiones** (lista, puede ir vacía): `normativa`, `seguridad`, `logistica`, `contractual`,
  `datos_personales`. Cada tema declara sus revisiones locales y la categoría genérica de cada una.
- **responsable_sugerido:** uno de los roles canónicos en el núcleo, o su traducción en un tema.
- **capacidad:** `suficiente`, `insuficiente` o vacío si no se puede saber.

El detalle de cada criterio está en [criterios.md](criterios.md).

## 5. Salida del paso de IA

La define [`eval/schema.json`](../eval/schema.json). Cada clasificación incluye tipo, urgencia,
revisiones, alcance (resumen, recursos, capacidad y horas estimadas), responsable
sugerido, fecha compromiso, borrador de respuesta, preguntas pendientes, explicación, modelo y
`requiere_aprobacion: true`.

## 6. Requisitos

| ID | Requisito |
| --- | --- |
| R1 | Ninguna respuesta sale sin aprobación humana explícita: `requiere_aprobacion` siempre es `true`. |
| R2 | Cada clasificación guarda su explicación y el modelo usado. |
| R3 | Las correcciones de la persona quedan registradas junto a la propuesta original. |
| R4 | El flujo funciona con datos ficticios en el repositorio y con datos privados en el servidor, sin cambiar el diseño. |
| R5 | Las credenciales se inyectan desde un gestor de secretos; nunca viven en el repositorio ni en el flujo exportado. |
| R6 | Lo que no se mide queda vacío, no en cero: `horas_estimadas: null`, `fecha_compromiso: ""`, `capacidad: ""`. Sin horas estimadas no se compromete fecha ni se afirma capacidad. |
| R7 | La fecha compromiso se calcula desde la recepción con la regla de urgencia (días hábiles, lunes a viernes; los días festivos quedan fuera de v1). |
| R8 | Si falta información para estimar, la salida lo dice en `preguntas_pendientes` y no inventa una fecha. |

## 7. Fuera de alcance en v1

- Integraciones con un CRM o ERP específico.
- Envío automático sin aprobación.
- Exponer el servidor a internet para la demo. La demo pública es estática con corridas grabadas.
- Días festivos en el cálculo de fechas.

## 8. Criterio de aceptación de v1

- Tres casos ficticios recorren el flujo completo y quedan grabados.
- Un revisor independiente reproduce la evaluación desde el repositorio.
- Un reclutador entiende el recorrido en dos minutos (prueba con una persona real).

## 9. Ciclo 1 · lo que entrega este ciclo

- [`data/cases.json`](../data/cases.json): núcleo con 9 situaciones genéricas y su clasificación esperada escrita a mano.
- [`data/temas.json`](../data/temas.json): 3 temas con la traducción de roles y revisiones, y 3 ejemplos cada uno.
- [`eval/schema.json`](../eval/schema.json) y [`eval/validate.mjs`](../eval/validate.mjs): esquema y validador determinista.
- `npm test` y `npm run validate`, también en CI.
- **Qué comprueba el validador:** formato, vocabulario, roles, fechas reales y la regla de días hábiles,
  que toda salida lleve `requiere_aprobacion: true`, que no haya preguntas en blanco y las reglas R6 a R8.
  En los temas, además: que traduzcan los seis roles canónicos, que cada ejemplo apunte a una
  situación del núcleo y que sus revisiones locales se traduzcan exactamente a las genéricas.
  **Qué revisa la persona:** que la clasificación tenga sentido, que el borrador no prometa lo que
  depende de una pregunta abierta y que las revisiones marcadas sean las correctas.
- [La página pública](https://carlossoto92.github.io/bandeja-operativa-ia/) muestra el núcleo y, en
  cada situación que lo tenga, cómo se ve en un tema.
- El flujo en n8n llega en el ciclo 2 y consumirá estos mismos archivos.
