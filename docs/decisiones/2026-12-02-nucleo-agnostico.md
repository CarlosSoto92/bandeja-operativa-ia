# Decisión · Núcleo agnóstico al giro y temas como segunda capa

- **Fecha:** 2026-12-02
- **Decide:** el autor del portafolio (Autoridad)
- **Estado:** aprobada

## Contexto

En la versión 0.2, la bandeja mezclaba en una sola lista tres empresas de giros distintos. Quien la
leía saltaba de cotizar equipo de laboratorio a cubrir personal en planta y luego a un evento, sin un
hilo. El criterio de operación quedaba escondido detrás del vocabulario de cada giro.

## Decisión

1. **Capa superior agnóstica.** La bandeja muestra el ciclo que comparte cualquier operación B2B:
   una empresa genérica, seis roles canónicos, revisiones genéricas (`normativa`, `seguridad`,
   `logistica`, `contractual`, `datos_personales`) y nueve situaciones. Cada situación dice qué
   criterio enseña.
2. **Giros como temas.** Un tema traduce los roles y las revisiones al vocabulario de un giro y trae
   ejemplos que corresponden a situaciones del núcleo. La situación no cambia, solo las palabras.
3. **Por etapas.** Primero, el núcleo y una sección «Así se ve en un giro» con los ejemplos que ya
   existían. Después, un selector de tema que traduzca las nueve situaciones completas.

## Consecuencias

- El esquema cambia `verificacion_normativa` por `revisiones` con categorías genéricas.
- El validador revisa también los temas: que traduzcan los seis roles, que cada ejemplo apunte a una
  situación existente y que sus revisiones locales coincidan con las genéricas.
- Agregar un giro es agregar un tema; no cambia el núcleo, el esquema ni las reglas.
- El portafolio sigue contando la historia y las habilidades del autor. Los temas además permiten
  mostrar, cuando alguien lo pida, cómo se adaptaría a su negocio.
