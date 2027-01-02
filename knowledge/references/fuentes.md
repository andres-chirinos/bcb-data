---
type: Reference
title: Fuentes y procedencia
description: Origen de los datos, fecha de actualización y condiciones de reutilización.
tags:
- fuentes
- procedencia
- licencia
- TLP:CLEAR
generated:
  by: process:okf_build.py/1.0
  at: '2026-11-16T20:42:27-04:00'
verified:
- by: process:bcb_scraper.py/1.0
  at: '2026-11-16T20:42:27-04:00'
status: stable
stale_after: '2027-06-30T00:00:00Z'
sources:
- id: panel-bcb
  resource: https://www.bcb.gob.bo/bcb_estadisticas/index.php
  title: Panel de Estadísticas Semanales del BCB
  author: org:bcb-bolivia
  last_modified: '2026-12-24T00:00:00Z'
- id: api-bcb
  resource: https://www.bcb.gob.bo/bcb_estadisticas/api.php?v=4.0.5
  title: API JSON de Estadísticas Semanales (v=4.0.5)
  author: org:bcb-bolivia
  last_modified: '2026-12-24T00:00:00Z'
x-odkn:
  relations:
  - predicate: skos:related
    path: /datasets/estadisticas_semanales_bcb.md
  - predicate: skos:related
    path: /datasets/familias_documentos_bcb.md
---

# Fuentes y procedencia

## Fuente primaria

* **Panel:** [Estadísticas Semanales del BCB](https://www.bcb.gob.bo/bcb_estadisticas/index.php)
* **API:** [`api.php?v=4.0.5`](https://www.bcb.gob.bo/bcb_estadisticas/api.php?v=4.0.5)
* **Entidad:** [Banco Central de Bolivia](https://www.bcb.gob.bo/)
* **Última actualización declarada por el BCB:** 24/12/2026 (refrescada semanalmente vía GitHub Actions)
* **Última extracción verificada:** 2027-01-02T12:59:50Z

## Cadena de procedencia

1. `index.php` entrega el token `bcb-api-token` y la cookie de sesión.
2. `action=metadata` descubre los sectores, variables, denominaciones y cortes
   temporales disponibles (en el corte `24/12/2026`: 10 sectores, 92 variables,
   164 series y 458 cortes temporales).
3. Una petición `action=series` por serie (una variable y una denominación);
   para series bloqueadas por el WAF del BCB (p. ej. nombres con `(2016=100)`),
   el scraper recurre automáticamente a los endpoints oficiales
   `datos-banco-central-anual.js` y `action=resumen`.
4. Peticiones `action=kpis` por sector y combinación válida de corte/variación.
5. El pipeline normaliza a CSV UTF-8 sin BOM (LF) y almacena temporalmente las
   respuestas crudas en caché local `data/api/raw/` durante la ejecución; esa
   carpeta es efímera (excluida mediante `.gitignore`) y no se versiona en Git.
   El manifiesto versionado `data/api/manifest.json` lista únicamente los
   archivos publicados y el conteo de respuestas crudas procesadas.

## Licencia

El bundle declara `NOASSERTION`. Los datos pertenecen al BCB y su reutilización
debe regirse por los términos publicados en el portal. Este bundle no reclama
titularidad sobre las cifras originales; solo documenta su extracción y
normalización.

## Cita sugerida

> Banco Central de Bolivia. *Estadísticas Semanales*. Panel
> `bcb_estadisticas`, actualizado al 24/12/2026.
> Extraído y normalizado en el bundle `bcb_estadisticas_semanales`.
