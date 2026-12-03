# SPEC-002 · Recorrido de dos minutos

- **Estado:** `borrador` · aclaraciones pendientes (ver al final)
- **Fecha:** 2026-12-02
- **Autoridad:** el autor del portafolio
- **Rama:** `cycle/01b-pages` (PR #2)
- **Depende de:** SPEC-001 ([`docs/spec.md`](../../docs/spec.md) v0.3). Los datos, el esquema y las
  reglas no cambian en este SPEC.

## Por qué

La página pública ya muestra la bandeja completa, pero se lee como un inventario: nueve casos,
seis pasos, reglas con códigos y una tabla de temas. Una persona que no es técnica no entiende en
dos minutos qué resuelve, qué hace la IA y qué decide la persona, ni ve cómo trabajó el autor.

## Para quién

**Quien evalúa perfiles de coordinación de operaciones, proyectos e implementación con IA:** un
reclutador o un jefe inmediato. No es técnico y le dedica de dos a tres minutos.

- El nivel de traducción es de **ejecución práctica**: qué se armó, cómo se probó, qué se decidió y
  con qué herramientas.
- El objetivo no es explicarlo todo, sino que **quiera conversar** con el autor sobre cómo llegó a
  esas decisiones.

## Historias de usuario

### H1 · Entender el valor en dos minutos (prioridad 1)

Quien llega a la página entiende, con un solo caso contado de principio a fin, qué problema
resuelve la bandeja, qué hace la IA y qué decide la persona.

**Se acepta si:**

1. Al abrir la página, en la primera pantalla y sin desplazarse, se ve el problema en forma de
   escena y un correo real de ejemplo.
2. Al recorrer el caso protagonista, cada paso dice en lenguaje de negocio qué se decide, qué
   propone la IA y qué hace la persona.
3. Al terminar el recorrido, queda claro qué funciona hoy y qué todavía no.

### H2 · Ver cómo trabaja el autor (prioridad 2)

Quien ya le dedicó dos o tres minutos ve el flujo de trabajo y un video corto, y encuentra temas
concretos para preguntar.

**Se acepta si:**

1. Una sección explica, sin jerga, cómo se construyó: primero la especificación, después casos
   escritos a mano como vara de medir; un agente de IA escribe, otro revisa sin corregir y el autor
   aprueba y publica. Cada error encontrado se vuelve una prueba.
2. Hay tres aprendizajes con evidencia enlazada, y uno de ellos es un error.
3. Hay un video de recorrido de dos minutos y medio como máximo.
4. Hay ganchos de conversación del tipo «pregúntame cómo llegué a…».

### H3 · Profundizar (prioridad 3)

Quien quiere detalle técnico lo encuentra debajo, sin que estorbe a H1: la bandeja con los nueve
casos, las reglas, la tabla de temas y el código.

## Requisitos

| ID | Requisito |
| --- | --- |
| FR-001 | La página sigue este orden: gancho, por qué existe, el problema traducido, el recorrido de un caso, lo que hoy funciona y lo que no, cómo se construyó, el mismo caso en otros giros y el cierre. El detalle técnico va al final. |
| FR-002 | El caso protagonista es **S-04** («No llegó la persona asignada y mañana hay inspección»). |
| FR-003 | Cada paso del recorrido se explica en tres tiempos: situación, contraste («lo fácil sería…») y decisión. Además separa lo que hace la IA de lo que hace la persona. |
| FR-004 | Los pasos 5 y 6 (seguimiento y tablero) se muestran como «en construcción», junto a los 4 que funcionan hoy. «9 casos» y «4 pasos» nunca aparecen juntos sin decir qué es cada uno. |
| FR-005 | La vista principal no usa «rol canónico», «R1–R8», «esquema», «capacidad vacía» ni nombres de archivos. Esos términos solo aparecen en el detalle desplegable o al final. |
| FR-006 | El validador se presenta como un reto: «Intenta que prometa una fecha sin estimar». Su resultado se explica con una frase llana; el mensaje técnico va en un desplegable. |
| FR-007 | Los tres aprendizajes se basan en hechos del repositorio: (1) el error del 30 de febrero y la pregunta en blanco, encontrados por el revisor en el [PR #1](https://github.com/CarlosSoto92/bandeja-operativa-ia/pull/1), que hoy son pruebas; (2) el paso de giros mezclados a un núcleo agnóstico ([decisión](../../docs/decisiones/2026-12-02-nucleo-agnostico.md)); (3) lo que no se mide queda vacío. |
| FR-008 | La página no lleva datos de contacto ni menciona procesos de selección. El cierre invita a conversar sin pedir nada. |
| FR-009 | Funciona desde 360 px de ancho, con contraste legible en tema claro y oscuro, foco visible y animaciones que se apagan si el sistema pide menos movimiento. |
| FR-010 | Sin dependencias externas, igual que hoy. Si el video se aloja fuera, solo se enlaza o se incrusta. |

## Criterios de éxito

| ID | Criterio |
| --- | --- |
| SC-001 | Una persona no técnica lee la página dos minutos y responde sola tres preguntas: qué resuelve, qué hace la IA y qué decide la persona. La prueba la hacen el autor y el Auditor; el resultado se anota en `acceptance.md`. |
| SC-002 | El recorrido principal (del gancho al cierre, sin el detalle técnico) tiene como máximo 500 palabras, unos dos minutos y medio de lectura. |
| SC-003 | `npm test` y `npm run validate` siguen en verde; los datos y las reglas no cambian. |
| SC-004 | La página se revisa en 360 px y en escritorio, y queda constancia de ambas revisiones en el PR. |

## Aclaraciones

### Sesión 2026-12-02 (resueltas por el autor)

- **Nivel:** ejecución práctica, no estrategia ni dirección.
- **Objetivo:** que quieran conversar sobre cómo llegó a las decisiones.
- **Flujo de trabajo y video:** sí, dentro de la página.
- **Caso protagonista:** S-04.
- **Metodología:** SDD para cada incremento del portafolio.

### Pendientes (con recomendación)

1. **Firma bajo el título.** Hoy dice «coordinador de operaciones y proyectos».
   *Recomendación:* «Coordinación de operaciones y proyectos B2B, con IA aplicada».
2. **Párrafo «por qué existe», en primera persona.** Dos o tres líneas sobre los giros donde el
   autor ha operado y el problema común que vio. El borrador se revisa con el autor fuera del
   repositorio y solo entra cuando lo aprueba con sus palabras.
3. **Ganchos de conversación.** *Recomendación:* tres preguntas: «Pregúntame por qué la fecha sale
   de una regla y no del tono del correo», «…qué le dejé a la IA y qué no» y «…qué error encontró el
   revisor y cómo lo convertí en una prueba».
4. **Video.** Lo graba el autor cuando la página esté lista: pantalla y voz, máximo 2:30, con el
   guion de abajo. *Recomendación:* alojarlo como video no listado en una plataforma de video y
   enlazarlo, para no cargar el repositorio con archivos pesados.

## Guion del video (borrador, máximo 2:30)

1. **0:00–0:15** · La escena de S-04 y la pregunta: ¿qué respondes, quién se encarga y qué prometes?
2. **0:15–1:15** · Los cuatro pasos sobre la página: qué propone la IA y qué decide la persona.
3. **1:15–1:40** · Intentar romper el validador en vivo.
4. **1:40–2:10** · Cómo se construyó: especificación, casos a mano, un agente escribe y otro revisa.
5. **2:10–2:30** · Lo que sigue (n8n y corridas grabadas) y una pregunta para conversar.

## Fuera de alcance

- El flujo en n8n y las corridas grabadas (ciclos 2 y 3).
- Traducir las nueve situaciones en cada tema y el selector global de tema (etapa 2 de los temas).
- Cambios en datos, esquema o reglas.

## Fuentes

- Investigación de buenas prácticas de portafolios (2026-12-02): escaneable y con el problema
  primero, decisiones antes que pulido, lenguaje para no técnicos, separar IA y persona, límites
  declarados, empezar por el proceso del cliente y no por el modelo, y video corto. Fuentes
  principales: [Toptal](https://www.toptal.com/designers/ux/ux-portfolio-tips-recruiter),
  [Uxcel](https://uxcel.com/blog/ux-portfolio-review-red-flags-green-flags),
  [UX Planet](https://uxplanet.org/4-tips-for-structuring-case-studies-in-your-design-portfolio-f7436fd460ec),
  [First Round Review](https://review.firstround.com/so-you-want-to-hire-a-forward-deployed-engineer/) y
  [TalentSprint](https://talentsprint.com/blog/agentic-ai-projects). Son guías de práctica, no
  estudios formales.
- La guía de voz del autor (privada) define el gancho, la historia real, la traducción, el método,
  la separación entre hecho y opinión, el cierre y el visual real.
