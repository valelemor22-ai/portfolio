---
locale: en
translationKey: api-spring-boot
title: "Java REST API with Spring Boot & Spring Security"
summary: "RESTful API built in Java with Spring Boot following the MVC pattern and OOP principles, featuring JWT authentication via Spring Security and Hibernate/JPA persistence on MySQL."
role: "Java Backend Developer"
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
coverAlt: "Architecture diagram of the Java REST API built with Spring Boot, Spring Security JWT authentication, and Hibernate/JPA persistence on MySQL"
links:
  repo: "https://github.com/valelemor22-ai/api-spring-boot"
seo:
  title: "Java Spring Boot REST API — Valentino Lemor"
  description: "Technical case study of a Java RESTful API built with Spring Boot, JWT authentication via Spring Security, and Hibernate/JPA persistence on MySQL."
draft: false
---

## Problem

Client applications require a decoupled Backend service layer that enforces data integrity across CRUD operations, validates incoming payloads strictly, and protects endpoints through stateless authentication.

## Architecture and decisions

The service was engineered as a RESTful API in **Java** using **Spring Boot**, structured around the **MVC** pattern and **Object-Oriented Programming (OOP)** principles:

- **Security with Spring Security & JWT:** token-based stateless authentication and authorization protecting restricted routes.
- **Persistence with Hibernate / JPA on MySQL:** object-relational mapping with validated entity models and repository layers isolated from HTTP controllers.

```java
// Conceptual example of structured HTTP error responses at the controller boundary
public record ApiErrorResponse(String code, String message, int status) {}
```

## Challenges

- Configuring the **Spring Security** filter chain to validate **JWT** tokens per request while returning deterministic HTTP status codes on expired or invalid credentials.
- Coordinating entity validation rules and centralized exception handling before committing transactions to **MySQL**.

## Outcomes

Public repository delivering a clean layered architecture, REST endpoints verified with **Postman**, and a backend ready to serve Frontend clients such as the **React.js** Dashboard.
