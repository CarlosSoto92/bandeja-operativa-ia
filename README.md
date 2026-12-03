# Bandeja operativa con IA

> **Estado: ciclo 1 de 5 (especificación y casos ficticios).** Ya están los casos, los criterios y
> un validador con pruebas. El flujo en n8n llega en el ciclo 2; todavía no hay corridas grabadas.
> **Ver la bandeja:** [carlossoto92.github.io/bandeja-operativa-ia](https://carlossoto92.github.io/bandeja-operativa-ia/)
> (página estática; el validador corre en el navegador).

Portafolio de **Carlos Soto Santis**, coordinador de operaciones y proyectos.

## El problema

En cualquier operación B2B llegan solicitudes, incidentes y pendientes por correo o formulario. Si nadie decide quién responde ni para cuándo,
se pierden, se duplican o se atienden tarde, y lo que se prometió en la propuesta comercial no se
cumple.

## Lo que hará (ciclos 2 a 4)

Un flujo sencillo en [n8n](https://n8n.io/) que seguirá el ciclo de una operación:

1. **Entrada:** llega una solicitud, un incidente o un pendiente.
2. **Viabilidad:** un modelo de IA lo clasifica (tipo, urgencia, qué revisiones especializadas requiere)
   y estima el alcance y la capacidad necesarios.
3. **Asignación:** propone responsable, fecha y recursos.
4. **Compromiso:** prepara un borrador de respuesta ligado a lo prometido. **Una persona aprueba o
   corrige antes de que salga nada.**
5. **Seguimiento:** recordatorios, agenda e incidentes abiertos.
6. **Tablero semanal:** cumplidos, vencidos y tiempo de primera respuesta.

La IA ordenará y propondrá. La persona decide, responde y se hace cargo.

## Qué ya se puede revisar (ciclo 1)

- [Nueve situaciones](data/cases.json) que vive cualquier operación B2B, en una empresa genérica y
  ficticia, con la clasificación que esperaría una persona con experiencia: tipo, urgencia,
  revisiones, responsable, fecha compromiso y borrador de respuesta. Cada una dice qué criterio enseña.
- [Temas por giro](data/temas.json): la misma situación en el vocabulario de un giro (equipo técnico
  importado, servicios de personal en sitio, eventos corporativos). Agregar un giro es agregar un tema.
- [Los criterios](docs/criterios.md) con los que se clasificaron.
- [El esquema de salida](eval/schema.json) que deberá cumplir el paso de IA y
  [un validador](eval/validate.mjs) que revisa reglas como «toda salida queda marcada para aprobación
  humana» y «sin estimación no se inventa fecha». La aprobación efectiva antes de enviar llega con el
  flujo del ciclo 2.
- [La página pública](https://carlossoto92.github.io/bandeja-operativa-ia/): la bandeja con las nueve
  situaciones paso por paso, cómo se ve cada una en un giro y un validador que se puede poner a
  prueba provocando errores.

```bash
npm test            # pruebas (Node 22, sin dependencias)
npm run validate    # valida situaciones, temas y ejemplos
npm run site        # arma la página en _site/ y la sirve en local
```

## Cómo se va a poder revisar al terminar

- El flujo de n8n exportado, sin credenciales.
- Corridas grabadas de ejecuciones reales en un servidor Linux pequeño con n8n en contenedores.
- Evaluación con sus límites y una sección de cómo adaptarlo a otra operación.

## Reglas del proyecto

- Todos los datos públicos son ficticios.
- No se publican credenciales, direcciones de servidores ni datos de clientes reales.
- El autor la usará en su propia operación (ciclo 5) con datos privados que no viven aquí.

## Documentos

- [Especificación](docs/spec.md)
- [Criterios de clasificación](docs/criterios.md)
- [Decisión: núcleo agnóstico y temas](docs/decisiones/2026-12-02-nucleo-agnostico.md)
- [Plan de trabajo del equipo](docs/plan-equipo.md)

Proyecto relacionado: [CRM de ventas consultivas con IA](https://github.com/CarlosSoto92/crm-ventas-consultivas-ia).
