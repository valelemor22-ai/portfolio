# Plan — Portfolio Full Stack bilingüe

**Estado:** aprobado (revisado tras auditoría técnica y actualización comercial 2026-11-26)  
**Fecha:** 2026-11-19 (actualizado: 2026-11-26)  
**Fase actual:** Fase 8 completada en local (`contentMode: 'final'`, 6 proyectos reales con soporte `privateRepo` para software comercial privado, 12 certificaciones depuradas, CVs PDF reales ES/EN, 0 placeholders). Solo resta desplegar en Cloudflare Pages y verificar cabeceras con `curl -I`.  
**Implementación:** Fases 1 a 8 completadas y verificadas en local.

---

## 1. Objetivo

Diseñar e implementar un portfolio bilingüe para un Full Stack Developer, orientado a reclutadores técnicos y hiring managers.

El sitio debe demostrar criterio de ingeniería, no solo tecnologías. Para ello combina:

- Una propuesta de valor clara en el primer viewport.
- Proyectos presentados como mini case studies: problema, arquitectura y decisiones, retos, stack, repositorio y demo.
- Experiencia y educación.
- Stack agrupado por Frontend, Backend, Bases de datos y Herramientas.
- Contacto directo sin backend ni formularios.
- CV descargable por idioma.
- Enlaces a GitHub, LinkedIn y email.

### Principios

- Estático por defecto.
- TypeScript estricto.
- CSS nativo moderno.
- Dependencias mínimas y justificadas.
- Accesibilidad WCAG 2.2 AA.
- Seguridad por cabeceras y CSP estricta.
- Rendimiento medible.
- Contenido bilingüe con paridad verificada en build.

---

## 2. Decisiones cerradas

| Decisión | Valor |
|---|---|
| Framework | Astro 7.4.11, SSG |
| Package manager | pnpm 12.19.0 vía Corepack |
| Node | 24.16.0 |
| TypeScript | 6.0.3, estricto |
| Idioma por defecto | Español en `/` |
| Segundo idioma | Inglés en `/en/` |
| Contenido inicial | Placeholders tipados, sustitución posterior |
| Hosting | Cloudflare Pages (plan gratuito; cabeceras en `public/_headers`) |
| Fuentes | Geist Sans + Geist Mono, self-hosted |
| Tema visual | Solo modo oscuro (`dark-only`), `color-scheme: dark`, 0 KB de JS en cliente |
| Animaciones de navegación | View Transitions de documento nativas, sin JS |
| Resaltado de código | Desactivado para mantener CSP estricta |
| Archivo de proyectos | No; todos los proyectos se enlazan desde la home |
| Formularios | No; contacto mediante email y enlaces directos |
| Dependencias de UI | Ninguna |

### Restricción crítica del hosting

El host final debe permitir cabeceras HTTP personalizadas. Son compatibles:

- Cloudflare Pages.
- Vercel.
- Netlify.

GitHub Pages no permite CSP estricta por cabecera. Queda descartado salvo que se añada un proxy delante.

---

## 3. Flujo de trabajo

Antes de cada fase se enviará un brief con:

1. Qué se va a hacer y por qué.
2. Archivos que se tocarán.
3. Riesgos y decisiones técnicas.
4. Criterios de aceptación.
5. Qué queda fuera de la fase.

No se implementará una fase sin confirmación explícita. Al terminar se entregará evidencia:

- Comandos ejecutados.
- Resultados.
- Deuda pendiente.
- Checklist de seguridad y calidad.

Si aparece un conflicto entre requisitos, se parará y se presentarán opciones. No se relajará seguridad, accesibilidad o CSP en silencio.

---

## 4. Arquitectura

Separación en cuatro capas:

```text
Contenido      Markdown tipado + datos TS localizados
    ↓
Dominio       i18n, rutas, validación, SEO, JSON-LD, formatos
    ↓
Presentación  Astro components + CSS nativo + SVG inline
    ↓
Distribución  HTML estático, cabeceras, cache, CI
```

Flujo de build:

```text
pnpm build
  → Astro Content Collections valida frontmatter
  → validación de integridad bilingüe
  → generación de rutas ES/EN
  → render Markdown y componentes
  → validación de secciones obligatorias
  → generación de sitemap/robots
  → guard de CSP sobre dist/
  → HTML/CSS estático (0 JS en cliente)
```

### Decisiones estructurales

- **Sin islas, sin hidratación y 0 KB de JavaScript en cliente.** Al ser un sitio exclusivamente en modo oscuro, no requiere scripts de inicialización ni de toggle de tema, permitiendo endurecer la CSP a `script-src 'none'`.
- **Sin `<ClientRouter />`.** Astro lo descarta para CSP estricta porque inyecta scripts. Se usan transiciones de documento nativas:

  ```css
  @view-transition { navigation: auto; }
  ```

  Es CSS puro, cero JS, compatible con SSG y con `prefers-reduced-motion`. Si el navegador no la soporta, degrada a navegación normal.

- **Sin Astro Fonts API.** Genera un `<style>` inline que obligaría a hashes CSP. Se usará `@font-face` propio en CSS externo.
- **Sin Shiki.** Emite estilos inline y rompería `style-src 'self'`. Los bloques de código serán `<pre><code>` estilados con CSS, sin resaltado sintáctico. Si más adelante se necesita resaltado, se hará con un transformador basado en clases y CSS generado, nunca con `unsafe-inline`.
- **Sin MDX.** Markdown cubre el caso y evita `@astrojs/mdx`. Los case studies no necesitan componentes interactivos.
- **Sin página de archivo de proyectos.** Los 3 destacados y la lista de “otros proyectos” viven en la home; todos los proyectos publicados quedan enlazados desde allí. Esto evita páginas huérfanas y mantiene el foco de reclutador.

