---
locale: es
translationKey: petwms-warehouse
title: "PetWMS — Gestión de Depósito On-Premise con Kardex Inmutable y FEFO"
summary: "Sistema WMS on-premise (100% offline) en Django DRF, MySQL 8 InnoDB y React 19: Kardex inmutable, FEFO estricto, locks anti-deadlock por id ASC, paginación Keyset, CSV en streaming y 59 tests sobre MySQL real."
role: "Arquitecto & Desarrollador Full Stack"
year: 2026
stack:
  - Python 3.13
  - Django
  - Django REST Framework
  - MySQL 8 InnoDB
  - React 19
  - Tailwind CSS 4
  - Pytest
  - PowerShell
featured: false
order: 5
cover: "../../../assets/projects/petwms-warehouse.png"
coverAlt: "Diagrama de arquitectura de PetWMS con React 19 offline para lectores de barras, FEFO estricto, locks id ASC anti-deadlock, Kardex en MySQL 8 InnoDB y 59 tests"
privateRepo: true
links:
  demo: "https://youtu.be/PJ9KmEyIUHw"
seo:
  title: "PetWMS — WMS FEFO y Kardex Inmutable — Valentino Lemor"
  description: "Caso de estudio de PetWMS en Django DRF, MySQL 8 InnoDB y React 19: Kardex inmutable, FEFO estricto, locks anti-deadlock, Keyset pagination y 59 tests MySQL."
draft: false
---

## Problema

Los depósitos y distribuidoras de alimentos balanceados, accesorios y productos veterinarios enfrentan cuatro riesgos operativos cuando trabajan con planillas o sistemas genéricos de stock:

- **Desfasaje por concurrencia y reintentos:** dos operarios despachando el mismo SKU en simultáneo o un doble clic en un remito generan saldos negativos o descuentos duplicados.
- **Pérdidas por vencimiento sin FEFO:** sin visibilidad de saldo real por lote ni validación en salida, se despachan partidas nuevas dejando bolsas próximas a vencer al fondo del galpón.
- **Pérdida de trazabilidad ante un *recall* sanitario:** reconstruir de qué proveedor vino un lote afectado, cuánto queda en depósito y a qué sucursales se despachó suele tomar horas de búsqueda manual.
- **Conectividad inestable y costos recurrentes:** muchos galpones requieren operación local privada (*on-premise*, `127.0.0.1`) 100% funcional sin internet ni abonos en la nube.

## Arquitectura y decisiones

**PetWMS** es un WMS *single-tenant* de ejecución local diseñado sobre **Python 3.13, Django, Django REST Framework, MySQL 8.0 (InnoDB)** y una interfaz offline en **React 19 + Tailwind CSS 4**:

### Integridad contable, concurrencia sin *deadlocks* y control FEFO

- **Kardex inmutable 1:N:** los asientos `MovimientoIngreso` y `MovimientoEgreso` no admiten `UPDATE` ni `DELETE`; cualquier corrección se registra mediante contra-asientos auditables (`AJUSTE_POSITIVO`, `AJUSTE_NEGATIVO_MERMA`, `ANULACION_INGRESO`).
- **Control por lote, FEFO estricto y *recall* en A4:** `StockLote(producto_id, lote)` mantiene el saldo físico real. El despacho sugiere automáticamente el primer lote vigente más próximo a vencer y el servidor bloquea partidas vencidas (`409 LOTE_VENCIDO`) o saltos de orden (`409 FEFO_VIOLATION`). La trazabilidad bidireccional reconstruye proveedor, remitos de entrada, remanente, sucursales despachadas (con transportista/documento) y mermas, lista para imprimir en A4.
- **Bloqueos pesimistas anti-*deadlock* y remitos *"Todo o Nada"*:** se eligió **MySQL 8.0 InnoDB** (con `CHECK`, `ON DELETE PROTECT` y `DECIMAL(12,3)`) en lugar de SQLite para ejecutar `select_for_update()` ordenando los productos por **`id ASC`** en remitos multi-renglón atómicos, previniendo *deadlocks* de raíz. Si falla un solo ítem, se revierte todo el remito.
- **Autoridad del servidor, Keyset pagination y CSV en streaming:** el servidor calcula `stock_actual`, `stock_resultante`, `fecha_hora_exacta` y `usuario_responsable`, exigiendo `idempotency_key` `UUIDv4` único por escritura. El historial Kardex usa paginación por cursor (**Keyset**) sobre `(fecha_hora_exacta, tipo, id)` con `UNION ALL` (sin `OFFSET`), y las exportaciones usan `StreamingHttpResponse` en memoria constante neutralizando fórmulas peligrosas (`=`, `+`, `-`, `@`).

```python
# Orden determinista por id ASC antes de select_for_update() para evitar deadlocks en InnoDB
product_ids = sorted({item["producto_id"] for item in items})
locked = {
    p.id: p
    for p in Producto.objects.select_for_update().filter(id__in=product_ids).order_by("id")
}
```

### Interfaz de depósito offline y entrega llave en mano

- **UI preparada para lectores de código de barras:** **React 19 + Tailwind CSS 4** sin librerías pesadas ni fuentes CDN bloqueantes; `autoFocus`, resolución directa por `Enter` sin condiciones de carrera contra el *debounce*, cifras tabulares (`tabular-nums`) y comprobantes imprimibles.
- **Empaquetado 1-clic sin Node.js en cliente:** instalador y lanzadores automatizados (`instalar_cliente.ps1`, `PetWMS.bat`, `PetWMS_Detener.bat`) listos para operar en una PC Windows local sin servicios pagos en la nube.

## Retos

- **Concurrencia multihilo real sobre el último stock disponible:** serializar con `select_for_update()` dos hilos compitiendo por el último saldo de un SKU para que el primero descuente y el segundo reciba `409 STOCK_INSUFICIENTE`, garantizando cero saldos negativos ni pérdida de incrementos.
- **Invariantes contables de contra-asientos y cuarentenas:** las partidas en `EN_REVISION` o `DANADO` se registran en Kardex sin sumar al stock expedible; una anulación (`ANULACION_INGRESO`) bloquea el ingreso original e impide exceder lo ingresado (`409 ANULACION_EXCEDIDA`); la liberación de cuarentena bloquea sobreliberaciones (`409 LIBERACION_EXCEDIDA`) y se impide la baja lógica de productos con stock o cuarentena pendiente.
- **Auditoría UX de mostrador en galpón:** se eliminó jerga de base de datos, se unificaron los modales de catálogo con validación inline, se sumó `AbortController` contra carreras asincrónicas y se protegió al operario frente a omitir renglones sin agregar en remitos multi-ítem.

## Resultados

- **59 tests automatizados (`pytest-django`) directamente sobre MySQL 8.0 InnoDB real (sin SQLite):** cubren constraints SQL (`CHECK`, `ON DELETE PROTECT`, índices verificados con `EXPLAIN`), concurrencia multihilo real, FEFO estricto, idempotencia `UUIDv4`, RBAC (`OPERARIO` vs `SUPERVISOR_AUDITOR`), rotación atómica de tokens, respuestas `500` JSON sanitizadas, defensa anti-inyección CSV y backup SQL exclusivo de supervisor.
- **Producto comercial *on-premise* listo para entrega:** operación 100% offline con trazabilidad sanitaria A4, instalación automatizada y cero dependencia de infraestructura en la nube.

El recorrido completo del despacho FEFO, bloqueo de vencidos, cuarentenas, trazabilidad de *recall* y Kardex inmutable está disponible en el enlace **Video demo** de la cabecera y la barra lateral. *Código fuente privado reservado para licencia comercial.*
