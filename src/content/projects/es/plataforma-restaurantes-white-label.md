---
locale: es
translationKey: white-label-restaurant
title: "Plataforma Gastronómica White-Label End-to-End con FastAPI y React"
summary: "Plataforma propia para restaurantes con carta transaccional, reservas, tablero KDS en vivo, pagos y facturación ARCA en FastAPI, React 18 y MySQL 8: 678 tests, 76.72 KB gzip y 0 violaciones WCAG 2.2 AA."
role: "Arquitectura & Full Stack (Backend, Frontend, UX/UI y QA)"
year: 2026
stack:
  - Python 3.13
  - FastAPI
  - SQLAlchemy 2.0
  - MySQL 8
  - Alembic
  - React 18
  - TypeScript
  - Vite 6
  - Tailwind CSS
  - Playwright
  - Vitest
featured: true
order: 1
cover: "../../../assets/projects/white-label-restaurant.png"
coverAlt: "Diagrama de arquitectura de la Plataforma Gastronómica White-Label con React 18 (76.72 KB gzip), FastAPI en 4 capas, 2FA TOTP, Outbox en MySQL 8, KDS y ARCA"
privateRepo: true
links:
  demo: "https://youtu.be/YB22bM94Aeo"
seo:
  title: "Plataforma Gastronómica White-Label — Valentino Lemor"
  description: "Caso de estudio end-to-end en FastAPI, React 18 y MySQL 8: carta digital, KDS offline, ARCA, Outbox SKIP LOCKED, 678 tests y 76.72 KB gzip con WCAG 2.2 AA."
draft: false
---

## Problema

Los restaurantes independientes (bistrós, parrillas y bodegones con identidad propia) suelen operar con herramientas fragmentadas que erosionan sus márgenes y su experiencia de marca:

- **Cartas estáticas en PDF o Instagram**, imposibles de filtrar por dieta o alérgenos y desactualizadas frente a quiebres de stock en cocina.
- **Reservas y pedidos por WhatsApp o teléfono**, sin control real de capacidad por turno ni soporte automático para horarios de trasnoche (ej. 19:30 a 01:30).
- **Dependencia de marketplaces**, con comisiones altas y pérdida de la relación directa con el comensal.
- **Operación desconectada:** cocina sin tablero en tiempo real, stock desincronizado, cobros manuales y facturación fiscal ARCA fuera del flujo de venta.

> **Norte del producto:** permitir que un restaurante independiente pase de un menú en PDF a operar su propia carta transaccional —con reservas, pedidos *pickup*, KDS de cocina, pagos online y facturación electrónica— en menos de un día de onboarding, con su propia marca y sin comisiones por pedido.

## Arquitectura y decisiones

En lugar de sobredimensionar la infraestructura con microservicios o brokers obligatorios, se diseñó un **Monolito Modular** en **Python 3.13, FastAPI, SQLAlchemy 2.0, Alembic y MySQL 8 (InnoDB)** con separación estricta en cuatro capas (`domain`, `application`, `infrastructure`, `interfaces`) verificada mediante tests de arquitectura, bajo metodología **Spec-Anchored SDD** (8 especificaciones vivas y gates bloqueantes). El cliente web está construido en **React 18, TypeScript estricto, Vite 6 y Tailwind CSS** con un Design System *white-label* de 3 temas intercambiables en vivo.

### Integridad monetaria, fiscal (ARCA) y seguridad de dominio

- **Aritmética exacta en centavos y Ley 27.743:** todo importe monetario se persiste como entero exacto en centavos (`BIGINT`). El desglose de IVA (Factura A discriminada vs. Factura B/C con transparencia fiscal) se calcula exclusivamente con `Decimal (ROUND_HALF_UP)` sin alterar el precio de carta. Pedidos y comprobantes guardan *snapshots* inmutables y utilizan baja lógica (`archived_at`), acompañados de un **libro mayor *append-only*** y un motor determinista de conciliación financiera.
- **Seguridad sin fricción para invitados y blindaje de staff:** los comensales consultan o cancelan pedidos/reservas mediante un `access_token` opaco de 256 bits guardado en BD solo como hash **SHA-256 (`CHAR(64)`)**, limpiado de la URL al instante con `history.replaceState` y con PII enmascarada. Personal y gerencia operan con sesiones opacas, **Argon2id**, cookies `HttpOnly`, CSRF derivado de sesión, **RBAC por sucursal** y **2FA TOTP obligatorio** para `manager` y `owner`.
- **Outbox transaccional nativo en MySQL 8:** los eventos de dominio (`order.created`, `order.status_changed`, notificaciones y conciliación) se graban en la misma transacción ACID y un worker los procesa con `SELECT ... FOR UPDATE SKIP LOCKED`, eliminando Redis y Celery del despliegue *single-tenant*.
- **Seguridad alimentaria como invariante:** el sistema jamás infiere alérgenos por texto libre; usa un vocabulario controlado y exige confirmación explícita (`confirmed_free`) en UI y backend antes de marcar un plato libre de un alérgeno.

