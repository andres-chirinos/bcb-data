---
type: Variable
title: "Sector Temático (`sector`)"
description: "Definición semántica Contract-First del campo sector en series_long.csv que agrupa las variables del panel del BCB en 10 sectores."
resource: "/datapackage.json#series_long/sector"
tags:
  - variable
  - sector
  - bcb
  - "TLP:CLEAR"
status: draft
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T04:25:00Z"
sources:
  - id: contrato-dp
    resource: "/datapackage.json"
    title: "Frictionless Data Package de Estadísticas Semanales del BCB"
  - id: dataset-bcb
    resource: "/datasets/estadisticas_semanales_bcb.md"
    title: "Estadísticas Semanales del Banco Central de Bolivia"
x-odkn:
  labels:
    pref_label:
      es: "Sector temático BCB"
      en: "BCB thematic sector"
  relations:
    - predicate: skos:related
      path: /datasets/estadisticas_semanales_bcb.md
---

# Sector Temático (`sector`)

Identifica uno de los 10 sectores temáticos publicados por el panel **Estadísticas Semanales** del BCB en [series_long.csv](../resources/series_long.md).[^contrato-dp][^dataset-bcb]

El tipo físico reside exclusivamente en los contratos de Plano 0 (`/datapackage.json` y `/resources/series_long.schema.json`). El detalle de variables por sector figura en [Sectores](../sectors/index.md).

## Advertencias de uso

* Conserve la ortografía exacta publicada por el API del BCB al filtrar por texto (por ejemplo, `'Precios y tasas de interés'`; en fotografías previas a diciembre de 2026 el API publicaba la errata `'Precios y tasas de intéres'`).[^dataset-bcb]

[^contrato-dp]: Esquema físico del recurso `series_long` en `datapackage.json`.
[^dataset-bcb]: Cobertura de 10 sectores documentada en [datasets/estadisticas_semanales_bcb.md](../datasets/estadisticas_semanales_bcb.md).
