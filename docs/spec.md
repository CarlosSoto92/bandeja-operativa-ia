# Especificación · Bandeja operativa con IA (v0.1, borrador)

- **Fecha:** 2026-12-01
- **Autoridad:** Carlos Soto Santis (aprueba alcance y merge)
- **Estado:** borrador

## 1. Para quién es

- **Reclutador o jefe de operaciones:** en dos minutos debe ver que el autor entiende el ciclo de una
  operación, tiene criterio sobre cuándo decide una persona y sabe ponerlo a funcionar.
- **El propio autor:** la usa a diario para su consultoría y su búsqueda de empleo (datos privados,
  fuera de este repositorio).

## 2. Historias de usuario

1. **Registrar una solicitud** que llega por correo o formulario, sin capturarla a mano.
2. **Clasificarla** por tipo, urgencia y necesidad de verificación normativa, con una explicación breve.
3. **Asignarla** con responsable, fecha compromiso y recursos estimados.
4. **Aprobar o corregir** el borrador de respuesta antes de enviarlo.
5. **Recibir recordatorios** de lo que vence y de los incidentes abiertos.
6. **Ver el tablero semanal** de cumplidos, vencidos y tiempo de primera respuesta.

## 3. Requisitos

| ID | Requisito |
| --- | --- |
| R1 | Ninguna respuesta sale sin aprobación humana explícita. |
| R2 | Cada clasificación guarda su explicación y el modelo usado. |
| R3 | Las correcciones de la persona quedan registradas junto a la propuesta original. |
| R4 | El flujo funciona con datos ficticios en el repositorio y con datos privados en el servidor, sin cambiar el diseño. |
| R5 | Las credenciales se inyectan desde un gestor de secretos; nunca viven en el repositorio ni en el flujo exportado. |
| R6 | Lo que no se mide queda vacío, no en cero. |

## 4. Fuera de alcance en v1

- Integraciones con un CRM o ERP específico.
- Envío automático sin aprobación.
- Exponer el servidor a internet para la demo. La demo pública es estática con corridas grabadas.

## 5. Criterio de aceptación de v1

- Tres casos ficticios recorren el flujo completo y quedan grabados.
- Un revisor independiente reproduce la evaluación desde el repositorio.
- Un reclutador entiende el recorrido en dos minutos (prueba con una persona real).