```sql
-- Reclamación concurrente sin bloqueos en el Transactional Outbox sobre MySQL 8 InnoDB
SELECT id, event_type, payload
FROM outbox_events
WHERE processed_at IS NULL
ORDER BY id ASC
LIMIT 50
FOR UPDATE SKIP LOCKED;
```

### Rediseño UX/UI en 3 olas y presupuesto de performance (< 80 KB gzip)

- **Ola 1 — Comensal (`/`):** estética gastronómica *Editorial Porteño* (contraste >= 4.5:1) con 3 temas *white-label*, filtros de dieta/alérgenos, selector `- N +` inline, persistencia de carrito, checkout con errores inline y seguimiento en vivo de 4 etapas cada 15 segundos.
- **Ola 2 — Consola de Cocina y Salón (`/operacion`):** tablero **KDS** a pantalla completa en 3 columnas con auto-polling inteligente, semáforo SLA, **Modo Cocina Oscuro** y **Modo Degradado offline (TTL 15 min)** sin PII ni enlaces WhatsApp, junto con **Stock Rápido 1-clic ("86")** y gestión de reservas con asignación de mesa.
- **Ola 3 — Backoffice Gerencial (`/operacion`):** editor de platos con concurrencia optimista (`expected_version`), gestión de promociones (incluyendo trasnoche), controles de hora pico, exportación CSV y módulo de **Caja y Finanzas** con notas de crédito ARCA, comprobantes CAE/QR y conciliación exclusiva para `owner`.
- **Performance estricta:** separación completa entre `/` y `/operacion` más `React.lazy`, dejando la carga inicial pública en **76.72 KB gzipped** (`3.28 KB` por debajo del techo de `80.00 KB`) y módulos administrativos bajo demanda de `2.15 KB` a `10.11 KB` gzip.

## Retos

Trabajar con pruebas E2E reales sobre Chromium y MySQL 8 (sin mocks) permitió detectar y corregir problemas invisibles en pruebas unitarias aisladas:

- **Contraste transitorio WCAG en botones conmutables:** al alternar botones entre `outline` y `primary` (`#FFFFFF` / `#7C1D2E`), la transición CSS de 150 ms atravesaba un tono intermedio de contraste ~1.2:1 que disparaba `axe-core` tras el clic. Aplicar `transition-none` en pestañas y filtros conmutables cerró la brecha de accesibilidad y volvió la respuesta instantánea.
- **Desalineación de enums entre dominio y UI:** la prueba E2E de conciliación financiera contra MySQL 8 real detectó que el dominio serializaba `status: "matched"` y `entry_type: "payment_received"` (en lugar de `"BALANCED"` / `"payment"`), corrigiendo a tiempo el semáforo de conciliación y los KPIs del libro mayor.
- **Aislamiento de íconos en *code-splitting*:** forzar `lucide-react` en un chunk compartido arrastraba íconos de cocina y finanzas al bundle público de la carta; permitir que Rollup distribuya los íconos por chunk diferido recuperó más de **3 KB gzip** en `/`.

## Resultados

Cada fase cerró bajo gates bloqueantes ejecutados contra **MySQL 8 real** y **Chromium headless**:

- **678 tests automatizados en verde (100%):** **477** tests backend en `pytest` (arquitectura, unitarios, integración y contratos), **192** tests frontend en `Vitest` (22 suites con Testing Library y `axe-core`) y **9** flujos E2E full-stack en `Playwright`.
- **Accesibilidad y responsive certificados:** **0 violaciones WCAG 2.2 AA** en carta pública, KDS (claro, oscuro y degradado offline) y backoffice; **0 px de overflow horizontal** auditado en `320px`, `768px` y `1280px`.
- **Calidad y seguridad verificadas:** carga inicial de **76.72 KB gzipped** (`check_frontend_budget.py`), `0` errores en `mypy --strict` (318 archivos), `ruff`, `tsc --noEmit` y `eslint`, más auditoría automatizada de *supply chain* con `uv.lock` congelado.

El recorrido completo de los 3 perfiles (Comensal, Cocina/KDS y Dueño con 2FA) está disponible en el enlace **Video demo** de la cabecera y la barra lateral. *Código fuente privado reservado para licencia comercial white-label.*
