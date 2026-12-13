---
type: Classification
title: "Denominaciones Monetarias del BCB"
description: "Lista controlada de las 10 denominaciones monetarias y partidas pro memoria observadas en las series del BCB."
resource: "/classifications/denominaciones_monetarias.csv"
tags:
  - clasificacion
  - denominaciones
  - moneda
  - bcb
  - "TLP:CLEAR"
status: draft
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T04:25:00Z"
sources:
  - id: glosario-bcb
    resource: "/references/glosario.md"
    title: "Glosario monetario y macroeconómico del BCB"
  - id: series-long
    resource: "/data/series_long.csv"
    title: "Series históricas del BCB en formato largo"
x-odkn:
  labels:
    pref_label:
      es: "Denominaciones monetarias del Banco Central de Bolivia"
      en: "Central Bank of Bolivia monetary denominations"
    alt_label:
      es:
        - "Monedas BCB"
        - "Denominaciones MN/ME/MVDOL/UFV"
  contracts:
    - standard: tableschema/2.0
      path: /classifications/denominaciones_monetarias.schema.json
      sha256: a20cb108d43534a1637c7e628560f5648213a42f09d7ead49a7e9cf4322b0029
      format: json
  distributions:
    - path: /classifications/denominaciones_monetarias.csv
      sha256: 96e777fb59621e28301faab2384301ec416a07067291ebff98d010722de720c7
      format: csv
      media_type: text/csv
      byte_size: 1197
  lineage:
    - relation: prov:wasDerivedFrom
      path: /resources/series_long.md
  relations:
    - predicate: dct:spatial
      ref: wd:Q750
    - predicate: skos:related
      path: /references/glosario.md
---

# Denominaciones Monetarias del BCB

Catálogo tabular controlado de los 10 valores distintos observados en la columna `moneda` de [series_long.csv](../resources/series_long.md) (`MN`, `ME`, `MVDOL`, `UFV`, `MN, UFV`, `ME, MVDOL`, `Total` y las partidas `PRO MEMORIA`).[^series-long]

Los códigos, etiquetas y primeras fechas observadas viven exclusivamente en `denominaciones_monetarias.csv` y su contrato en `denominaciones_monetarias.schema.json`, sin duplicar la lista completa en Markdown.

## Reglas de agregación

* Las denominaciones no son directamente sumables entre sí (`Total` no siempre equivale a `MN + ME`).[^glosario-bcb]
* Las partidas `PRO MEMORIA` son informativas y nunca deben sumarse al agregado `Total`.[^glosario-bcb]

[^glosario-bcb]: Definiciones de denominaciones en [references/glosario.md](../references/glosario.md).
[^series-long]: Valores únicos y primeras fechas observadas en `data/series_long.csv`.
