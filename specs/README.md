# Especificaciones (SDD)

Este portafolio avanza con desarrollo guiado por especificación (SDD), el mismo ciclo de
[Spec Kit](https://github.com/github/spec-kit) que usa el autor en sus otros proyectos:

1. **Especificar:** qué debe pasar y para quién, sin decidir todavía cómo se construye.
2. **Aclarar:** las preguntas abiertas se resuelven con la Autoridad antes de planear.
3. **Planear:** cómo se construye, qué archivos cambian y qué no.
4. **Tareas:** pasos pequeños y verificables.
5. **Analizar:** que la especificación, el plan y las tareas digan lo mismo.
6. **Implementar:** solo después de lo anterior, en una rama y un PR revisable.

Cada incremento vive en `specs/NNN-<nombre>/` con `spec.md`, `plan.md`, `tasks.md` y
`acceptance.md`. Ninguna implementación empieza con aclaraciones pendientes.

| SPEC | Nombre | Estado |
| --- | --- | --- |
| 001 | Especificación y casos ficticios | Hecho. Vive en [`docs/spec.md`](../docs/spec.md), anterior a esta carpeta. |
| 002 | [Recorrido de dos minutos](002-recorrido-dos-minutos/spec.md) | `borrador` · aclaraciones pendientes |
