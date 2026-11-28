---
locale: es
translationKey: petshop-ecommerce
title: "PetShop Pro — E-Commerce Corporativo Zero-Trust con Django y Angular 22"
summary: "E-commerce corporativo en Django 5.2, Angular 22 Zoneless, MySQL y Celery/Redis: checkout Zero-Trust, idempotencia, PAID_AFTER_CANCEL, cookies HttpOnly con interceptor single-flight y 106 tests al 100%."
role: "Desarrollador Full Stack & AppSec"
year: 2026
stack:
  - Python 3.13
  - Django 5.2
  - Django REST Framework
  - MySQL 8
  - Celery
  - Redis
  - Angular 22
  - TypeScript
  - Tailwind CSS
  - Vitest
  - GitHub Actions
featured: true
order: 2
cover: "../../../assets/projects/petshop-ecommerce.png"
coverAlt: "Diagrama de arquitectura de PetShop Pro con Angular 22 Zoneless, Checkout Zero-Trust, Django REST Framework, transacciones compensatorias, Celery/Redis y 106 tests"
privateRepo: true
links:
  demo: "https://youtu.be/e28yuaD7ZIE"
seo:
  title: "PetShop Pro (Django 5.2 & Angular 22) — Valentino Lemor"
  description: "Caso de estudio de PetShop Pro en Django 5.2, Angular 22 Zoneless y Celery/Redis: checkout Zero-Trust, PAID_AFTER_CANCEL, cookies HttpOnly y 106 tests."
draft: false
---

## Problema

Muchos e-commerce a medida funcionan en demos felices, pero fallan bajo condiciones reales de operación en Argentina: cambios frecuentes de precios, concurrencia sobre stock limitado, reintentos de pago por microcortes de red y carritos abandonados a mitad del checkout.

El objetivo de **PetShop Pro** fue diseñar y construir desde cero una plataforma corporativa de venta de alimentos y accesorios caninos que combine **integridad transaccional bancaria** en el backend con una experiencia de compra rápida, accesible y sin fricción en el frontend.

## Arquitectura y decisiones

Plataforma desacoplada construida sobre **Python 3.13, Django 5.2, Django REST Framework, MySQL 8 y Celery + Redis** en el backend, junto a una SPA en **Angular 22 (Standalone & Zoneless), TypeScript estricto y Tailwind CSS**:

### Checkout Zero-Trust, compensación e idempotencia

- **Cotización en vivo antes de cobrar:** el frontend jamás envía precios como fuente de verdad. Al entrar al checkout sincroniza el carrito contra `/api/orders/quote/`; si cambió un precio o bajó el stock durante la navegación, la interfaz muestra la diferencia exacta y exige confirmación explícita.
- **Idempotencia por huella y estado:** cada intento de compra genera un `Idempotency-Key` atado a la huella del pedido, impidiendo cobros o reservas duplicadas ante doble clic o microcortes de red.
- **Transacciones compensatorias y `PAID_AFTER_CANCEL`:** la reserva de stock en MySQL se desacopla de la llamada externa a la pasarela; si el proveedor falla, una transacción compensatoria devuelve el stock automáticamente, y si un webhook legítimo llega tarde sobre una orden expirada, el sistema registra el estado auditable `PAID_AFTER_CANCEL` para no perder dinero ni trazabilidad.
- **Módulo de pagos desacoplado (Patrón Strategy):** soporte extensible para Mercado Pago, tarjetas, billeteras virtuales y transferencias, habilitando dinámicamente solo los medios activos por entorno (`sandbox` / `live`), con validación criptográfica de webhooks y tareas asíncronas de notificación y expiración de reservas en **Celery + Redis**.

```ts
// Solicitud idempotente sincronizada con la cotización Zero-Trust del servidor
export interface CheckoutOrderRequest {
  readonly idempotencyKey: string;
  readonly quoteHash: string;
  readonly paymentStrategy: 'mercadopago' | 'card' | 'wallet' | 'transfer';
}
```

### AppSec de extremo a extremo y rediseño UX/UI orientado a conversión

- **Sesiones endurecidas y manejo de credenciales:** JWT de vida corta (`15 min`) en cookies **`HttpOnly`** (inaccesibles ante XSS), rotación con **`token_version`** para revocación inmediata e **interceptor Angular *single-flight*** que coordina el refresco ante múltiples respuestas `401` sin condiciones de carrera. Recuperación de contraseña mediante fragmento `#` purgado de inmediato con `history.replaceState` (sin fugas en cabeceras `Referer` ni logs), protección contra **Open Redirect** (`returnUrl`) e inspección real de archivos de imagen con **Pillow**.
- **Embudo de venta sin fugas y WCAG AA:** sustitución del bloqueo temprano de login por un **Carrito Deslizable Público (`CartDrawer`)** que solicita sesión recién al pagar conservando `/checkout`. Catálogo reactivo con `debounceTime(300)` + `switchMap`, *Skeleton Loaders*, ficha completa `/catalogo/:id`, tipografía *Plus Jakarta Sans* con `tabular-nums` en ARS, iconografía SVG uniforme, regiones `aria-live`, modales propios accesibles por `Escape` y soporte para `prefers-reduced-motion`.

## Retos

- **Consistencia entre reservas locales y pasarelas externas:** evitar bloqueos largos en base de datos durante llamadas HTTP a medios de pago sin exponer sobreventas ni perder pagos acreditados fuera de ventana (`PAID_AFTER_CANCEL`), validando criptográficamente cada webhook entrante.
- **Concurrencia en refresco de sesión y rendimiento frontend:** coordinar peticiones paralelas en **Angular 22 Zoneless** con un interceptor *single-flight* que evita tormentas de refrescos `401`, mientras se unificó el sistema de diseño reduciendo la hoja de estilos global y manteniendo la carga inicial comprimida debajo de `100 kB`.

## Resultados

- **106 tests automatizados pasando al 100%:** **55** tests de integración y seguridad en **Django** + **51** specs unitarios en **Vitest / Angular**.
- **Calidad estática y seguridad verificada:** `strict: true` + `strictTemplates: true` en TypeScript/Angular, `eslint` con reglas de accesibilidad en **0 errores / 0 warnings**, `manage.py check --deploy` limpio y pipeline **CI/CD** que verifica migraciones, `pip check`, `npm audit`, escaneo de secretos con **Gitleaks**, lint, tests y build productivo.
- **Optimización de bundle:** reducción del **26,6%** en la hoja de estilos global (`46.63 kB → 34.24 kB`) y carga inicial comprimida **por debajo de `100 kB`** mediante *lazy loading* por ruta.

El recorrido completo del catálogo reactivo, `CartDrawer`, Checkout Zero-Trust y gestión operativa está disponible en el enlace **Video demo** de la cabecera y la barra lateral. *Código fuente privado reservado para comercialización.*
