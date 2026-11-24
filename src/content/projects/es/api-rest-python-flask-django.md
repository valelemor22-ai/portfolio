---
locale: es
translationKey: api-flask-django
title: "API REST Python con Flask, Django REST y PostgreSQL"
summary: "Desarrollo de servicios RESTful en Python con Flask y Django REST Framework para exposición de recursos, autenticación JWT, control de acceso basado en roles y persistencia en PostgreSQL."
role: "Desarrollador Backend Python"
year: 2026
stack:
  - Python
  - Flask
  - Django
  - Django REST Framework
  - PostgreSQL
  - JWT
  - Postman
featured: true
order: 2
cover: "../../../assets/projects/api-flask-django.png"
coverAlt: "Diagrama de arquitectura de la API REST en Python con Flask, Django REST Framework, control de acceso RBAC con JWT y persistencia en PostgreSQL"
links:
  repo: "https://github.com/valelemor22-ai/api-flask-django"
seo:
  title: "API REST Python (Flask & DRF) — Valentino Lemor"
  description: "Caso de estudio de una API REST en Python con Flask, Django REST Framework, autenticación JWT, control de acceso por roles y base de datos PostgreSQL."
draft: false
---

## Problema

Exponer recursos de negocio mediante endpoints RESTful en **Python** asegurando que cada operación respete permisos diferenciados por rol de usuario y mantenga integridad relacional en **PostgreSQL**.

## Arquitectura y decisiones

Se implementó la capa de servicios en el ecosistema **Python** combinando **Flask (Flask-SQLAlchemy)** y **Django REST Framework**:

- **Autenticación JWT y control de acceso por roles (RBAC):** verificación de identidad por token y restricción de operaciones según el perfil del usuario autenticado.
- **Modelado relacional en PostgreSQL:** diseño de tablas normalizadas, claves foráneas y serialización estructurada de respuestas JSON.

## Retos

- Diseñar reglas claras de autorización por rol para evitar accesos horizontales o verticales no autorizados entre recursos.
- Verificar de extremo a extremo los contratos HTTP, códigos de estado y casos de error mediante colecciones de prueba en **Postman**.

## Resultados

API REST documentada y verificada sobre **PostgreSQL**, lista para integrarse con clientes web en **React.js** y entornos contenerizados con **Docker**.
