---
locale: es
translationKey: api-spring-boot
title: "API REST Java con Spring Boot y Spring Security"
summary: "API RESTful desarrollada en Java con Spring Boot siguiendo el patrón MVC y principios de POO, con autenticación JWT mediante Spring Security y persistencia Hibernate/JPA sobre MySQL."
role: "Desarrollador Backend Java"
year: 2026
stack:
  - Java
  - Spring Boot
  - Spring Security
  - Hibernate / JPA
  - MySQL
  - JWT
  - Maven
featured: true
order: 1
cover: "../../../assets/projects/api-spring-boot.png"
coverAlt: "Diagrama de arquitectura de la API REST en Java con Spring Boot, autenticación JWT mediante Spring Security y persistencia Hibernate/JPA sobre MySQL"
links:
  repo: "https://github.com/valelemor22-ai/api-spring-boot"
seo:
  title: "API REST Java con Spring Boot — Valentino Lemor"
  description: "Caso de estudio de una API RESTful en Java con Spring Boot, autenticación JWT con Spring Security y persistencia relacional Hibernate/JPA sobre MySQL."
draft: false
---

## Problema

Las aplicaciones cliente necesitan consumir una capa de servicios Backend desacoplada que garantice integridad en las operaciones CRUD, validación estricta de datos de entrada y protección de rutas mediante autenticación sin estado (*stateless*).

## Arquitectura y decisiones

Se diseñó una API RESTful en **Java** con **Spring Boot** organizada según el patrón **MVC** y principios de **Programación Orientada a Objetos (POO)**:

- **Seguridad con Spring Security y JWT:** autenticación y autorización basadas en tokens firmados, evitando sesiones de servidor acopladas.
- **Persistencia con Hibernate / JPA sobre MySQL:** mapeo objeto-relacional con entidades tipadas, restricciones de esquema y repositorios desacoplados de la capa de controladores.

```java
// Ejemplo conceptual del contrato de respuesta y estado HTTP en la capa de controladores
public record ApiErrorResponse(String code, String message, int status) {}
```

## Retos

- Configurar la cadena de filtros de **Spring Security** para validar tokens **JWT** en cada petición protegida manteniendo respuestas HTTP claras ante credenciales inválidas o expiradas.
- Garantizar la validación de entidades en la capa de dominio y un manejo consistente de excepciones antes de impactar en **MySQL**.

## Resultados

Repositorio público funcional con arquitectura en capas clara, endpoints REST probados con **Postman** y base preparada para consumirse desde clientes Frontend como el Dashboard en **React.js**.
