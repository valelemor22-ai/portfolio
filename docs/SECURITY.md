# Política de seguridad y cadena de suministro (`docs/SECURITY.md`)

Este proyecto aplica defensa en profundidad tanto en el navegador como en el pipeline de dependencias y CI/CD.

---

## 1. Modelo de seguridad en el navegador

- **Modo oscuro único (`dark-only`) y 0 KB de JavaScript en cliente:** al no existir runtime de cliente ni scripts de tema, la superficie XSS ejecutable en navegador es nula.
- **CSP estricta por cabecera HTTP (`script-src 'none'`):** definida en [`deploy/headers.ts`](../deploy/headers.ts) y materializada en [`public/_headers`](../public/_headers) para Cloudflare Pages. Nunca se configura mediante `<meta http-equiv="Content-Security-Policy">`.
- **Cero estilos/scripts inline:**
  - `build.inlineStylesheets: 'never'` y `vite.build.assetsInlineLimit: 0` en [`astro.config.mjs`](../astro.config.mjs).
  - `markdown.syntaxHighlight: false` (sin Shiki) y `prefetch: false`.
  - Sin Astro Fonts API ni `<ClientRouter />`.
- **JSON-LD anti-XSS:** [`src/lib/jsonld.ts`](../src/lib/jsonld.ts) escapa `<`, `>`, `&`, `\u2028` y `\u2029` antes de inyectar `<script type="application/ld+json">`.
- **Aislamiento Cross-Origin:** `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin` por defecto, con excepción controlada `cross-origin` únicamente en `/og/*`, `/favicon.svg`, `/robots.txt` y `/sitemap.xml`.
- **Enlaces seguros y sin formularios:** sin backend ni recogida de datos personales; todos los enlaces externos `https://` requieren `rel="noopener noreferrer"`.

---

## 2. Verificación automatizada del artefacto (`scripts/verify-dist.ts`)

`corepack pnpm verify:dist` falla el build si detecta en `dist/`:

- Cualquier archivo `.js`, `.mjs` o `.cjs`.
- Cualquier `<style>`, atributo `style=` (incluidos `<svg>` inline) o manejador `on*=`.
- Cualquier `<script>` ejecutable o un bloque JSON-LD inválido / con `<` sin escapar.
- Atributos `href`, `src` o `srcset` fuera de la *allowlist* (`https://`, `mailto:`, `/`, `#`) tras decodificar entidades HTML y caracteres de control.
- Enlaces externos `<a href="https://...">` sin `rel="noopener noreferrer"`.
- Enlaces internos o assets rotos.
- Ausencia o mala configuración de `dist/404.html` (`noindex` obligatorio, sin `canonical`, excluido de `sitemap.xml`).
- Ausencia de `dist/_headers` con `script-src 'none'`.
- PDFs en `dist/cv/*.pdf` mayores de `1.5 MB`, sin firma `%PDF-` o con rutas locales filtradas (`C:\Users\...`, `/home/...`).
- Cualquier token placeholder cuando `CONTENT_MODE=final`.

---

## 3. Cadena de suministro y CI/CD

- **Dependencias directas cerradas (6 exactas, sin `^` ni `~`):**
  - Producción: `astro@7.4.11`, `sharp@0.35.5`
  - Desarrollo: `typescript@6.0.3`, `@astrojs/check@0.9.12`, `@types/node@24.19.2`, `@lhci/cli@0.16.1`
- **Toolchain fijada:** Node `24.16.0` (`.node-version`) y pnpm `12.19.0` vía Corepack (`packageManager`).
- **Controles de instalación (`pnpm-workspace.yaml` y `.npmrc`):**
  - `minimumReleaseAge: 10080` (cuarentena de 7 días aplicable también a transitivas; nunca se desactiva).
  - `ignoreScripts: true` / `ignore-scripts=true` (cero ejecución de `postinstall`).
  - `supportedArchitectures` (`linux`, `win32`, `x64`) en `pnpm-lock.yaml` para binarios precompilados (`sharp`, `esbuild`).
- **CI (`.github/workflows/ci.yml`) y Dependabot (`.github/dependabot.yml`):**
  - `permissions: contents: read`, cero secretos, `actions/checkout` con `persist-credentials: false`, todas las acciones fijadas por SHA de commit de 40 caracteres.
  - Dependabot mensual agrupado para `npm` y `github-actions` con `cooldown: { default-days: 7 }`.
  - `corepack pnpm audit --audit-level high` obligatorio en cada push y PR.
- **Mantenimiento de overrides temporales:** cualquier `overrides` en `pnpm-workspace.yaml` debe estar documentado con fecha de retirada y auditoría asociada. Actualmente no hay overrides activos (el override temporal `get-uri>basic-ftp: 6.2.6` se retiró el `2026-11-29` al resolverse `proxy-agent@8.0.3` → `pac-proxy-agent@9.1.1` → `get-uri@8.0.2` → `basic-ftp@6.2.6` bajo cuarentena de 7 días).
