# MEMORY.md

Memoria persistente entre sesiones de OpenCode. Mantener ≤50–60 líneas; no es un changelog. Si hay conflicto, prevalece `plan.md`.

## Fase actual y progreso

- **Fase actual:** Fase 2 — Base visual dark-only y shell accesible completada el 2026-11-20 (pendiente aprobación de cierre y commit antes de Fase 3).
- **Completado:** Fase 0 (plan aprobado/auditado), Fase 1 (commit `56a7e6f`), Fase 2 (tokens dark-only WCAG AA/AAA, Geist Sans/Mono `1.9.2` WOFF2 + OFL, `BaseLayout`, `Header`, `Footer`, `SkipLink`, `LanguageSwitcher`, `/`, `/en/`, `404.astro`).
- **Deuda temporal (bloqueada por fecha):** retirar `overrides: get-uri>basic-ftp: 6.2.6` en `pnpm-workspace.yaml` a partir del `2026-11-24` (cuando `get-uri@8.0.2` cumpla cuarentena de 7d).

## Estado actual

- Repo Git en `main` (`56a7e6f`); cambios de Fase 2 en working tree pendientes de revisión/commit.
- Entorno local: Node `24.16.0` + Corepack `0.35.0` en Windows (desde WSL2 vía `cmd.exe /c ... < /dev/null`); `pnpm@12.19.0`.
- **Salud del repo:** `install --frozen-lockfile` ✅ | `audit --audit-level high` ✅ (0 vulns) | `check` ✅ (0 errores) | `test` ✅ (13/13) | `build` ✅ (3 páginas, 0 JS, 8.6 KB CSS, 0 inline).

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

## Próximos pasos y bloqueos

- **Siguiente:** esperar aprobación de cierre de Fase 2 (y commit si aplica) antes de presentar el brief de la Fase 3 (Content Collections, i18n completo y validadores).
- **Bloqueos de contenido:** CV por idioma, textos reales, email, GitHub, LinkedIn, experiencia, educación, proyectos y capturas.
- **Bloqueos de despliegue:** elegir host con cabeceras y dominio final antes de Fase 8.