---

## 5. Stack cerrado y cadena de suministro

### Dependencias directas

| Paquete | Versión exacta | Tipo | Justificación |
|---|---:|---|---|
| `astro` | `7.4.11` | producción | SSG, Content Collections, i18n, imágenes, build |
| `sharp` | `0.35.5` | producción | Optimización local de imágenes responsive; sin scripts de instalación |
| `typescript` | `6.0.3` | desarrollo | Tipado estricto; compatible con el peer de `@astrojs/check` |
| `@astrojs/check` | `0.9.12` | desarrollo | Diagnóstico de `.astro` y TypeScript |
| `@types/node` | `24.19.2` | desarrollo | Tipos para `node:test` y scripts de build |
| `@lhci/cli` | `0.16.1` | desarrollo | Gate automático de Lighthouse en CI |

**Total: 2 dependencias de producción y 4 de desarrollo.** No hay dependencias de runtime en el navegador.

`pnpm` no es una dependencia del proyecto: se fija con Corepack.

```json
{
  "packageManager": "pnpm@12.19.0",
  "engines": {
    "node": ">=24.16.0 <25"
  }
}
```

### Por qué estas versiones y no las últimas

- Astro `7.4.13` es demasiado reciente para la cuarentena de 7 días; `7.4.11` cumple.
- `pnpm` `12.21.0` es demasiado reciente; `12.19.0` cumple y ya fue probado.
- TypeScript `7.0.2` no encaja con el peer `^5 || ^6` de `@astrojs/check`; `6.0.3` sí.
- `sharp` y `@lhci/cli` no tienen scripts de instalación.
- La combinación Astro 7.4.11 + TypeScript 6.0.3 + `@astrojs/check` 0.9.12 ya fue validada en un proyecto temporal: instalación, `astro build` y `astro check` pasan.

### Controles de instalación

`pnpm-workspace.yaml`:

```yaml
packages: []
minimumReleaseAge: 10080
ignoreScripts: true
saveExact: true
strictPeerDependencies: true
autoInstallPeers: false
supportedArchitectures:
  os:
    - linux
    - win32
  cpu:
    - x64
```

`.npmrc`:

```ini
ignore-scripts=true
save-exact=true
strict-peer-dependencies=true
auto-install-peers=false
engine-strict=true
```

Además:

- `pnpm-lock.yaml` obligatorio y versionado, con resolución multi-arquitectura (`linux` y `win32`, `x64`) para que binarios precompilados como `sharp` y `esbuild` funcionen con `ignore-scripts=true` tanto en local como en CI.
- CI instala con `pnpm install --frozen-lockfile`.
- Ningún paquete puede ejecutar scripts de instalación. Si alguno los necesita, se rechaza o se aprueba explícitamente y se añade a una allowlist.
- `minimumReleaseAge` se aplica también a transitivas. Si una transitiva nueva no cumple, se fija una versión anterior compatible; nunca se desactiva la cuarentena.
- `pnpm audit --audit-level high` en CI; los avisos moderados se documentan con plan de corrección.
- Dependabot mensual para los ecosistemas `npm` y `github-actions`, con `cooldown: { default-days: 7 }` alineado con la cuarentena de `pnpm`, y revisión del lockfile y del diff de scripts.
- Acciones de GitHub fijadas por SHA (no por tag) y `actions/checkout` con `persist-credentials: false`.
- Sin CDN, sin fuentes externas, sin analítica y sin scripts de terceros.

### Excluidos deliberadamente

`@astrojs/mdx`, `@astrojs/sitemap`, `@astrojs/rss`, librerías de iconos, Fontsource, Tailwind, React/Vue/Svelte, `date-fns`, `clsx`, `sanitize-html`, `schema-dts`, Vitest/Playwright, CLI de despliegue y cualquier helper que se pueda resolver con Astro, CSS, HTML o APIs web nativas.

---

## 6. Estructura de carpetas

```text
portfolio/
├─ .github/
│  ├─ workflows/ci.yml
│  └─ dependabot.yml
├─ deploy/
│  ├─ headers.ts              # política canónica de cabeceras
│  └─ README.md               # contrato y adaptadores por host
├─ docs/
│  ├─ CONTENT.md              # autoría bilingüe y checklist
│  ├─ DEPLOY.md
│  └─ SECURITY.md
├─ public/
│  ├─ cv/<locale>.pdf
│  ├─ fonts/geist-sans.woff2
│  ├─ fonts/geist-mono.woff2
│  ├─ fonts/OFL-Geist.txt
│  ├─ og/default.png
│  ├─ favicon.svg
│  └─ site.webmanifest
├─ scripts/
│  ├─ verify-dist.ts          # guard CSP, enlaces y placeholders
│  └─ check-content.ts        # solo si hace falta validación fuera de Astro
├─ src/
│  ├─ assets/                 # portadas fuente, OG editable
│  ├─ components/
│  │  ├─ layout/Header.astro
│  │  ├─ layout/Footer.astro
│  │  ├─ layout/LanguageSwitcher.astro
│  │  ├─ layout/SkipLink.astro
│  │  ├─ sections/Hero.astro
│  │  ├─ sections/SelectedProjects.astro
│  │  ├─ sections/OtherProjects.astro
│  │  ├─ sections/Experience.astro
│  │  ├─ sections/CertificationList.astro
│  │  ├─ sections/Stack.astro
│  │  ├─ sections/Contact.astro
│  │  ├─ project/ProjectCard.astro
│  │  ├─ project/ProjectMeta.astro
│  │  ├─ project/CaseStudyHeader.astro
│  │  ├─ seo/Seo.astro
│  │  ├─ seo/JsonLd.astro
│  │  └─ ui/Tag.astro
│  ├─ content/
│  │  └─ projects/
│  │     ├─ es/<slug>.md
│  │     └─ en/<slug>.md
│  ├─ content.config.ts
│  ├─ data/
│  │  ├─ profile.ts
│  │  ├─ experience.ts
│  │  ├─ education.ts
│  │  ├─ certifications.ts
│  │  ├─ stack.ts
│  │  └─ site.ts
│  ├─ i18n/
│  │  ├─ locales.ts
│  │  ├─ ui.ts
│  │  ├─ routes.ts
│  │  ├─ format.ts
│  │  └─ content-contract.ts
│  ├─ layouts/BaseLayout.astro
│  ├─ lib/
│  │  ├─ content.ts
│  │  ├─ content-integrity.ts
│  │  ├─ seo.ts
│  │  └─ jsonld.ts
│  ├─ pages/
│  │  ├─ index.astro
│  │  ├─ certificados/index.astro
│  │  ├─ proyectos/[slug].astro
│  │  ├─ en/index.astro
│  │  ├─ en/certificates/index.astro
│  │  ├─ en/projects/[slug].astro
│  │  ├─ sitemap.xml.ts
│  │  ├─ robots.txt.ts
│  │  └─ 404.astro
│  └─ styles/
│     ├─ tokens.css
│     ├─ reset.css
│     ├─ base.css
│     ├─ layout.css
│     └─ fonts.css
├─ tests/
│  ├─ routes.test.ts
│  ├─ content-integrity.test.ts
│  └─ format.test.ts
├─ astro.config.mjs
├─ lighthouserc.cjs
├─ package.json
├─ pnpm-lock.yaml
├─ pnpm-workspace.yaml
├─ tsconfig.json
└─ README.md
```

