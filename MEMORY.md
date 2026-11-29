# MEMORY.md

Memoria persistente entre sesiones de OpenCode. Mantener ≤50–60 líneas; no es un changelog. Si hay conflicto, prevalece `plan.md`.

## Fase actual y progreso

- **Fase actual:** Fase 8 completada en local (actualizado 2026-11-26: `contentMode: 'final'`, **6 proyectos reales** con soporte `privateRepo` —5 productos comerciales privados + `portfolio`—, 6 diagramas `1200×675` + 7 OG `1200×630`, `FastAPI`/`SQLAlchemy 2.0`/`Celery & Redis`/`Playwright` en stack, **12 certificaciones** y `public/cv/{es,en}.pdf` ATS limpios sincronizados con los 6 proyectos).
- **Completado:** Fases 0–8 en local (`52/52` tests, `17` páginas, `verify:dist` en modo `final` PASSED, Lighthouse ≥95 en las 18 ejecuciones).
- **Deuda temporal:** ninguna (override `get-uri>basic-ftp: 6.2.6` retirado el `2026-11-29`; `proxy-agent@8.0.3` → `pac-proxy-agent@9.1.1` → `get-uri@8.0.2` → `basic-ftp@6.2.6` resuelto sin overrides).

## Estado actual

- Repo Git en `main`; todos los datos finales del CV y `public/cv/{es,en}.pdf` cargados en working tree listos para commit/push manual del usuario. Host elegido: **Cloudflare Pages**.
- Entorno local: Node `24.16.0` + Corepack `0.35.0` en Windows (desde WSL2 vía `cmd.exe /c ... < /dev/null`); `pnpm@12.19.0`.
- **Salud del repo:** `install --frozen-lockfile` ✅ | `audit` ✅ (0 vulns) | `check` ✅ (60 archivos) | `test` ✅ (52/52) | `build` (`final`, 17 páginas) ✅ | `verify:dist` (`final`, 17 HTML, 0 JS) ✅ | `lhci` ✅ (18/18 runs) | blindaje overflow móvil (`320px–768px`) ✅.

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
- **Proyectos comerciales privados (`privateRepo: true`):** omiten `links.repo` (evita 404), muestran badge `Código privado` / `Private codebase` y usan `links.demo` (etiqueta `Video demo`); no poner enlaces externos `https://` crudos en el cuerpo Markdown porque Astro no les añade `rel="noopener noreferrer"` y fallan `verify:dist`.

## Próximos pasos y bloqueos

- **Mejoras y contenido al 2026-11-28 (0 deps nuevas):** **5/5** proyectos comerciales cerrados con case study profundo + video demo YouTube + diagrama/OG + CVs PDF sincronizados: `#1 white-label-restaurant` (`YB22bM94Aeo`), `#2 petshop-ecommerce` (`e28yuaD7ZIE`), `#3 zonafit-gym` (`KPAnPybcnh8`), `#4 pyme-hr-system` (`9Fx6UZZVb2Y`) y `#5 petwms-warehouse` (`PJ9KmEyIUHw`, 59 tests MySQL reales, FEFO, locks `id ASC`, Keyset, CSV streaming, React 19 + Tailwind 4 offline). **7/7 gates en verde** (`check`, `52/52` tests, `build` 17 págs, `verify:dist`, `lhci` 18/18 ≥95).
- **Siguiente:** Fase 8B completada en producción (`https://valentino-lemor.pages.dev`); el `2026-11-29` se actualizaron los CVs con la URL del portfolio y se reemplazó la certificación previa de Python por **Universidad Python - Cero a Experto (+114 hrs)** (`UC-216da2d2-c396-4bca-a9e4-86f2f202317b`, PDF sanitizado en `public/certificates/udemy-universidad-python.pdf`); pendiente commit/push manual del usuario.
- **Bloqueos externos (8B):** 1) en `proyecto_restaurante` revisar check rojo de Actions; 2) en TodoCode activar **"Enable sharing"** del certificado #12 (`valelemor22-ai/README.md` y licencia propietaria en `proyecto_deposito` ya actualizados).
- **Despliegue (8B):** producción verificada en Cloudflare Pages (`https://valentino-lemor.pages.dev`, `SITE_URL` confirmado, `curl -sSI` limpio en `8fa8c06`: HTTP 200 en ES/EN/case study/OG/sitemap/robots/CV, HTTP 404 real, CSP `script-src 'none'`, `CORP` y `Cache-Control` sin duplicados gracias a `!`).
