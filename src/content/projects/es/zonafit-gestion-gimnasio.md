---
locale: es
translationKey: zonafit-gym
title: "Zona Fit — Plataforma de Gestión de Gimnasio y Rediseño UI/UX React 19"
summary: "Plataforma operativa para gimnasios en Django REST, MySQL 8.4 y React 19: rediseño accesible WCAG AA (5.14:1), desacoplamiento de un monolito de 888 líneas, kiosco continuo por DNI y 0 warnings en React Compiler."
role: "Full Stack, Frontend Engineer & Product Designer"
year: 2026
stack:
  - React 19
  - Vite 8
  - Tailwind CSS 4
  - React Router 7
  - Axios
  - Django REST Framework
  - MySQL 8.4
  - Docker
  - Nginx
featured: true
order: 3
cover: "../../../assets/projects/zonafit-gym.png"
coverAlt: "Diagrama de arquitectura de Zona Fit con React 19 Compiler (0 warnings), contraste WCAG AA 5.14:1, Kiosco continuo por DNI, Django REST Framework y MySQL 8.4"
privateRepo: true
links:
  demo: "https://youtu.be/KPAnPybcnh8"
seo:
  title: "Zona Fit (React 19 & Django REST) — Valentino Lemor"
  description: "Caso de estudio de Zona Fit: auditoría y rediseño en React 19 + Django REST con WCAG AA 5.14:1, 0 warnings oxlint, kiosco DNI continuo y recibos imprimibles."
draft: false
---

## Problema

Zona Fit opera la gestión diaria de un gimnasio bajo cuatro perfiles diferenciados (**Administración**, **Recepción**, **Entrenadores** y **Socios**), combinando dos contextos de uso opuestos en el mismo frontend: mostrador/caja bajo presión de fila y terminal **Kiosco** de acceso por DNI junto al portal móvil del socio.

Aunque el backend en **Django REST Framework y MySQL 8.4** ya contaba con controles transaccionales sólidos (locks `SELECT ... FOR UPDATE`, pagos idempotentes, auditoría de reembolsos y bajas lógicas), una auditoría inicial del cliente reveló cuatro cuellos de botella críticos:

- **Inconsistencia visual y fallos de accesibilidad WCAG AA:** cinco estilos distintos de botón primario entre pantallas, contraste insuficiente en acciones principales (`#10b981` sobre blanco = **2.54:1** frente al mínimo 4.5:1), dashboard ruidoso con 6 tarjetas de 6 colores distintos, `` `<html lang="en">` `` en una app en español, bloqueo de zoom móvil (`user-scalable=no`) y 5 modales sin `role="dialog"`, cierre por `Escape` ni etiquetas `htmlFor`.
- **Fricciones graves en mostrador y Kiosco:** si expiraba la sesión de recepción el kiosco fallaba recién con un `401` al ingresar un socio; deshabilitar el input durante la consulta hacía perder el foco y obligaba a usar el mouse tras cada ingreso; dar de alta un cliente cerraba el modal sin ofrecer cobrar su primera cuota.
- **Subutilización de capacidades ya construidas en la API:** el frontend ignoraba tres endpoints de alto valor (`/api/attendance/today/`, `/api/accounts/users/options/` y `/api/payments/transactions/`).
- **Deuda técnica en React:** `PagosPage.jsx` concentraba **888 líneas** en un solo componente; `ClientesPage.jsx` y `EmpleadosPage.jsx` duplicaban **~85%** de lógica y marcado (`720` líneas); faltaba `AbortController` en búsquedas paginadas y existían **9 advertencias** activas en `oxlint` / React 19 Compiler.

## Arquitectura y decisiones

El rediseño se guió por un principio estricto de **"Claridad Operativa"**: *el color comunica estado accionable, nunca decoración*. Toda la transformación se ejecutó sin modificar el backend y **sin agregar una sola dependencia externa** (`package.json` intacto).

### Sistema de diseño accesible y primitivas propias (0 dependencias nuevas)

