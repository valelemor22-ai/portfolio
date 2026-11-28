---
locale: es
translationKey: pyme-hr-system
title: "Portal Corporativo de Recursos Humanos con Angular 22 Zoneless y Flask"
summary: "Portal corporativo de RR.HH. para PYMEs en Flask 3.1, MySQL 8, Redis y Angular 22 Zoneless: rediseño bajo CSP font-src 'self', JWT con token_version, legajos con vencimientos, 122.35 kB gzip y Vitest + Pytest."
role: "Full-Stack & Frontend Engineer · Auditoría UX/UI"
year: 2026
stack:
  - Angular 22
  - TypeScript 6
  - RxJS 7
  - Bootstrap 5.3
  - Python 3.12
  - Flask 3.1
  - SQLAlchemy 2.0
  - MySQL 8
  - Redis
  - Docker
  - Nginx
  - Vitest
featured: false
order: 4
cover: "../../../assets/projects/pyme-hr-system.png"
coverAlt: "Diagrama de arquitectura del Portal de Recursos Humanos con Angular 22 Zoneless (122.35 kB gzip), Flask 3.1, JWT token_version, Redis, MySQL 8 y Nginx CSP"
privateRepo: true
links:
  demo: "https://youtu.be/9Fx6UZZVb2Y"
seo:
  title: "Portal de RR.HH. (Angular 22 & Flask) — Valentino Lemor"
  description: "Caso de estudio de Portal Corporativo de RR.HH. en Angular 22 Zoneless, Flask 3.1, MySQL 8 y Redis: 122.35 kB gzip, CSP estricta, magic bytes y Vitest."
draft: false
---

## Problema

Las pequeñas y medianas empresas suelen administrar su padrón de personal entre planillas de cálculo dispersas, carpetas locales con contratos vencidos y permisos difíciles de auditar.

Si bien la primera versión funcional resolvía el CRUD base, una auditoría reveló brechas claras para su uso diario en producción:

- **Identidad visual fragmentada:** coexistían un login de estética neón con un panel interno en Bootstrap oscuro cargado de emojis del sistema operativo y botones multicolores compitiendo por atención.
- **Fricción operativa en RR.HH.:** barra superior saturada con 9 enlaces, duplicación entre consulta y gestión de departamentos, búsqueda que no respondía a `Enter` ni sincronizaba filtros en la URL, y flashes de *"sin resultados"* durante las cargas.
- **Accesibilidad y deuda técnica:** formularios en `FormsModule` sin validación previa al `POST`, notificaciones duplicadas entre interceptor y componentes, modales sin soporte de teclado (`Escape` / *focus trap*) y detalles internos expuestos en la pantalla de acceso.

## Arquitectura y decisiones

Plataforma Full-Stack desacoplada con **Python 3.12, Flask 3.1, SQLAlchemy 2.0, Marshmallow, Alembic, MySQL 8 y Redis** detrás de **Nginx + Gunicorn** en **Docker Compose**, y una SPA en **Angular 22 (Standalone, Signals, Zoneless), TypeScript 6 estricto y RxJS 7**.

### Sistema de diseño *"Claridad Institucional"* bajo CSP estricta

- **Orden visual y precisión numérica:** tema claro predeterminado con modo oscuro opcional (superficies blancas sobre `#F8FAFC`, bordes `#E2E8F0` y un único acento institucional `#1E40AF`), pastillas semánticas suaves en reemplazo de badges saturados, tipografía *Inter Variable* con `tabular-nums` y formato monetario `es-AR`.
- **Autoalojamiento sin CDNs (`font-src 'self'`):** tanto la tipografía como los íconos vectoriales (*Bootstrap Icons*) se empaquetaron localmente vía NPM, eliminando dependencias externas y cualquier emoji del sistema operativo para cumplir la cabecera CSP estricta en **Nginx**.
- **Navegación y flujos de negocio simplificados:** sidebar colapsable por dominios (*Operación*, *Organización*, *Seguridad*) oculto en `/login`, portada *Resumen* con KPIs en vivo, unificación de departamentos hacia `/empleados?departamento_id=X` sincronizado en `queryParams`, tabla reducida de 9 a 6 columnas con búsqueda *debounced*, chips y *skeletons*, y legajos documentales con alertas automáticas (*Vencido*, *Por vencer en ≤30 días*, *Vigente*).

### Robustez en Angular 22 Zoneless y seguridad Full-Stack

- **Formularios reactivos y teclado completo:** migración integral a `ReactiveFormsModule` con validación inline, sugerencia automática de `sueldo_base` al seleccionar un cargo y checklist en vivo de contraseña. Modal de confirmación parametrizable con `aria-modal`, `Escape`, clic exterior y **`focus trap`** con retorno de foco, junto a toasts `aria-live` con pausa al pasar el cursor.
- **Deduplicación de errores con `WeakSet`:** separación estricta entre `errorInterceptor` (red, sesión, permisos y `5xx`) y formularios (`400`/`422`), rastreando errores ya notificados en un `WeakSet` para eliminar alertas duplicadas.
- **Seguridad de producción:** autenticación JWT con versionado (`token_version`) para revocación inmediata al desactivar cuentas o cambiar clave, aislamiento multi-tenant (`tenant_id`), *rate limiting* en **Redis**, validación de archivos subidos por ***magic bytes***, protección contra ***CSV formula injection*** y cabeceras OWASP en Nginx.

```ts
// Deduplicación de errores globales en Angular sin fugas de memoria
const handledErrors = new WeakSet<object>();
if (!handledErrors.has(err)) {
  handledErrors.add(err);
  toast.error(mapHttpError(err));
}
```

## Retos

- **Eliminar fricción y duplicación de estado sin sobrecargar el bundle:** unificar consultas de departamentos, búsqueda reactiva y paginación en la URL (`queryParams`) evitando falsos estados vacíos, y migrar de `FormsModule` a `ReactiveFormsModule` tipado bajo `strict: true` y `strictTemplates: true` en modo **Zoneless**.
- **Seguridad documental y cumplimiento CSP de extremo a extremo:** validar carga real de documentos por *magic bytes*, neutralizar fórmulas peligrosas en exportaciones/importaciones CSV-Excel y servir fuentes e íconos 100% locales bajo cabeceras OWASP/CSP sin ninguna referencia a `localhost` en producción.

## Resultados

- **Rendimiento y compilación limpia:** bundle inicial de producción de **122,35 kB transferidos (gzip)** con división *lazy* por ruta (chunks de `1 kB` a `23 kB`), **0 advertencias de build** y tipado limpio bajo `strict: true` + `strictTemplates: true` en TypeScript 6 / Angular 22.
- **Cobertura automatizada:** **23 pruebas unitarias frontend en Vitest** (guardas de roles, formularios reactivos, prevención de doble envío, confirmación de desactivación y manejo de errores) complementadas con la suite **Pytest** del backend.
- **Despliegue endurecido:** almacenamiento persistente por volumen Docker, migraciones versionadas con Alembic, cero referencias a `localhost` y cabeceras OWASP/CSP activas en Nginx.

El recorrido completo del Resumen en vivo, Empleados, Legajos con alertas de vencimiento y modo claro/oscuro está disponible en el enlace **Video demo** de la cabecera y la barra lateral. *Código fuente privado reservado para comercialización SaaS/B2B.*