La home tendrá un único `404.astro` bilingüe: funciona para cualquier ruta y evita duplicar la página de error por idioma.

---

## 7. Modelo de contenido

### Schema exacto de proyectos

`src/content.config.ts`:

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/projects',
  }),
  schema: ({ image }) =>
    z
      .object({
        locale: z.enum(['es', 'en']),
        translationKey: z
          .string()
          .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
        title: z.string().min(8).max(90),
        summary: z.string().min(80).max(240),
        role: z.string().min(3).max(80),
        year: z.number().int().min(2018).max(2100),
        stack: z.array(z.string().min(1).max(40)).min(3).max(12),
        featured: z.boolean().default(false),
        order: z.number().int().nonnegative().default(100),
        cover: image().optional(),
        coverAlt: z.string().min(8).max(180).optional(),
        links: z
          .object({
            repo: z.string().url().startsWith('https://').optional(),
            demo: z.string().url().startsWith('https://').optional(),
          })
          .refine((links) => Boolean(links.repo || links.demo), {
            message: 'Debe existir al menos un enlace de repositorio o demo',
          }),
        seo: z
          .object({
            title: z.string().min(20).max(60).optional(),
            description: z.string().min(80).max(160).optional(),
          })
          .optional(),
        draft: z.boolean().default(false),
      })
      .refine((data) => Boolean(data.cover) === Boolean(data.coverAlt), {
        message: 'cover y coverAlt deben existir juntos',
        path: ['coverAlt'],
      }),
});

export const collections = { projects };
```

Cada proyecto tendrá dos archivos:

```text
src/content/projects/es/<slug>.md
src/content/projects/en/<slug>.md
```

El `id` del loader será `es/<slug>` o `en/<slug>`. La integridad comprobará que el `locale` del frontmatter coincide con la carpeta.

### Cuerpo Markdown obligatorio

Cada caso de estudio debe incluir exactamente estos H2, en este orden:

```text
ES: ## Problema
    ## Arquitectura y decisiones
    ## Retos
    ## Resultados

EN: ## Problem
    ## Architecture and decisions
    ## Challenges
    ## Outcomes
```

La página renderiza el Markdown y valida `headings` en build. Si falta una sección o el orden no coincide, el build falla. El H1 lo pone la página; el Markdown no debe incluir H1.

### Reglas de integridad bilingüe

Se validan en build, no solo en tests:

- Cada `translationKey` tiene exactamente una entrada `es` y una `en`.
- No hay `translationKey` duplicados ni slugs duplicados por locale.
- `locale` coincide con la carpeta.
- `stack`, `featured`, `privateRepo` y `order` coinciden entre ambas traducciones.
- Hay exactamente 3 proyectos `featured` por locale cuando existan al menos 3; los demás van a “otros proyectos”.
- `order` es único dentro de cada locale.
- Todos los proyectos publicados aparecen en la home: destacados o lista compacta.
- Cada proyecto tiene al menos `links.repo`, `links.demo` o `privateRepo: true` (decisión aprobada el 2026-11-26 para repositorios comerciales privados sin exponer enlaces `404`; si `privateRepo: true`, se omite `links.repo` y se añade `links.demo` conforme se publique cada entorno sandbox).
- Las secciones obligatorias están presentes en ambos idiomas.
- El cuerpo Markdown no contiene HTML crudo ni enlaces fuera de esquemas permitidos (`https://`, `mailto:`, `/`, `#`).
- Ningún proyecto borrador se renderiza en producción.
- Todos los assets referenciados existen (incluyendo `public/cv/es.pdf` y `public/cv/en.pdf`).
- En modo contenido final, no quedan tokens de placeholder.

### Datos tipados fuera de Content Collections

