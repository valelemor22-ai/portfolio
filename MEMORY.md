# MEMORY.md

Memoria persistente entre sesiones de OpenCode. Mantener ≤50–60 líneas; no es un changelog. Si hay conflicto, prevalece `plan.md`.

## Fase actual y progreso

- **Fase actual:** Fase 3 — Contenido, i18n y validadores completada el 2026-11-20 (pendiente aprobación de cierre; commit lo hace el usuario).
- **Completado:** Fase 0, Fase 1 (`56a7e6f`), Fase 2 (`030dfe6`), Fase 3 (`content.config.ts`, 6 proyectos placeholder ES/EN, `src/data/*.ts`, `public/cv/*.pdf`, `format.ts`, `content-contract.ts`, `content-integrity.ts`, `content.ts`, 29/29 tests).
- **Deuda temporal (bloqueada por fecha):** retirar `overrides: get-uri>basic-ftp: 6.2.6` en `pnpm-workspace.yaml` a partir del `2026-11-24`.

## Estado actual

- Repo Git en `main` (`030dfe6` en `origin/main`); cambios de Fase 3 en working tree listos para revisión/commit manual del usuario.
- Entorno local: Node `24.16.0` + Corepack `0.35.0` en Windows (desde WSL2 vía `cmd.exe /c ... < /dev/null`); `pnpm@12.19.0`.
- **Salud del repo:** `install --frozen-lockfile` ✅ | `audit --audit-level high` ✅ (0 vulns) | `check` ✅ (28 archivos, 0 errores) | `test` ✅ (29/29) | `build` ✅ (3 páginas, 0 JS, 0 inline, integridad activa).

## Decisiones clave (y por qué)

- Astro 7.4.11 SSG + TypeScript 6.0.3 estricto + CSS nativo: 0 KB de JS en cliente y control total del HTML.
- Solo modo oscuro (`dark-only`, `color-scheme: dark`), sin toggle de tema: cero JS, cero FOUC y CSP `script-src 'none'`.
- i18n nativo: ES en `/`, EN en `/en/`; rutas `/proyectos/<slug>/` y `/en/projects/<slug>/`.
- Contenido Markdown tipado (sin MDX ni HTML crudo) y validación en build de paridad bilingüe + `src/data/*.ts` + CVs.
- CSP estricta (`script-src 'none'`) solo por cabecera HTTP, nunca `<meta>`; excepción CORP `cross-origin` para `/og/*`, `/favicon.svg`, `/robots.txt`, `/sitemap.xml`.
- Cero estilos/scripts inline: sin Shiki, sin Astro Fonts API, sin `<ClientRouter />`; view transitions CSS nativas y nav móvil `flex-wrap` sin `<details>`.
- JSON-LD escapado (`\u003c`, `\u003e`, `\u0026`) y validado con `JSON.parse()` + allowlist de esquemas y check de `dist/404.html` en `verify-dist.ts`.
- Geist Sans/Mono self-hosted; sin CDN ni Fontsource.
- Sin backend, formularios ni archivo de proyectos: los 3 destacados y “otros” viven en la home.
- Hosting y `SITE_URL` se deciden al final; no crear `vercel.json` ni `_headers` antes.
- Contenido inicial placeholder explícito; no inventar experiencia, métricas, URLs ni datos personales.

## Dependencias aprobadas

- Runtime: `astro@7.4.11`, `sharp@0.35.5`.
- Dev: `typescript@6.0.3`, `@astrojs/check@0.9.12`, `@types/node@24.19.2`, `@lhci/cli@0.16.1`.
- Toolchain: Node `24.16.0`, pnpm `12.19.0` vía Corepack. Sin npm ni yarn.
- Política: versiones exactas, lockfile multi-arch (`linux`/`win32`, `x64`), `minimumReleaseAge: 10080`, `ignore-scripts`, `persist-credentials: false` en CI, Dependabot (`npm` + `github-actions`, `cooldown: 7d`).

## Aprendizajes y errores a evitar

- No usar `pnpm create astro` ni plantillas remotas: scaffold manual para no añadir archivos o dependencias fuera del plan.
- No actualizar por iniciativa propia: respetar cuarentena de 7d y peer de `@astrojs/check`; usar `overrides` acotados y temporales solo con aprobación si una transitiva queda bloqueada por cuarentena.
- En Windows usar `corepack pnpm ...` (y desde WSL2 invocar vía `cmd.exe /c ... < /dev/null` para evitar bloqueos de stdin en interop); `"test": "node --test \"tests/**/*.test.ts\""` funciona portable en Windows y Linux.
- En TypeScript 6.0 `compilerOptions.types` ya no auto-incluye `@types/*`: declarar `"types": ["node"]` explícitamente en `tsconfig.json`.
- En Astro 7.4.11, importar `z` desde `astro/zod` (Zod v4, usar `z.url()`), y resolver rutas a `public/` desde `process.cwd()` en código ejecutado dentro del bundle `.prerender/`.
- **Commits y pushes:** nunca ejecutar `git commit` ni `git push`; el usuario hace todos los commits manualmente.

## Próximos pasos y bloqueos

- **Siguiente:** esperar aprobación de cierre de Fase 3 antes de presentar el brief de la Fase 4 (Home recruiter-first).
- **Bloqueos de contenido:** CV por idioma, textos reales, email, GitHub, LinkedIn, experiencia, educación, proyectos y capturas.
- **Bloqueos de despliegue:** elegir host con cabeceras y dominio final antes de Fase 8.
