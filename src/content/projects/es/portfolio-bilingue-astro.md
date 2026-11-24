---
locale: es
translationKey: portfolio-astro
title: "Portfolio Técnico Bilingüe con Astro SSG y CSP Estricta"
summary: "Sitio estático bilingüe (ES/EN) en Astro 7, TypeScript estricto y CSS nativo en modo oscuro único, con cero JavaScript en cliente, CSP script-src 'none' y 51 tests automatizados."
role: "Desarrollador Full Stack"
year: 2026
stack:
  - Astro
  - TypeScript
  - CSS nativo
  - Node.js
  - GitHub Actions
  - Lighthouse CI
featured: false
order: 4
cover: "../../../assets/projects/portfolio-astro.png"
coverAlt: "Diagrama de arquitectura del Portfolio técnico bilingüe en Astro 7 SSG con validadores en build, cero JS en cliente y CSP estricta en Cloudflare Pages"
links:
  repo: "https://github.com/valelemor22-ai/portfolio"
seo:
  title: "Portfolio Bilingüe en Astro SSG — Valentino Lemor"
  description: "Caso de estudio del portfolio técnico bilingüe construido con Astro 7 SSG, TypeScript estricto, CSP script-src 'none' y Lighthouse 100/100."
draft: false
---

## Problema

Diseñar un portfolio de ingeniería bilingüe (español e inglés) que demuestre criterio técnico verificable en seguridad, accesibilidad WCAG 2.2 AA, cadena de suministro y rendimiento sin depender de frameworks pesados en el navegador.

## Arquitectura y decisiones

- **Estático por defecto y 0 KB de JS en cliente:** generado con **Astro 7 SSG**, **TypeScript 6** estricto y **CSS nativo** en modo oscuro único (`color-scheme: dark`), permitiendo aplicar una cabecera **CSP** con `script-src 'none'` y `style-src 'self'`.
- **Validación en compilación:** colecciones tipadas y validadores que verifican paridad ES/EN, orden de secciones, fechas ISO, enlaces seguros y ausencia de estilos/scripts inline sobre `dist/`.

## Retos

- Eliminar por completo estilos y scripts inline (sin Shiki, sin `<ClientRouter />`, con `@view-transition` nativo en CSS) para cumplir `script-src 'none'` y `style-src 'self'`.
- Ajustar métricas de fuentes variables **Geist Sans** y **Geist Mono** self-hosted para alcanzar **`CLS = 0`** y **100/100** en las cuatro categorías de **Lighthouse CI**.

## Resultados

Pipeline de **GitHub Actions** con acciones fijadas por SHA, cuarentena de dependencias de 7 días, **51 tests automatizados** con `node:test` y puntuación **100 / 100 / 100 / 100** en Lighthouse CI.
