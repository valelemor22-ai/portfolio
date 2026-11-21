# Contrato de cabeceras HTTP y adaptadores de hosting

La fuente de verdad de seguridad HTTP y caché vive en [`deploy/headers.ts`](./headers.ts).

## Restricción crítica

El proveedor de hosting elegido en la **Fase 8** debe permitir cabeceras HTTP personalizadas (la CSP estricta nunca se aplica mediante `<meta>`). Proveedores compatibles:

- **Cloudflare Pages** (archivo `_headers` en `public/` o raíz de publicación)
- **Netlify** (archivo `_headers`)
- **Vercel** (archivo `vercel.json`)

**GitHub Pages queda descartado** salvo que exista un proxy inverso delante capaz de inyectar la política completa.

## Política canónica

- **CSP:** `script-src 'none'`, `style-src 'self'`, `default-src 'self'`, `connect-src 'none'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`, `media-src 'none'`, `worker-src 'none'`, `upgrade-insecure-requests`.
- **Aislamiento y endurecimiento:** `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `X-Frame-Options: DENY`.
- **CORP:** `Cross-Origin-Resource-Policy: same-origin` por defecto, con excepción `cross-origin` para `/og/*`, `/favicon.svg`, `/robots.txt` y `/sitemap.xml` para que los previsualizadores sociales (LinkedIn, X, Slack, Discord) y crawlers puedan cargar la tarjeta Open Graph.
- **HSTS:** solo se habilita (`includeHsts: true`) en Fase 8 cuando el dominio final esté estable sobre HTTPS, sin `preload` inicial.
- **Caché:** inmutable de 1 año en `/_astro/*`, `/fonts/*` y `/og/*`; `max-age=0, must-revalidate` en HTML; caché corta (`3600s`) en `/cv/*`.

## Materialización en Fase 8

No se crean `_headers` ni `vercel.json` hasta elegir proveedor. En Fase 8 se generará el adaptador correspondiente usando `formatCloudflareNetlifyHeaders` o `formatVercelHeadersConfig` y se verificará contra el preview real con `curl -I`.
