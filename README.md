# Bandeja operativa con IA

> **Estado: en construcción.** Todavía no hay flujo publicado ni corridas grabadas. Este README
> describe lo que se va a construir; cuando haya algo que probar, aparecerá aquí el recorrido de
> dos minutos.

Portafolio de **Carlos Soto Santis**, coordinador de operaciones y proyectos.

## El problema

En cualquier operación (un distribuidor técnico, una clínica, un despacho) llegan solicitudes,
incidentes y pendientes por correo o formulario. Si nadie decide quién responde ni para cuándo,
se pierden, se duplican o se atienden tarde, y lo que se prometió en la propuesta comercial no se
cumple.

## Lo que hace

Un flujo sencillo en [n8n](https://n8n.io/) que sigue el ciclo de una operación:

1. **Entrada:** llega una solicitud, un incidente o un pendiente.
2. **Viabilidad:** un modelo de IA lo clasifica (tipo, urgencia, si requiere verificación normativa)
   y estima el alcance y la capacidad necesarios.
3. **Asignación:** propone responsable, fecha y recursos.
4. **Compromiso:** prepara un borrador de respuesta ligado a lo prometido. **Una persona aprueba o
   corrige antes de que salga nada.**
5. **Seguimiento:** recordatorios, agenda e incidentes abiertos.
6. **Tablero semanal:** cumplidos, vencidos y tiempo de primera respuesta.

La IA ordena y propone. La persona decide, responde y se hace cargo.

## Cómo se va a poder revisar

- Tres casos ficticios de giros distintos.
- El flujo de n8n exportado, sin credenciales.
- Corridas grabadas de ejecuciones reales en un servidor Linux pequeño con n8n en contenedores.
- Evaluación con sus límites y una sección de cómo adaptarlo a otra operación.

## Reglas del proyecto

- Todos los datos públicos son ficticios.
- No se publican credenciales, direcciones de servidores ni datos de clientes reales.
- El autor usa la misma herramienta en su propia operación con datos privados que no viven aquí.

## Documentos

- [Especificación](docs/spec.md)
- [Plan de trabajo del equipo](docs/plan-equipo.md)

Proyecto relacionado: [CRM de ventas consultivas con IA](https://github.com/CarlosSoto92/crm-ventas-consultivas-ia).
