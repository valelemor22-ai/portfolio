# Portfolio Full Stack bilingüe

Sitio estático en **Astro 7 SSG**, **TypeScript estricto** y **CSS nativo**, bilingüe (ES/EN), exclusivamente en **modo oscuro** (`0 KB` de JavaScript en cliente) y diseñado para CSP estricta (`script-src 'none'`).

La especificación completa y el progreso por fases están en [`plan.md`](./plan.md).

## Requisitos de entorno

- **Node.js:** `24.16.0` (ver `.node-version`)
- **pnpm:** `12.19.0` gestionado vía **Corepack** (no usar `npm` ni `yarn`)

> En Windows, ejecuta siempre `corepack pnpm ...` en lugar de depender de un shim global de `pnpm`.

## Comandos principales

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm audit --audit-level high
corepack pnpm check
corepack pnpm test
corepack pnpm build
corepack pnpm verify:dist
corepack pnpm lhci
```

Desarrollo local:

```bash
corepack pnpm dev
corepack pnpm preview
```

## Documentación operativa

- [Guía de contenido bilingüe y CVs](./docs/CONTENT.md)
- [Guía de despliegue en Cloudflare Pages y verificación `curl -I`](./docs/DEPLOY.md)
- [Política de seguridad, CSP y cadena de suministro](./docs/SECURITY.md)
- [Contrato canónico de cabeceras HTTP](./deploy/README.md)

## Política de cadena de suministro

- Versiones exactas en `package.json` (sin rangos `^` ni `~`) y `pnpm-lock.yaml` versionado.
- `ignore-scripts=true` y cuarentena de 7 días (`minimumReleaseAge: 10080`) en `pnpm-workspace.yaml`.
- Resolución multi-arquitectura (`linux`/`win32`, `x64`) en el lockfile para binarios precompilados (`sharp`, `esbuild`).
- Acciones de CI fijadas por SHA de commit y `persist-credentials: false`.
