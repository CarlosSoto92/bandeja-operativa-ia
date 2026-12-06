# Criterios de clasificación

Estos criterios guían al paso de IA y a la persona que aprueba. Las situaciones de
[`data/cases.json`](../data/cases.json) y los ejemplos de los temas se clasificaron aplicándolos a mano.

## Urgencia y fecha compromiso

| Urgencia | Cuándo | Fecha compromiso |
| --- | --- | --- |
| `critica` | La operación del cliente está detenida hoy o hay una revisión de autoridad o un evento en menos de 24 horas. | El mismo día de la recepción. |
| `alta` | Hay un equipo o servicio detenido, o un plazo externo (por ejemplo, una junta de aclaraciones) en menos de una semana. | 1 día hábil. |
| `media` | Hay un plazo, pero de más de una semana, o es un trámite que el cliente necesita para su propio proceso. | 3 días hábiles. |
| `baja` | No hay plazo ni operación afectada. | 5 días hábiles. |

- Los días hábiles son de lunes a viernes. Los festivos no se consideran en v1.
- Si no se puede estimar el trabajo, `fecha_compromiso` queda vacía y la respuesta pide lo que falta.

## Revisiones especializadas

Una revisión indica que alguien con conocimiento específico debe mirar un punto antes de comprometer
la fecha. No bloquea la respuesta. Una solicitud puede llevar varias o ninguna.

| Revisión | Se marca cuando |
| --- | --- |
| `normativa` | Hay registros, permisos o documentos que exige una autoridad, o una revisión de la autoridad. |
| `seguridad` | Hay personas o actividades en sitio con riesgos: trabajo en instalaciones del cliente, aforo o montaje. |
| `logistica` | Un proveedor externo, una importación o un envío condiciona el tiempo de entrega. |
| `contractual` | Cambia el alcance, el periodo o la fecha pactada, o se propone un servicio por periodo fijo. |
| `datos_personales` | Se recaban datos de personas: registros de usuarios o asistentes, expedientes. |

Cada tema en [`data/temas.json`](../data/temas.json) declara sus revisiones locales (por ejemplo,
protección civil en eventos) y la categoría genérica a la que corresponde cada una.

## Responsable sugerido

El responsable es un **rol**, no una persona. En el núcleo se usan los seis roles canónicos; cada
tema los traduce a sus nombres locales (por ejemplo, «Servicio y soporte» es «Servicio técnico» en
equipo técnico y «Coordinación en sitio» en eventos).

| Tipo | Rol canónico habitual |
| --- | --- |
| `solicitud_cotizacion` | Comercial. |
| `incidente` | Servicio y soporte si falla lo entregado; Proyectos y operación si falta personal o un servicio en sitio. |
| `documentacion` | Administración. |
| `consulta` | Atención a clientes. |
| `cambio_alcance` | Comercial si cambia la propuesta; Proyectos y operación si cambia la ejecución. |

## Alcance y capacidad

- **resumen:** una línea con lo que hay que entregar.
- **recursos:** áreas o insumos que se necesitan, sin montos.
- **capacidad:** `suficiente` si la empresa tiene el rol y el tiempo; `insuficiente` si la solicitud
  rebasa lo que declara; vacía si no se puede saber todavía (por ejemplo, hasta revisar la agenda),
  aunque las horas sí se puedan estimar.
- **horas_estimadas:** horas de trabajo interno para responder o resolver. `null` si no se puede estimar.

## Borrador de respuesta

- Confirma qué se recibió y qué sigue, con la fecha compromiso si existe.
- Si hay preguntas pendientes, las hace de forma breve y no promete nada que dependa de ellas.
- No incluye precios, teléfonos ni correos. Siempre lo aprueba una persona antes de enviarse.
