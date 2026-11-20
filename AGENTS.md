# AGENTS.md

## Estado del repositorio

- Proyecto greenfield: la única fuente de verdad es `plan.md`. No hay código de aplicación, `package.json`, tests, CI ni repositorio Git todavía.
- Lee `plan.md` antes de implementar. Contiene decisiones aprobadas, schema, fases y criterios de aceptación.
- La fase actual y su estado están al inicio de `plan.md`; no los dupliques aquí.
- No inventes comandos de build/test ni asumas que existe tooling. Si falta, forma parte de una fase pendiente.
- Inicializa Git solo como parte de la Fase 1 aprobada.

## Memoria

- Al iniciar cada sesión, lee `MEMORY.md` para recuperar fase actual, decisiones, checks y restricciones.
- Al terminar cada tarea o cambio relevante, actualiza `MEMORY.md`: avance, fase, decisiones con su porqué, estado de checks y errores a evitar.
- Compacta o elimina información obsoleta para no superar ~50–60 líneas; no lo uses como changelog detallado.
- Si un aprendizaje se vuelve una regla permanente del proyecto, propón moverlo a `AGENTS.md` en vez de dejarlo en `MEMORY.md`.
- Nunca guardes datos sensibles: claves, tokens, credenciales ni datos personales privados.

## Protocolo obligatorio: ingeniero senior y gates

- Actúa como ingeniero de software senior. Prioriza seguridad, accesibilidad, mantenibilidad, rendimiento y evidencia verificable.
- Antes de iniciar cada fase de implementación, explica:
  1. Qué se va a hacer y por qué.
  2. Archivos que se tocarán.
  3. Riesgos y decisiones técnicas.
  4. Criterios de aceptación.
  5. Qué queda fuera de alcance.
- Espera confirmación explícita del usuario antes de escribir código o crear archivos de esa fase. No avances de fase sin aprobación.
- Al terminar, reporta comandos ejecutados, resultados, deuda pendiente y checklist; espera aprobación antes de la siguiente fase.
- Si hay conflicto entre requisitos, detente y presenta opciones. No relajes CSP, accesibilidad, supply chain o el alcance en silencio.
- Responde en español.

## Restricciones que no debes romper

- Astro SSG, TypeScript estricto y CSS nativo. Sin frameworks de UI, Tailwind, CSS-in-JS ni librerías de iconos.
- Español en `/` e inglés en `/en/`; rutas localizadas `/proyectos/<slug>/` y `/en/projects/<slug>/`.
- Contenido solo Markdown, sin MDX; Content Collections tipadas en `src/content.config.ts`.
- CSP estricta por cabecera HTTP, nunca por `<meta>`. Nada de estilos o scripts inline.
- No usar Shiki, Astro Fonts API ni `<ClientRouter />`. Los bloques de código se estilan con CSS y las transiciones usan `@view-transition { navigation: auto; }`.
- Fuentes Geist Sans y Geist Mono self-hosted; sin CDN ni Fontsource.
- Sin backend, base de datos ni formularios. El contacto es `mailto:` y enlaces directos.
- Sin página de archivo de proyectos: los 3 destacados y la lista de “otros” viven en la home y todos los proyectos publicados deben ser alcanzables desde allí.
- El hosting está sin decidir, pero debe permitir cabeceras personalizadas. GitHub Pages no sirve para la CSP estricta. No crees `vercel.json` ni `_headers` hasta elegir host.
- El contenido inicial es placeholder aprobado. No inventes experiencia, métricas, URLs ni datos personales; la sustitución final es una fase propia.
- No añadas dependencias directas sin aprobación. Mantén las seis aprobadas en `plan.md` con versiones exactas:

  `astro@7.4.11`, `sharp@0.35.5`, `typescript@6.0.3`, `@astrojs/check@0.9.12`, `@types/node@24.19.2`, `@lhci/cli@0.16.1`.

- Usa Node `24.16.0` y pnpm `12.19.0` vía Corepack. No uses npm ni yarn. Mantén `minimumReleaseAge`, lockfile e `ignore-scripts`; no desactives la cuarentena.
- No actualices a las últimas versiones por iniciativa propia: las versiones están fijadas por compatibilidad y cuarentena.
- Gate global de cada fase, cuando exista tooling: `check`, `test`, `build`, `audit` y `verify:dist`; sin scripts/estilos inline ni peticiones de terceros.
- No modifiques ni reinterpretes `plan.md` sin aprobación. Si cambia una decisión, actualiza el plan y deja constancia.

## Límites

- Actualizar `MEMORY.md` al terminar cada tarea es obligatorio, incluso si no hubo cambios de código.