- `profile.ts`: nombre, rol, propuesta de valor, ubicación, disponibilidad, email, GitHub, LinkedIn y CV por idioma.
- `experience.ts`: empresa, rol localizado, fechas ISO, ubicación, resumen, logros y stack.
- `education.ts`: centro, titulación, fechas y detalles localizados.
- `certifications.ts`: título localizado, emisor, fecha ISO de emisión/vencimiento, ID y URL de verificación `https://`, ruta opcional de PDF local (`/certificates/<slug>.pdf`), competencias y resumen opcional.
- `stack.ts`: grupos Frontend, Backend, Bases de datos y Herramientas, con etiquetas localizadas.
- `ui.ts`: diccionario de interfaz ES/EN.
- `routes.ts`: constructores de rutas tipados.
- `format.ts`: fechas con `Intl.DateTimeFormat`, sin `date-fns`.

Estos módulos (`profile.ts`, `experience.ts`, `education.ts`, `stack.ts`) se validan en build desde `src/lib/content-integrity.ts` (y tests dedicados): formato de fechas ISO válidas (`YYYY-MM`), paridad bilingüe ES/EN, URLs `https://`, formato de email y existencia física de los CVs en `public/cv/`. En Fase 8, antes de publicar los CVs reales, se auditarán tamaño y eliminación de metadatos privados en los PDFs.

Los placeholders estarán marcados de forma explícita y un guard de contenido final impedirá publicar `TODO`, `example.com` o textos de ejemplo.

---

## 8. i18n y rutas

Configuración Astro:

```js
i18n: {
  defaultLocale: 'es',
  locales: ['es', 'en'],
  routing: {
    prefixDefaultLocale: false,
  },
}
```

Mapa de rutas:

```text
ES  /                         /certificados/           /proyectos/<slug>/       /sitemap.xml
EN  /en/                      /en/certificates/        /en/projects/<slug>/     /sitemap.xml
```

Reglas:

- Sin redirección automática por idioma. La raíz siempre es ES; el cambio es explícito.
- El selector de idioma enlaza a la página equivalente, no siempre a la home.
- En proyectos, el equivalente se resuelve por `translationKey`.
- `hreflang` recíproco en todas las páginas, con `x-default` apuntando a ES.
- `lang` correcto en `<html>`; los nombres de idioma en el selector llevan `lang`.
- Anchors de navegación estables y neutrales: `#work`, `#experience`, `#stack`, `#contact`.
- Fechas y textos localizados con `Intl`, sin duplicar lógica.

---

## 9. Sistema visual

### Paleta (modo oscuro único)

El sitio opera exclusivamente en modo oscuro (`color-scheme: dark;` en `:root`), sin selector de tema ni modo claro, eliminando JavaScript en el cliente y cualquier riesgo de FOUC.

| Token | Oscuro |
|---|---|
| `--bg` | `#0A0B0D` |
| `--surface-1` | `#12151A` |
| `--surface-2` | `#171B21` |
| `--border` | `#262B33` |
| `--text` | `#F4F6F8` |
| `--text-secondary` | `#A8B0BC` |
| `--text-muted` | `#7C8595` |
| `--accent` | `#8AB4FF` |
| `--accent-contrast` | `#08101F` |
| `--focus` | `#8AB4FF` |

Contrastes ya verificados en la paleta oscura: texto principal >16:1, secundario >7:1, muted >4.9:1, acento >6.3:1 sobre fondos. El texto sobre botones de acento supera 6.7:1. La Fase 2 repetirá la comprobación con los tokens finales.

### Tipografía

- **Geist Sans variable** para UI y lectura.
- **Geist Mono variable** solo para badges, fechas, stack y detalles técnicos.
- Archivos WOFF2 self-hosted, con licencia OFL incluida.
- `@font-face` propio, sin Astro Fonts API.
- Preload solo de Geist Sans; Mono se carga cuando se usa.
- `font-display: swap`, métricas de fallback ajustadas y line-height estable para evitar CLS.
- Escala fluida con `clamp()`; medida de lectura máxima ~68ch.

### Layout y movimiento

- Ancho máximo ~1120px, grid de 12 columnas en desktop, una columna en móvil.
- Espaciado generoso, bordes de 1px de bajo contraste, superficies elevadas muy sutiles.
- Sin sombras grandes, sin neones, sin gradientes decorativos.
- Container queries en tarjetas y grupos de stack.
- Microinteracciones de 150–200ms sobre color, borde y transformaciones de 1–2px.
- `prefers-reduced-motion` desactiva transiciones y view transitions.
- Header sticky con superficie sólida y borde, sin blur excesivo.
- Navegación móvil sin JavaScript: layout con `flex-wrap` limpio en dos filas desde 320px (fila superior con nombre y selector de idioma; fila inferior con los 4 enlaces de sección visibles), evitando `<details>` y estados abiertos atrapados al navegar por anclas.
- Iconos como SVG inline con `currentColor`; sin librería.

### Estructura de la home

1. Header con nombre, navegación y selector de idioma.
2. Hero: rol, propuesta de valor, stack principal, CV, GitHub, LinkedIn y email.
3. 3 proyectos destacados en formato mini case study.
4. “Otros proyectos” en lista compacta.
5. Experiencia y educación.
6. Stack agrupado por Frontend, Backend, Bases de datos y Herramientas.
7. Contacto directo sin formulario.
8. Footer con enlaces y atribución de fuentes.

---

## 10. Seguridad y CSP

Política objetivo, siempre como cabecera HTTP, nunca como `<meta>`:

```http
Content-Security-Policy: default-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; manifest-src 'self'; media-src 'none'; worker-src 'none'; upgrade-insecure-requests
```

Cabeceras complementarias:

