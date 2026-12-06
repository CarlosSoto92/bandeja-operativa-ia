# Plan de trabajo del equipo

Trabajo por asientos: un escritor a la vez, revisión independiente y merge solo de Carlos. Cada
ciclo vive en su propia rama y su propio PR.

| Asiento | Quién (recomendado) | Qué hace en este proyecto |
| --- | --- | --- |
| Autoridad | Carlos | Aprueba alcance, casos y merge. Usa la herramienta en su operación. |
| Escritor del ciclo 1 | Claude Code | Especificación, diseño del flujo, casos ficticios y README. |
| Revisor | Codex | Revisa el diff por SHA, reproduce la evaluación y no repara. |
| Operación del servidor | AntiGravity | Despliega y opera el flujo en el servidor con n8n, siguiendo sus runbooks privados. |
| Auditor de utilidad | AntiGravity Full + Carlos | ¿Lo entiende un reclutador en dos minutos? ¿Carlos lo usa a diario? |

## Ciclos propuestos

1. **Especificación y casos ficticios.** Núcleo agnóstico con nueve situaciones, temas por giro y criterios de clasificación.
2. **Flujo en n8n.** Entrada → clasificación → asignación → aprobación → recordatorio.
3. **Corridas grabadas y evaluación.** Ejecuciones reales registradas; límites declarados.
4. **Demo estática y recorrido de dos minutos.** Página pública con las corridas grabadas.
   Se adelantó una primera versión: desde el ciclo 1 la página muestra los nueve casos esperados;
   el ciclo 4 le agrega las corridas grabadas.
5. **Uso real.** Carlos lo usa en su operación una semana; se registran fricciones.

Los detalles del servidor, las credenciales y los datos privados se documentan en repositorios
privados; aquí solo aparece lo necesario para entender y reproducir con datos ficticios.
