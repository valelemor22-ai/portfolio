# MEMORY.md

Memoria persistente entre sesiones de OpenCode. Mantener ≤50–60 líneas; no es un changelog. Si hay conflicto, prevalece `plan.md`.

## Fase actual y progreso

- **Fase actual:** Fase 8 completada en local el 2026-11-24 (`contentMode: 'final'`, 0 placeholders reales ni visuales, 5 mejoras visuales aplicadas + 4 diagramas arquitectónicos propios en `src/assets/projects/`, Angular añadido, 11 certificaciones con 9 PDFs auditados en `public/certificates/` y 7 enlaces `ude.my`, `public/cv/{es,en}.pdf` ATS limpios).
- **Completado:** Fases 0–8 en local (`51/51` tests, `13` páginas, `verify:dist` en modo `final` PASSED, Lighthouse 100/100/100/100).
- **Deuda temporal:** override `get-uri>basic-ftp: 6.2.6` en `pnpm-workspace.yaml` ya elegible para retiro (`get-uri@8.0.2` superó la cuarentena de 7d el `2026-11-23T18:36Z`, sujeto a confirmación).

## Estado actual

- Repo Git en `main`; todos los datos finales del CV y `public/cv/{es,en}.pdf` cargados en working tree listos para commit/push manual del usuario. Host elegido: **Cloudflare Pages**.
- Entorno local: Node `24.16.0` + Corepack `0.35.0` en Windows (desde WSL2 vía `cmd.exe /c ... < /dev/null`); `pnpm@12.19.0`.
- **Salud del repo:** `install --frozen-lockfile` ✅ | `audit` ✅ (0 vulns) | `check` ✅ (59 archivos) | `test` ✅ (51/51) | `build` (`final`) ✅ | `verify:dist` (`final`) ✅ | `lhci` ✅ (18/18 runs) | blindaje overflow móvil (`html`/`body` `clip`, `<pre>` `overscroll-behavior-x: contain`, `overflow-wrap: anywhere`) verificado en Chrome (`320px–768px`, 78 combinaciones) ✅.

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

- **Mejoras visuales y UX aplicadas (2026-11-24, 0 deps nuevas):** cards con `stretched-link`, counters `01–03` y miniaturas AVIF lazy (`16:9`); Hero compacto above-the-fold (`ctaBottom=716px <= 844px`); matriz tipográfica limpia en Stack (sin fatiga de 44 pills); header estático en móvil + sticky desktop con `scroll-padding-top` calibrado y `↑ Volver arriba` en Footer; filtro CSS puro en `/certificados/` (`11/3/3/3/2`); TOC lateral sticky + pager `Anterior/Siguiente` + CTA en case studies; `animation-timeline: view()` (`CLS=0`); 4 diagramas propios (`1200×675`) y 5 tarjetas OG reales (`default.png` + 4 por proyecto `1200×630`).
- **Siguiente:** commit/push manual del usuario (correo laboral exclusivo ya aplicado en `PROFILE.email` y `public/cv/{es,en}.pdf`, 0 rastros del personal), conectar `valelemor22-ai/portfolio` en Cloudflare Pages y verificar cabeceras con `curl -sSI` (`docs/DEPLOY.md`). Opcional: retirar override `get-uri>basic-ftp` o cargar los 2 PDFs pendientes (Java/Python).
- **Bloqueos de contenido (8B):** ninguno (0 placeholders, 11 certificaciones depuradas con 9 PDFs alojados; quedan pendientes de adjuntar solo los PDFs de Java y Python Full Stack cuando el usuario los reciba).
- **Bloqueos de despliegue (8B):** conectar repo a Cloudflare Pages, confirmar `SITE_URL` final y verificar cabeceras con `curl -I`.
