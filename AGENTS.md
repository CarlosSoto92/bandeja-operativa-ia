# Trabajo en la Bandeja operativa con IA

El autor (asiento de Autoridad) decide el alcance, aprueba el SHA a publicar y es el único que hace merge. Los
cambios entran por rama y PR revisable, un ciclo por PR. Los commits asistidos incluyen
`Hecho con asistencia de <herramienta>` (Claude Code, Codex o AntiGravity).

- Todos los datos del repositorio son ficticios: empresas, personas, fechas y cantidades.
- El núcleo es agnóstico al giro. Los giros viven como temas (`data/temas.json`), se inspiran en la
  experiencia del autor y no nombran empresas ni clientes reales.
- No se publican credenciales, direcciones o nombres de servidores, ni datos de clientes reales.
- Las pruebas no llevan correos, teléfonos ni montos escritos tal cual: se arman en tiempo de ejecución.
  La única excepción es el dominio reservado `example.com` en la prueba de privacidad.
- Ninguna respuesta sale sin aprobación humana (R1). Lo que no se mide queda vacío, no en cero (R6).
- Los casos esperados (`esperado`) se escriben a mano y no se ajustan para que pase una corrida.
- Antes de proponer un merge: `npm test` y `npm run validate` en verde, y el escaneo de privacidad limpio.
- Cada incremento sigue SDD (ver [`specs/README.md`](specs/README.md)): especificar, aclarar, planear,
  tareas, analizar e implementar. No se implementa con aclaraciones pendientes.
- La página pública se escribe para alguien no técnico que le dedica dos o tres minutos: lenguaje de
  negocio, un caso contado de principio a fin, lo que funciona hoy separado de lo que todavía no, y
  el detalle técnico al final. No lleva datos de contacto ni menciona procesos de selección.
