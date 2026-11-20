# MEMORY.md

Memoria persistente entre sesiones de OpenCode. Mantener ≤50–60 líneas; no es un changelog. Si hay conflicto, prevalece `plan.md`.

## Fase actual y progreso

- **Fase actual:** Fase 1 — Bootstrap seguro, pendiente de confirmación explícita; no iniciada.
- **Completado:** Fase 0 (plan aprobado); solo existen `plan.md`, `AGENTS.md` y este archivo.
- **Cierre de Fase 1:** `install --frozen-lockfile`, `audit --audit-level high`, `check`, `test` y `build` en verde; `dist/index.html`; 6 dependencias exactas; cero scripts de instalación.

## Estado actual

- Greenfield: sin código de aplicación, `package.json`, lockfile, tests, CI ni repositorio Git.
- No hay tooling instalado: `check`, `test`, `build` y `audit` todavía no son ejecutables.
- **Salud del repo:** N/A hasta Fase 1; no declarar checks en verde sin evidencia.

## Decisiones clave (y por qué)

- Astro 7.4.11 SSG + TypeScript 6.0.3 estricto + CSS nativo: mínimo runtime y control total del HTML.
- i18n nativo: ES en `/`, EN en `/en/`; rutas `/proyectos/<slug>/` y `/en/projects/<slug>/`.
- Contenido Markdown tipado (sin MDX) y validación de paridad bilingüe en build.
- CSP estricta solo por cabecera HTTP, nunca `<meta>`: exige host con cabeceras (GitHub Pages descartado).
- Cero estilos/scripts inline: sin Shiki, sin Astro Fonts API, sin `<ClientRouter />`; view transitions CSS nativas.
- Geist Sans/Mono self-hosted; sin CDN ni Fontsource.
- Sin backend, formularios ni archivo de proyectos: los 3 destacados y “otros” viven en la home.
- Hosting y `SITE_URL` se deciden al final; no crear `vercel.json` ni `_headers` antes.
- Contenido inicial placeholder explícito; no inventar experiencia, métricas, URLs ni datos personales.

## Dependencias aprobadas

- Runtime: `astro@7.4.11`, `sharp@0.35.5`.
- Dev: `typescript@6.0.3`, `@astrojs/check@0.9.12`, `@types/node@24.19.2`, `@lhci/cli@0.16.1`.
- Toolchain: Node `24.16.0`, pnpm `12.19.0` vía Corepack. Sin npm ni yarn.
- Política: versiones exactas, lockfile, `minimumReleaseAge: 10080`, `ignore-scripts`; nada nuevo sin aprobación.

## Aprendizajes y errores a evitar

- No usar `pnpm create astro` ni plantillas remotas: scaffold manual para no añadir archivos o dependencias fuera del plan.
- No actualizar por iniciativa propia: Astro 7.4.13 y pnpm 12.21.0 no cumplen cuarentena; TS 7 rompe el peer de `@astrojs/check`.
- `minimumReleaseAge` también aplica a transitivas; si `@lhci/cli` falla, fijar una versión anterior, nunca desactivar la cuarentena.
- En Windows usar `corepack pnpm ...`; no depender de un shim global de pnpm.
- El repo aún no tiene Git: inicializarlo solo dentro de la Fase 1 aprobada.
- `code .` fue una petición literal para abrir VS Code, no autorización para implementar.

## Próximos pasos y bloqueos

- **Siguiente:** esperar confirmación explícita y ejecutar Fase 1 (brief en `plan.md` §16).
- **Bloqueos de contenido:** CV por idioma, textos reales, email, GitHub, LinkedIn, experiencia, educación, proyectos y capturas.
- **Bloqueos de despliegue:** elegir host con cabeceras y dominio final antes de Fase 8.
