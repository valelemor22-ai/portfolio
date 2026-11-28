# Guía de autoría de contenido bilingüe (`docs/CONTENT.md`)

Este documento explica cómo sustituir los placeholders iniciales por tu contenido real y cómo mantener la paridad ES/EN sin romper el build.

---

## 1. Dónde editar cada tipo de dato

| Contenido | Archivo(s) | Qué se valida automáticamente en build |
|---|---|---|
| Perfil, rol, propuesta de valor, email, GitHub, LinkedIn, CV | `src/data/profile.ts` | Email válido, URLs `https://`, campos ES/EN no vacíos, existencia de `public/cv/{es,en}.pdf` |
| Experiencia laboral | `src/data/experience.ts` | Fechas ISO `YYYY-MM` válidas (`startDate <= endDate`), paridad en número de logros ES/EN, stack no vacío |
| Educación | `src/data/education.ts` | Fechas ISO `YYYY-MM` válidas, textos ES/EN no vacíos |
| Certificaciones (`/certificados/` y `/en/certificates/`) | `src/data/certifications.ts` y `public/certificates/<id>.pdf` (opcional) | IDs únicos, fechas ISO `YYYY-MM` (`issueDate <= expirationDate`), URLs `https://`, PDFs locales `< 1.5 MB` limpios de metadatos privados, títulos/resúmenes ES/EN y `skills` no vacíos |
| Stack técnico (4 grupos) | `src/data/stack.ts` | Presencia obligatoria de `frontend`, `backend`, `databases`, `tools` y etiquetas ES/EN |
| Modo de contenido | `src/data/site.ts` | Cambia de `'placeholder'` a `'final'` al terminar la sustitución |
| Proyectos / case studies | `src/content/projects/es/<slug>.md` y `src/content/projects/en/<slug>.md` | Schema Zod + paridad 1:1 por `translationKey` + 4 `H2` exactos + sin HTML crudo |
| Portadas de proyectos | `src/assets/projects/*.png` (o `.webp`/`.jpg`) | Referenciadas por ruta relativa desde el frontmatter junto con `coverAlt` obligatorio |
| Tarjeta Open Graph | `public/og/default.png` | Imagen PNG `1200×630` en paleta oscura |
| CVs descargables | `public/cv/es.pdf` y `public/cv/en.pdf` | Cabecera `%PDF-`, tamaño `< 1.5 MB` y ausencia de rutas locales / metadatos privados |

---

## 2. Contrato de un proyecto bilingüe (Case Study)

Cada proyecto publicado **debe tener exactamente dos archivos** con el mismo `translationKey`:

- Español: `src/content/projects/es/<slug-es>.md`
- Inglés: `src/content/projects/en/<slug-en>.md`

### Frontmatter obligatorio

- `locale`: `'es'` o `'en'` (debe coincidir con la carpeta).
- `translationKey`: identificador `kebab-case` único compartido por ambas traducciones.
- `title`: 8–90 caracteres.
- `summary`: 80–240 caracteres.
- `role`: 3–80 caracteres.
- `year`: entero entre 2018 y 2100 (debe coincidir entre ES y EN).
- `stack`: 3–12 tecnologías (el array debe ser idéntico entre ES y EN).
- `featured`: booleano idéntico entre ES y EN. Cuando existan 3 o más proyectos publicados, **deben ser exactamente 3 `featured: true`** (el resto pasa automáticamente a *Otros proyectos*).
- `order`: entero `>= 0` único por idioma e idéntico entre ES y EN.
- `privateRepo`: booleano opcional (`default: false`, idéntico entre ES y EN) para sistemas comerciales con código propietario. Si es `true`, **no debe definirse `links.repo`** (evita `404`) y el proyecto muestra la etiqueta `Código privado` / `Private codebase`, pudiendo acompañarse de `links.demo` cuando el entorno sandbox esté publicado.
- `links`: `repo` y/o `demo` empezando por `https://` (obligatorio al menos uno cuando `privateRepo` es `false`).
- `cover` y `coverAlt`: opcionales, pero si se define uno, el otro es obligatorio (`coverAlt` de 8–180 caracteres).
- `draft`: si es `true`, el proyecto se excluye de producción y del sitemap.

### Encabezados `H2` obligatorios (orden exacto, sin `H1`)

El `H1` lo renderiza la página. El cuerpo Markdown **no puede incluir `H1` ni HTML crudo** (`<div>`, `<span>`, `<style>`, `<script>`, etc.) y solo admite enlaces `https://`, `mailto:`, `/` o `#`.

- **Español (`es`):**
  1. `## Problema`
  2. `## Arquitectura y decisiones`
  3. `## Retos`
  4. `## Resultados`
- **Inglés (`en`):**
  1. `## Problem`
  2. `## Architecture and decisions`
  3. `## Challenges`
  4. `## Outcomes`

---

## 3. Limpieza de metadatos privados en los PDFs de CV

Antes de colocar `public/cv/es.pdf` y `public/cv/en.pdf`, limpia metadatos del sistema operativo (`/Author`, `/Creator`, `/Producer`, rutas locales como `C:\Users\...`) y verifica que cada archivo pese menos de **1.5 MB**:

- Con `exiftool` + `qpdf`:
  ```bash
  exiftool -all= -overwrite_original public/cv/es.pdf
  qpdf --linearize public/cv/es.pdf public/cv/es.clean.pdf && mv public/cv/es.clean.pdf public/cv/es.pdf
  ```
- O con Ghostscript (`gs`):
  ```bash
  gs -sDEVICE=pdfwrite -dNOPAUSE -dBATCH -dQUIET -sOutputFile=public/cv/es.clean.pdf public/cv/es.pdf
  ```

El validador `scripts/verify-dist.ts` y `src/lib/content-integrity.ts` comprobarán automáticamente tamaño (`< 1.5 MB`), firma `%PDF-`, ausencia de rutas locales y limpieza de metadatos/placeholders en modo final.

---

## 4. Checklist para pasar a contenido final (`CONTENT_MODE=final`)

- [ ] Datos reales en `src/data/profile.ts`, `experience.ts`, `education.ts` y `stack.ts`.
- [ ] Todos los proyectos reales creados en `es` y `en` sin métricas inventadas.
- [ ] Portadas reales y `public/og/default.png` (`1200×630`) actualizados.
- [ ] `public/cv/es.pdf` y `public/cv/en.pdf` reales y limpios de metadatos privados.
- [ ] Cambiar `getContentMode()` por defecto a `'final'` en `src/data/site.ts` (o exportar `CONTENT_MODE=final`).
- [ ] Ejecutar los 7 gates completos en local:
  ```bash
  corepack pnpm install --frozen-lockfile
  corepack pnpm audit --audit-level high
  corepack pnpm check
  corepack pnpm test
  CONTENT_MODE=final SITE_URL=https://tu-dominio.pages.dev corepack pnpm build
  CONTENT_MODE=final corepack pnpm verify:dist
  corepack pnpm lhci
  ```