```http
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

Excepción necesaria de CORP para recursos consumidos por crawlers y previsualizadores externos: en `/og/*`, `/favicon.svg`, `/robots.txt` y `/sitemap.xml` se enviará `Cross-Origin-Resource-Policy: cross-origin` (manteniendo `same-origin` en el resto de rutas).

HSTS solo se activa cuando el dominio propio esté estable y con HTTPS; no se usará `preload` inicialmente.

Cómo se mantiene la CSP estricta (`script-src 'none'`):

- `build.inlineStylesheets: 'never'`.
- `vite.build.assetsInlineLimit: 0` para que ningún asset pequeño se incruste inline.
- `prefetch: false` para evitar scripts automáticos de Astro.
- Cero JavaScript en el cliente: al ser modo oscuro exclusivo no existe script de tema ni acceso a `localStorage`.
- `markdown.syntaxHighlight: false`.
- Sin `<ClientRouter />`.
- Sin estilos inline, sin `style="..."`, sin event handlers inline.
- JSON-LD se emite como `<script type="application/ld+json">`. Es un data block no ejecutable compatible con `script-src 'none'`. Su serializador en `src/lib/jsonld.ts` escapa obligatoriamente `<`, `>` y `&` a `\u003c`, `\u003e` y `\u0026` para impedir el cierre prematuro de la etiqueta `<script>`.
- Un guard sobre `dist/` (`scripts/verify-dist.ts`) fallará el build si encuentra:
  - `<style>`, atributos `style=` (incluidos los de `<svg>` inline) o atributos `on*=`.
  - Cualquier `<script>` ejecutable (con o sin `src`, o sin `type="application/ld+json"`).
  - Un bloque `<script type="application/ld+json">` cuyo contenido no sea JSON válido con `JSON.parse()` o que contenga `<` literal.
  - Atributos `href`/`src` fuera de la *allowlist* de esquemas (`https://`, `mailto:`, `/`, `#`) tras decodificar entidades HTML.
  - Enlaces externos (`https://`) sin `rel="noopener noreferrer"`.
  - Ausencia de `dist/404.html` en raíz, falta de `<meta name="robots" content="noindex">` en 404, o presencia de `/404` en `dist/sitemap.xml`.

### Adaptadores de hosting

La política canónica vivirá en `deploy/headers.ts`. En Fase 6 se implementa y se prueba el contrato; en Fase 8, cuando se elija host, se materializa como `_headers` para Cloudflare/Netlify o `vercel.json` para Vercel y se verifica con `curl -I` sobre el preview. Hasta entonces no se puede certificar la cabecera real, solo la política y el HTML.

### Cache previsto

- `/_astro/*`, `/fonts/*`, `/og/*`: `public, max-age=31536000, immutable`.
- HTML: `public, max-age=0, must-revalidate`.
- CV: cache corta o nombre versionado.

Si el host final no permite cabeceras, no se cumple el requisito de CSP y habrá que cambiar de host o añadir un proxy.

---

## 11. SEO, accesibilidad y rendimiento

### SEO

- Canonical absoluto en cada página, construido desde `Astro.site`.
- Alternates `hreflang` recíprocos ES/EN y `x-default`.
- Open Graph y Twitter Card con imagen base 1200×630; sin generación dinámica para no añadir complejidad.
- JSON-LD `Person` con nombre, rol, URL, `sameAs` GitHub/LinkedIn y `knowsAbout`.
- Sitemap nativo generado con endpoint Astro, con alternates de idioma.
- `robots.txt` generado desde `Astro.site`.
- 404 bilingüe con `noindex`.
- Títulos y descripciones localizados; sin keyword stuffing.
- Sin páginas huérfanas: todos los proyectos publicados enlazados desde la home.

### Accesibilidad

- Objetivo WCAG 2.2 AA.
- HTML semántico, landmarks, un H1 por página y jerarquía correcta.
- Skip link visible al foco.
- Foco visible en todos los interactivos, con contraste ≥3:1.
- Navegación completa por teclado.
- Modo oscuro único con `color-scheme: dark` y contraste WCAG 2.2 AA verificado en todos los estados.
- Selector de idioma como enlace, con `hreflang` y `lang`.
- Enlaces externos sin abrir pestañas nuevas por defecto; si se abre, se indica. Todos los enlaces externos `https://` llevarán `rel="noopener noreferrer"`.
- Imágenes con alt obligatorio en portadas; iconos decorativos `aria-hidden`.
- Información nunca solo por color.
- `prefers-reduced-motion` respetado.
- Revisión manual con teclado y al menos un lector de pantalla.

### Rendimiento

- Cero frameworks y 0 KB de JavaScript en el cliente (sitio 100% HTML + CSS estático).
- CSS externo, sin estilos inline.
- Dos fuentes WOFF2 (~140KB total) self-hosted y preload de la principal.
- Imágenes responsive con `Image`/`Picture`, AVIF/WebP, `width`/`height` explícitos, `sizes`, `aspect-ratio` por CSS externo (sin `style="..."` inline) y lazy loading salvo above-the-fold.
- Sin peticiones de terceros.
- Objetivos Lighthouse ≥95 en Performance, Accessibility, Best Practices y SEO, en móvil y desktop.
- Objetivos de campo: LCP <2.5s, CLS <0.1, INP <200ms.
- Cache agresiva de assets con hash y fuentes versionadas.

---

## 12. Testing y CI

Comandos previstos:

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm audit --audit-level high
corepack pnpm check
corepack pnpm test
corepack pnpm build
corepack pnpm verify:dist
corepack pnpm lhci
```

- **Tests:** `node:test` nativo de Node 24, sin Vitest. Node ejecuta `.test.ts` con type stripping; ya verificado localmente.
- **Typecheck:** `pnpm check` ejecuta `astro sync && astro check` con `astro/tsconfigs/strict`, `noUncheckedIndexedAccess` y pruebas de tipos (garantiza que `.astro/types.d.ts` exista antes de validar en checkouts limpios de CI).
- **Guard de distribución:** escanea `dist/` en busca de violaciones CSP (`script-src 'none'`, `style-src 'self'`), JSON-LD malformado o sin escapar, esquemas `href`/`src` fuera de allowlist, enlaces externos sin `rel="noopener noreferrer"`, enlaces internos rotos, `dist/404.html` (`noindex` y fuera de sitemap), assets inexistentes y placeholders en modo final.
- **CI:** GitHub Actions con Node 24.16.0, Corepack y pnpm 12.19.0; acciones fijadas por SHA; `actions/checkout` con `persist-credentials: false`; permisos `contents: read`; sin secretos.
- **Lighthouse CI:** `@lhci/cli` con `staticDistDir: dist`, 3 ejecuciones y assert ≥0.95 en las cuatro categorías. LHCI valida HTML/CSS/accesibilidad/SEO; las cabeceras se validan aparte en el preview del host.
- **Dependabot:** actualizaciones mensuales agrupadas para `npm` y `github-actions`, con `cooldown: { default-days: 7 }` alineado con `minimumReleaseAge`.
- **Política de fallo:** audit con high/critical, typecheck, tests, build, guard o Lighthouse por debajo del umbral rompen CI. No se ignoran silenciosamente.

---

## 13. Plan por fases

### Fase 0 — Aprobación del plan

- **Qué:** revisar la especificación y cerrar las decisiones propuestas.
- **Por qué:** evitar retrabajo y congelar el contrato de arquitectura.
- **Gate:** aprobación explícita. Sin código.
- **Estado:** completada.

### Fase 1 — Bootstrap seguro

- **Qué:** repositorio, `package.json`, `pnpm-workspace.yaml`, `.npmrc`, `.node-version`, `tsconfig`, `astro.config`, página mínima, lockfile y CI base.
- **Por qué:** validar cadena de suministro, versiones y build antes de diseñar.
- **Gate:** `install --frozen-lockfile`, `check`, `build` y `audit` pasan; exactamente 6 dependencias directas; ningún script de instalación ejecutado.
- **Estado:** completada (2026-11-20).

### Fase 2 — Base visual y shell accesible

- **Qué:** tokens (modo oscuro único con `color-scheme: dark`), reset, fuentes, `BaseLayout`, header, footer, skip link, view transitions, 404 y navegación responsive (`flex-wrap` sin `<details>`).
- **Por qué:** fijar el sistema visual y la base de accesibilidad antes de secciones.
- **Gate:** sin FOUC; 0 KB de JS en el cliente; foco visible; reduced motion; contraste verificado en paleta oscura; cero estilos/scripts inline; sin overflow a 320px.
- **Estado:** completada (2026-11-20).

### Fase 3 — Contenido, i18n y validadores

- **Qué:** `content.config.ts`, 3 proyectos placeholder por idioma, datos de perfil/experiencia/educación/stack, diccionario UI, rutas, integridad bilingüe (incluyendo `src/data/*.ts`, existencia de CVs y prohibición de HTML crudo en Markdown) y tests.
- **Por qué:** el contenido y sus reglas son el contrato de las páginas.
- **Gate:** schema estricto; ambos idiomas; secciones obligatorias; `src/data/*.ts` y Markdown sin HTML crudo validados en build; tests de rutas, fechas e integridad; fixtures inválidas fallan con mensajes claros.
- **Estado:** completada (2026-11-20).

### Fase 4 — Home recruiter-first

- **Qué:** Hero, 3 destacados, otros proyectos, experiencia/educación, stack y contacto.
- **Por qué:** es la página principal y el recorrido de decisión del reclutador.
- **Gate:** orden y jerarquía correctos; CV, GitHub, LinkedIn y email visibles; todos los proyectos enlazados; responsive; teclado; sin métricas inventadas.
- **Estado:** completada (2026-11-20).

### Fase 5 — Case studies

- **Qué:** rutas dinámicas ES/EN, render Markdown, cabecera de proyecto, portada responsive, stack, repo/demo, selector de idioma equivalente y 404.
- **Por qué:** demostrar criterio técnico, no solo tecnologías.
- **Gate:** cada proyecto en ambos idiomas; H2 obligatorios; canonical/hreflang; sin enlaces rotos; sin estilos inline desde Markdown ni imágenes; todos los proyectos alcanzables desde la home.
- **Estado:** completada (2026-11-21).

### Fase 6 — SEO, CSP y hardening

- **Qué:** componente SEO, OG, JSON-LD Person con serialización segura, sitemap, robots, contrato de cabeceras (`script-src 'none'` y excepción CORP `cross-origin` para `/og/*`) y `verify-dist`.
- **Por qué:** cerrar seguridad y descubribilidad antes de desplegar.
- **Gate:** CSP canónica documentada; build sin violaciones inline ni scripts ejecutables; sitemap completo sin `/404`; `dist/404.html` con `noindex`; JSON-LD válido y escapado; allowlist de esquemas y `rel="noopener noreferrer"` verificados; canonical/hreflang en todas las páginas; guard funcionando.
- **Estado:** completada (2026-11-21).

### Fase 7 — CI, Lighthouse y calidad

- **Qué:** workflow completo (`persist-credentials: false`, `astro sync && astro check`), audit, tests, build, guard, LHCI y Dependabot (`npm` + `github-actions` con `cooldown: 7d`).
- **Por qué:** convertir los criterios de calidad en un gate reproducible.
- **Gate:** CI verde; audit sin high/critical; Lighthouse ≥95 en las cuatro categorías; sin nuevas dependencias directas.
- **Estado:** completada (2026-11-21).

### Fase 8 — Host, contenido final, despliegue y handoff

- **Qué:** elegir host, materializar sus cabeceras, configurar `SITE_URL`, sustituir placeholders por datos reales, CVs (con limpieza previa de metadatos privados en los PDFs), enlaces y capturas; QA final y documentación.
- **Por qué:** cerrar el requisito de seguridad real y evitar publicar contenido de ejemplo.
- **Gate:** cero placeholders; PDFs de CV auditados sin metadatos privados; cabeceras verificadas con `curl -I` (incluyendo CSP `script-src 'none'` y CORP `cross-origin` en `/og/default.png`); 404 correcto; Lighthouse ≥95 en preview; teclado y lector de pantalla revisados; README, autoría, despliegue y política de dependencias documentados.
- **Estado:** completada en local (2026-11-23: Cloudflare Pages `public/_headers`, `docs/{CONTENT,DEPLOY,SECURITY}.md`, perfil real, 11 certificaciones depuradas con 9 PDFs alojados en `public/certificates/` y 7 enlaces oficiales `ude.my`, 4 proyectos reales, `public/cv/{es,en}.pdf` limpios y `contentMode: 'final'` con 0 placeholders). Pendiente solo verificación `curl -I` tras publicar en Cloudflare Pages.

---

## 14. Checklist de seguridad y calidad por fase

| Fase | Seguridad | Calidad |
|---|---|---|
| 1 | Versiones exactas, lockfile multi-arquitectura, cuarentena, `ignore-scripts`, sin scripts de instalación, `persist-credentials: false` | Instalación reproducible, `astro sync && astro check`, build y test |
| 2 | 0 KB de JS en cliente, sin inline, compatible con `script-src 'none'` | Sin FOUC, contraste oscuro, teclado, reduced motion, responsive sin `<details>` |
| 3 | Contenido confiable, URLs HTTPS, sin HTML/scripts crudos en Markdown, validación de `src/data/*.ts` | Schema, paridad bilingüe, secciones, tests |
| 4 | Enlaces externos con `rel="noopener noreferrer"`, sin formularios, CV y datos reales | Recorrido de reclutador, jerarquía, accesibilidad |
| 5 | Markdown e imágenes sin estilos inline, imágenes con alt | Case studies completos, hreflang, enlaces internos |
| 6 | CSP `script-src 'none'`, excepción CORP en `/og/*`, guard de `dist` (allowlist + 404), JSON-LD escapado | SEO técnico, sitemap, canonical, metadatos |
| 7 | Audit, acciones fijadas por SHA, `persist-credentials: false`, Dependabot con `cooldown`, sin secretos | CI reproducible, Lighthouse ≥95 |
| 8 | Cabeceras reales, cache, HSTS, PDFs sin metadatos privados, contenido sin placeholders | QA cross-browser, lector de pantalla, documentación |

**Definición de terminado global:** cada fase debe pasar `check`, `test`, `build`, `audit` y `verify:dist`; no puede introducir dependencias directas nuevas sin justificación; no puede añadir scripts/estilos inline ni peticiones de terceros; y debe dejar la accesibilidad y el contenido bilingüe en el estado acordado.

---

## 15. Riesgos y decisiones abiertas

1. **Host sin cabeceras.** Si se elige GitHub Pages, la CSP estricta no se puede cumplir. La decisión final debe ser un host con cabeceras personalizadas o un proxy.
2. **Dominio final.** `SITE_URL` queda pendiente; canonical, sitemap y OG necesitan el valor definitivo antes de Fase 8.
3. **Contenido real.** CV, email, GitHub, LinkedIn, experiencia, educación, proyectos y capturas llegarán después. Los placeholders estarán marcados y no se publicarán como finales.
4. **Sin resaltado sintáctico.** Es consecuencia directa de la CSP estricta y de Shiki. Si se necesita, se resolverá con una estrategia class-based aprobada, sin `unsafe-inline`.
5. **View transitions nativas.** Cubren Chrome/Edge y degradan con elegancia en navegadores sin soporte; no habrá router JS.
6. **Sin archivo de proyectos.** Todos los proyectos se enlazan desde la home. Si se quiere un archivo, se añade como extensión de Fase 4.
7. **LHCI como dependencia dev.** Añade árbol transitivo solo en desarrollo/CI. Si se prefiere el mínimo absoluto, se puede quitar y hacer Lighthouse manual, pero el gate automático será más débil.
8. **Fuentes Geist.** Se fijan como elección visual; si se prefiere Inter + JetBrains Mono, se cambia antes de Fase 2.

---

## 16. Brief de Fase 1

### Objetivo

Crear la base reproducible del proyecto: repositorio, dependencias exactas, configuración de Astro y TypeScript, controles de instalación, primer build estático y CI mínima.

### Por qué

Antes de diseñar o escribir contenido, hay que demostrar que:

- La cadena de suministro está cerrada y bloqueada.
- Las versiones elegidas conviven correctamente.
- `pnpm` instala sin ejecutar scripts.
- Astro compila en modo estático.
- El typecheck funciona.
- La base se puede reproducir en CI sin pasos manuales.

Si esto falla, no tiene sentido avanzar con la UI.

### Entregables

```text
portfolio/
├─ .github/workflows/ci.yml
├─ .gitignore
├─ .npmrc
├─ .node-version
├─ package.json
├─ pnpm-lock.yaml
├─ pnpm-workspace.yaml
├─ astro.config.mjs
├─ tsconfig.json
├─ tests/bootstrap.test.ts
├─ src/pages/index.astro
└─ README.md
```

También se inicializará el repositorio Git local si sigue sin existir.

### Configuración

- Astro `7.4.11`, `sharp` `0.35.5`.
- TypeScript `6.0.3`, `@astrojs/check` `0.9.12`, `@types/node` `24.19.2`, `@lhci/cli` `0.16.1`.
- Node `24.16.0`, pnpm `12.19.0` vía Corepack.
- Sin `^`, sin `~`, sin rangos.
- `ignore-scripts=true`, `save-exact=true`, cuarentena de 7 días y `supportedArchitectures` (`linux`/`win32`, `x64`) en `pnpm-workspace.yaml`.
- Script `"check": "astro sync && astro check"` en `package.json`.
- `astro.config.mjs`: `output: 'static'`, `site` con placeholder controlado, `build.format: 'directory'`, `trailingSlash: 'always'`, `markdown.syntaxHighlight: false`, `prefetch: false`, `build.inlineStylesheets: 'never'`, `vite.build.assetsInlineLimit: 0`.
- `tsconfig.json` extendiendo `astro/tsconfigs/strict`, con `noUncheckedIndexedAccess` y `allowImportingTsExtensions`.
- Página inicial mínima, solo para validar el pipeline.

### Validaciones de seguridad

- Confirmar que la instalación no ejecuta ningún script.
- Confirmar que `sharp` carga correctamente sin scripts de instalación.
- Confirmar que el lockfile contiene versiones resueltas e integridades.
- Confirmar que no hay dependencias directas fuera de las seis aprobadas.
- Ejecutar `pnpm audit --audit-level high`.
- Test mínimo que verifique versiones y configuración del bootstrap.
- CI inicial sin secretos, con permisos de solo lectura, `actions/checkout` con `persist-credentials: false` y acciones fijadas por SHA.

### Criterios de aceptación

Debe pasar:

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm audit --audit-level high
corepack pnpm check
corepack pnpm test
corepack pnpm build
```

Y además:

- `dist/index.html` existe.
- `astro check` termina con 0 errores.
- El test de bootstrap pasa.
- El lockfile está versionado.
- No se ejecutó ningún script de instalación.
- No se añadió ninguna dependencia no aprobada.
- La CI inicial refleja estos mismos comandos.

### Fuera de alcance

- Tokens, colores, fuentes y diseño visual.
- Header, hero, proyectos, experiencia o contacto.
- Content Collections y contenido real.
- Cabeceras CSP y adaptadores de hosting.
- Lighthouse CI.
- Despliegue.

### Riesgos a vigilar

- `@lhci/cli` puede resolver alguna transitiva demasiado reciente para la cuarentena. Si ocurre, se parará y se propondrá fijar una versión anterior compatible; no se desactivará `minimumReleaseAge`.
- Corepack en Windows ya fue verificado con `corepack pnpm`; se dejará documentado para evitar depender de un shim global.
- No se usará `pnpm create astro` ni plantillas remotas: el scaffold será manual para no introducir archivos o dependencias fuera del plan.

---

## 17. Aprobación

El plan fue aprobado el 2026-11-19.

### Registro de cambios aprobados

- **2026-11-20 (Auditoría técnica y modo oscuro):** Se adopta modo oscuro exclusivo (*dark-only*, `color-scheme: dark`, 0 KB de JS en cliente) endureciendo la CSP a `script-src 'none'` y eliminando los archivos de toggle de tema. Se incorporan las correcciones de seguridad (escape de JSON-LD, excepción `Cross-Origin-Resource-Policy: cross-origin` para `/og/*`, prohibición de HTML crudo en Markdown + allowlist de esquemas y `rel="noopener noreferrer"` en `verify-dist.ts`, `persist-credentials: false` en CI + Dependabot `npm`/`github-actions` con `cooldown: 7d`, `supportedArchitectures` en `pnpm-workspace.yaml`) y las mejoras técnicas (`astro sync && astro check`, navegación móvil `flex-wrap` sin `<details>`, validación de `src/data/*.ts` + auditoría de PDFs, y validación explícita de `dist/404.html`).
- **2026-11-20 (Fase 1 — override temporal en transitiva de dev):** Se aprueba `overrides: { "get-uri>basic-ftp": "6.2.6" }` en `pnpm-workspace.yaml` para resolver `GHSA-c475-qrg2-pj4r` (high) y dos advisories moderados en `basic-ftp@5.3.1` mientras `get-uri@8.0.2` (publicado `2026-11-16`) cumple la cuarentena de 7 días. Retirable a partir del `2026-11-24`.
- **2026-11-21 (Fase 8 — Subfase 8A):** Se aprueba **Cloudflare Pages** (plan gratuito) como proveedor de hosting, materializando `public/_headers` sincronizado con `deploy/headers.ts` (HSTS opt-in hasta dominio estable), documentación operativa `docs/{CONTENT,DEPLOY,SECURITY}.md` y auditoría de tamaño/privacidad de PDFs.
- **2026-11-21 (Ampliación aprobada — Certificados):** Al contar con más de 7 certificaciones, se añade página dedicada bilingüe `/certificados/` (ES) y `/en/certificates/` (EN), enlazada desde el header (`Certificados` / `Certifications`) y desde Educación en la home, alimentada por `src/data/certifications.ts` validado en build, con `canonical`/`hreflang`, `sitemap.xml` y cobertura en Lighthouse CI.
- **2026-11-29 (Retiro de override temporal):** Se retira `overrides: { "get-uri>basic-ftp": "6.2.6" }` de `pnpm-workspace.yaml` y se regeneran resoluciones transitivas en `pnpm-lock.yaml` (`proxy-agent@8.0.3` → `pac-proxy-agent@9.1.1` → `get-uri@8.0.2` → `basic-ftp@6.2.6`) manteniendo `minimumReleaseAge: 10080`, `ignoreScripts: true`, las 6 dependencias directas exactas y 0 vulnerabilidades en `audit`.

La Fase 1 se completó el 2026-11-20 con todos sus gates en verde. La Fase 2 está pendiente de brief y confirmación explícita. En cada fase se repetirá el mismo gate: brief, confirmación, implementación, evidencia y aprobación antes de avanzar.