- **Paleta sobria WCAG AA:** lienzo neutro (`#F8FAFC`), superficies limpias con bordes de 1px (`#E2E8F0`), navegación oscura (`#0F172A`) y un único acento institucional en esmeralda profundo (**`#047857`**, ratio de contraste **5.14:1** con blanco).
- **Precisión numérica y primitivas accesibles:** carga real de *Plus Jakarta Sans* y *JetBrains Mono* con `tabular-nums` en relojes, montos de caja y códigos de recibo. Creación de `Button`, `Modal` (`role="dialog"`, `aria-modal`, `Escape` y bloqueo de scroll), `ConfirmModal` asíncrono, `Badge`, `PageHeader`, `TableSkeleton` y `ToastProvider` con `aria-live="polite"`.

### Rediseño de flujos críticos aprovechando el 100% de la API REST

- **Dashboard accionable:** reemplazo de las 6 tarjetas multicolor por 4 KPIs limpios; únicamente *Vencen en 7 días* adopta tono ámbar cuando exige atención y navega directo a suscripciones filtradas. Debajo, un gráfico de barras sin librerías externas visualiza la tendencia de 7 días consumiendo `GET /api/attendance/today/`.
- **Caja modular y comprobantes imprimibles:** partición del monolito de 888 líneas en **5 módulos cohesivos** (`PaymentModal`, `ReceiptModal`, `RefundModal`, `TransactionsTab` y vista contenedora), integrando autocompletado en vivo (`/api/accounts/users/options/`), historial auditable de cobros/reembolsos (`/api/payments/transactions/`) y hoja `@media print` dedicada para imprimir o guardar PDF.
- **Ciclo continuo Alta → Cobro y Kiosco sin mouse:** consolidación de Clientes y Empleados en un `UserDirectory` compartido con acción directa **Crear y cobrar cuota**. El Kiosco incorporó barra proactiva de sesión de recepción, teclado numérico (`inputMode="numeric"`) y preservación permanente del foco usando `readOnly` en lugar de `disabled` junto a `requestAnimationFrame`.

```js
// Estado de carga derivado compatible con React 19 Compiler + cancelación segura
const requestKey = `${page}:${debouncedQuery}:${statusFilter}`;
const loading = loadedKey !== requestKey;
```

## Retos

- **Compatibilidad total con React 19 Compiler y concurrencia en tablas:** eliminar llamadas síncronas a `setLoading(true)` dentro de `useEffect` sustituyéndolas por estado derivado (`loading = loadedKey !== requestKey`) combinado con `AbortController`, resolviendo *race conditions*, eliminando saltos bruscos de layout al paginar y separando contextos (`auth-context.js`, `toast-context.js`) para mantener Fast Refresh limpio.
- **Ergonomía real bajo presión de mostrador:** garantizar que el Kiosco nunca pierda el foco del lector/teclado entre validaciones consecutivas por DNI y reducir 4 pasos repetitivos en el alta y primer cobro de un socio sin tocar contratos del backend Docker + Nginx + MySQL 8.4.

## Resultados

- **Accesibilidad WCAG AA verificada:** contraste de botón primario elevado de **2.54:1** a **5.14:1**, idioma/zoom corregidos y 5 modales accesibles con foco y teclado.
- **Calidad de código y compilación limpia:** de **9 advertencias** a **0 warnings / 0 errors** en `oxlint` y React 19 Compiler (39 archivos); build de producción en **403 ms** (`CSS 8.63 kB gzip`, `JS 130.02 kB gzip`) con **0 dependencias externas añadidas**.
- **Arquitectura mantenible y cobertura API 100%:** monolito de pagos de `888` líneas dividido en `5` módulos especializados, ~**85%** de duplicación (`720` líneas) eliminada en un solo directorio unificado y aprovechamiento integral de la API REST (tendencia semanal, historial de caja, autocompletado y recibos imprimibles).

El recorrido completo del Dashboard, Caja/Recibos, Alta → Cobro y Kiosco está disponible en el enlace **Video demo** de la cabecera y la barra lateral. *Código fuente privado reservado para comercialización SaaS/licencia.*
