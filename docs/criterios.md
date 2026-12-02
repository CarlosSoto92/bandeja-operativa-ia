# Criterios de clasificación

Estos criterios guían al paso de IA y a la persona que aprueba. Los casos esperados de
[`data/cases.json`](../data/cases.json) se escribieron aplicándolos a mano.

## Urgencia y fecha compromiso

| Urgencia | Cuándo | Fecha compromiso |
| --- | --- | --- |
| `critica` | La operación del cliente está detenida hoy o hay una revisión de autoridad o un evento en menos de 24 horas. | El mismo día de la recepción. |
| `alta` | Hay un equipo o servicio detenido, o un plazo externo (por ejemplo, una junta de aclaraciones) en menos de una semana. | 1 día hábil. |
| `media` | Hay un plazo, pero de más de una semana, o es un trámite que el cliente necesita para su propio proceso. | 3 días hábiles. |
| `baja` | No hay plazo ni operación afectada. | 5 días hábiles. |

- Los días hábiles son de lunes a viernes. Los festivos no se consideran en v1.
- Si no se puede estimar el trabajo, `fecha_compromiso` queda vacía y la respuesta pide lo que falta.

## Verificación normativa

| Bandera | Se marca cuando |
| --- | --- |
| `comercio_exterior` | El equipo o insumo se importa: pedimento, permisos o tiempos de aduana afectan la entrega. |
| `seguridad_industrial` | Hay personal o actividades en planta sujetas a normas de seguridad e higiene, o una revisión de la autoridad laboral. |
| `repse` | Se cotiza, presta o documenta un servicio especializado de personal en instalaciones del cliente. |
| `proteccion_civil` | Hay un evento con aforo, montaje o cambios de aforo. |
| `datos_personales` | Se recaban datos de personas (registro de asistentes, transmisión con registro, expedientes). |

Una solicitud puede llevar varias banderas o ninguna. Marcar una bandera no bloquea la respuesta:
indica que alguien debe revisar ese punto antes de comprometer la fecha.

## Responsable sugerido

El responsable es un **rol** de la empresa ficticia (por ejemplo, «Servicio técnico»), no una
persona. Cada empresa en `data/cases.json` declara sus roles; la salida debe usar uno de ellos.

| Tipo | Rol habitual |
| --- | --- |
| `solicitud_cotizacion` | Quien arma propuestas: coordinación de proyectos o dirección comercial. |
| `incidente` | Quien atiende en sitio: servicio técnico, coordinación de operaciones o coordinación en sitio. |
| `documentacion` | Administración. |
| `consulta` | Atención comercial. |
| `cambio_alcance` | Quien llevó la propuesta original. |

## Alcance y capacidad

- **resumen:** una línea con lo que hay que entregar.
- **recursos:** áreas o insumos que se necesitan, sin montos.
- **capacidad:** `suficiente` si la empresa tiene el rol y el tiempo; `insuficiente` si la solicitud
  rebasa lo que declara; vacía si no se puede saber.
- **horas_estimadas:** horas de trabajo interno para responder o resolver. `null` si no se puede estimar.

## Borrador de respuesta

- Confirma qué se recibió y qué sigue, con la fecha compromiso si existe.
- Si hay preguntas pendientes, las hace de forma breve y no promete nada que dependa de ellas.
- No incluye precios, teléfonos ni correos. Siempre lo aprueba una persona antes de enviarse.
