# MEMORY.md

Memoria persistente entre sesiones de OpenCode. Mantener ≤50–60 líneas; no es un changelog. Si hay conflicto, prevalece `plan.md`.

## Fase actual y progreso

- **Fase actual:** Fase 8 — Subfase 8A completada el 2026-11-21 (Cloudflare Pages `public/_headers`, `docs/{CONTENT,DEPLOY,SECURITY}.md`, auditor de PDFs). Subfase 8B pendiente de datos reales, CVs, `SITE_URL` y `curl -I` en preview.
- **Completado:** Fases 0–7 y Subfase 8A; todos los gates (7/7) en verde y Lighthouse 100/100/100/100 (CLS=0).
- **Deuda temporal (bloqueada por fecha):** retirar `overrides: get-uri>basic-ftp: 6.2.6` en `pnpm-workspace.yaml` tras `2026-11-23T18:36Z` (`2026-11-24`), cuando `get-uri@8.0.2` (`2026-11-16`) salga de cuarentena sin romper `audit`.

## Estado actual

- Repo Git en `main`; cambios pendientes en working tree para revisión/commit manual del usuario. Host elegido: **Cloudflare Pages** (`public/_headers` sincronizado con `deploy/headers.ts`).
- Entorno local: Node `24.16.0` + Corepack `0.35.0` en Windows (desde WSL2 vía `cmd.exe /c ... < /dev/null`); `pnpm@12.19.0`.
- **Salud del repo:** `install --frozen-lockfile` ✅ | `audit` ✅ (0 vulns) | `check` ✅ | `test` ✅ | `build` ✅ | `verify:dist` ✅ | `lhci` ✅ (100/100/100/100).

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
- Host aprobado: **Cloudflare Pages** (plan gratuito, `public/_headers`). `SITE_URL` final y HSTS se activan al desplegar.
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

- **Siguiente:** Subfase 8B — recibir datos reales/CVs/proyectos y `SITE_URL`, activar `contentMode: 'final'`, y validar preview en Cloudflare Pages con `curl -I`.
- **Bloqueos de contenido (8B):** CV real ES/EN, textos reales, email, GitHub, LinkedIn, experiencia, educación, proyectos y capturas.
- **Bloqueos de despliegue (8B):** conectar repo a Cloudflare Pages, fijar `SITE_URL` y verificar cabeceras con `curl -I`.
