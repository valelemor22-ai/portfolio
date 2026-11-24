---
locale: en
translationKey: api-flask-django
title: "Python REST API with Flask, Django REST & PostgreSQL"
summary: "RESTful services built in Python using Flask and Django REST Framework to expose resources with JWT authentication, role-based access control, and PostgreSQL persistence."
role: "Python Backend Developer"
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
coverAlt: "Architecture diagram of the Python REST API built with Flask, Django REST Framework, JWT role-based access control, and PostgreSQL persistence"
links:
  repo: "https://github.com/valelemor22-ai/api-flask-django"
seo:
  title: "Python REST API (Flask & DRF) — Valentino Lemor"
  description: "Technical case study of a Python REST API built with Flask, Django REST Framework, JWT authentication, role-based access control, and PostgreSQL."
draft: false
---

## Problem

Exposing domain resources through RESTful endpoints in **Python** while ensuring every operation enforces role-based permissions and maintains relational integrity on **PostgreSQL**.

## Architecture and decisions

The service layer was built in the **Python** ecosystem using **Flask (Flask-SQLAlchemy)** and **Django REST Framework**:

- **JWT authentication & Role-Based Access Control (RBAC):** token identity verification paired with role checks on protected endpoints.
- **Relational modeling on PostgreSQL:** normalized schema design, foreign-key constraints, and structured JSON serialization.

## Challenges

- Defining clean role-authorization boundaries to prevent unauthorized access across protected resources.
- Validating HTTP contracts, status codes, and error payloads end to end through **Postman** test collections.

## Outcomes

Verified Python REST API backed by **PostgreSQL**, ready for integration with **React.js** web clients and **Docker** workflows.
