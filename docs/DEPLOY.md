# Guía de despliegue y verificación (`docs/DEPLOY.md`)

**Proveedor seleccionado:** **Cloudflare Pages** (plan gratuito, ancho de banda estático ilimitado, HTTPS automático y soporte nativo de cabeceras personalizadas mediante `public/_headers`).

---

## 1. Configuración inicial en Cloudflare Pages

1. Entra en [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Selecciona el repositorio `valelemor22-ai/portfolio` (rama de producción: `main`).
3. Configura los parámetros de compilación:
   - **Framework preset:** `Astro` (o `None`)
   - **Build command:** `corepack pnpm build && corepack pnpm verify:dist`
   - **Build output directory:** `dist`
4. Configura las **Environment Variables** (Production y Preview):
   - `NODE_VERSION` = `24.16.0`
   - `COREPACK_ENABLE_DOWNLOAD_PROMPT` = `0`
   - `SITE_URL` = `https://<tu-subdominio>.pages.dev` (o `https://<tu-dominio-propio>` cuando configures un dominio personalizado)
   - `CONTENT_MODE` = `final` *(activar solo tras completar la sustitución de placeholders en Subfase 8B)*

---

## 2. Política de cabeceras (`public/_headers`)

Astro copia automáticamente `public/_headers` a `dist/_headers`. La fuente de verdad es [`deploy/headers.ts`](../deploy/headers.ts) y un test automático (`tests/phase8-handoff.test.ts`) garantiza que `public/_headers` no se desincronice de la política canónica:

- **Global (`/*`):** CSP estricta con `script-src 'none'`, `style-src 'self'`, `frame-ancestors 'none'`, `connect-src 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `X-Frame-Options: DENY` y `Cache-Control: public, max-age=0, must-revalidate`.
- **Inmutables (`/_astro/*`, `/fonts/*`):** `Cache-Control: public, max-age=31536000, immutable`.
- **Excepción CORP (`cross-origin`) para crawlers y tarjetas sociales:** `/og/*`, `/favicon.svg`, `/robots.txt` y `/sitemap.xml`.
- **CVs (`/cv/*`):** `Cache-Control: public, max-age=3600, must-revalidate`.

### Cuándo activar HSTS (`Strict-Transport-Security`)

Inicialmente `includeHsts` está en `false` para evitar bloqueos en pruebas preliminares. Cuando el dominio definitivo esté estable sobre HTTPS:

1. Regenera `public/_headers` con `buildHeaderRules({ includeHsts: true })` (sin `preload` inicialmente: `max-age=31536000; includeSubDomains`).
2. Actualiza la expectativa en `tests/phase8-handoff.test.ts` y valida el preview.

---

## 3. Verificación obligatoria post-despliegue (`curl -I`)

Sustituye `https://TU-URL` por tu URL real de Cloudflare Pages y ejecuta:

```bash
# 1. Home ES: verificar 200, CSP script-src 'none', CORP same-origin y X-Frame-Options DENY
curl -sSI https://TU-URL/

# 2. Home EN y un case study
curl -sSI https://TU-URL/en/
curl -sSI https://TU-URL/proyectos/proyecto-alfa/

# 3. Tarjeta Open Graph: verificar Cross-Origin-Resource-Policy: cross-origin y cache inmutable
curl -sSI https://TU-URL/og/default.png

# 4. Sitemap y robots: verificar CORP cross-origin y 200
curl -sSI https://TU-URL/sitemap.xml
curl -sSI https://TU-URL/robots.txt

# 5. Página 404 bilingüe: verificar código HTTP 404 real
curl -sSI https://TU-URL/ruta-que-no-existe-404/
```

---

## 4. QA manual final antes de compartir el enlace

- [ ] Navegar toda la home y al menos un case study ES/EN usando únicamente teclado (`Tab`, `Shift+Tab`, `Enter`): skip link visible al foco y orden lógico sin trampas de foco.
- [ ] Revisar con un lector de pantalla (NVDA / VoiceOver / Narrator): `lang` cambia correctamente entre ES y EN, `LanguageSwitcher` anuncia `"ES (Español)"` / `"EN (English)"`, y no hay enlaces ambiguos.
- [ ] Verificar a `320px` de ancho que no exista scroll horizontal.
- [ ] Confirmar en DevTools → Network: **0 peticiones de terceros**, **0 archivos `.js`**, **0 errores de CSP en consola**.
- [ ] Verificar tarjeta Open Graph en el validador de LinkedIn / OpenGraph.
