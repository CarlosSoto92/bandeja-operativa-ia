# Especificación · Bandeja operativa con IA (v0.2, borrador)

- **Fecha:** 2026-12-02
- **Autoridad:** el autor del portafolio (aprueba alcance y merge)
- **Estado:** borrador · ciclo 1 (especificación y casos ficticios)
- **Cambios frente a v0.1:** giros definidos, vocabulario cerrado, esquema de salida, regla de
  fecha compromiso y casos esperados escritos a mano.

## 1. Para quién es

- **Reclutador o jefe de operaciones:** en dos minutos debe ver que el autor entiende el ciclo de una
  operación, tiene criterio sobre cuándo decide una persona y sabe ponerlo a funcionar.
- **El propio autor:** la usará en su consultoría y su búsqueda de empleo a partir del ciclo 5
  (datos privados, fuera de este repositorio).

## 2. Giros de los casos ficticios

| Giro | Empresa ficticia | Qué llega a la bandeja |
| --- | --- | --- |
| `instrumentacion` | Vértice Instrumentos, distribuidor de equipo de laboratorio importado | Cotizaciones para licitaciones, fallas de equipos instalados, consultas vagas |
| `personal_repse` | Nodo Servicios de Personal, personal administrado en planta del cliente | Cotizaciones de personal, ausencias antes de una auditoría, constancias de cumplimiento |
| `eventos` | Marea Eventos Corporativos | Cotizaciones de eventos, incidentes el día del evento, cambios de alcance |

Los tres giros se inspiran en la experiencia del autor en distribución de instrumentación
científica, servicios de personal y organización de eventos. Ningún dato corresponde a una empresa real.

## 3. Historias de usuario

1. **Registrar una solicitud** que llega por correo o formulario, sin capturarla a mano.
2. **Clasificarla** por tipo, urgencia y necesidad de verificación normativa, con una explicación breve.
3. **Asignarla** con responsable, fecha compromiso y recursos estimados.
4. **Aprobar o corregir** el borrador de respuesta antes de enviarlo.
5. **Recibir recordatorios** de lo que vence y de los incidentes abiertos.
6. **Ver el tablero semanal** de cumplidos, vencidos y tiempo de primera respuesta.

## 4. Vocabulario cerrado

- **tipo:** `solicitud_cotizacion`, `incidente`, `consulta`, `documentacion`, `cambio_alcance`.
- **urgencia:** `critica` (mismo día), `alta` (1 día hábil), `media` (3 días hábiles), `baja` (5 días hábiles).
- **verificacion_normativa** (lista, puede ir vacía): `comercio_exterior`, `seguridad_industrial`,
  `repse`, `proteccion_civil`, `datos_personales`.
- **capacidad:** `suficiente`, `insuficiente` o vacío si no se puede saber.

El detalle de cada criterio está en [criterios.md](criterios.md).

## 5. Salida del paso de IA

La define [`eval/schema.json`](../eval/schema.json). Cada clasificación incluye tipo, urgencia,
verificación normativa, alcance (resumen, recursos, capacidad y horas estimadas), responsable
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

- [`data/cases.json`](../data/cases.json): 9 solicitudes (3 por giro) con la clasificación esperada escrita a mano.
- [`eval/schema.json`](../eval/schema.json) y [`eval/validate.mjs`](../eval/validate.mjs): esquema y validador determinista.
- `npm test` y `npm run validate`, también en CI.
- **Qué comprueba el validador:** formato, vocabulario, roles, fechas reales y la regla de días hábiles,
  que toda salida lleve `requiere_aprobacion: true`, que no haya preguntas en blanco y las reglas R6 a R8.
  **Qué revisa la persona:** que la clasificación tenga sentido, que el borrador no prometa lo que
  depende de una pregunta abierta y que las banderas normativas sean las correctas.
- El flujo en n8n llega en el ciclo 2 y consumirá estos mismos archivos.
