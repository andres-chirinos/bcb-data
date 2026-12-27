---
type: Variable
title: "Fecha Normalizada ISO (`fecha_iso`)"
description: "Definición semántica Contract-First del campo fecha_iso en series_long.csv como clave temporal ordenable ISO 8601."
resource: "/datapackage.json#series_long/fecha_iso"
tags:
  - variable
  - fecha
  - series-temporales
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
  - id: limitaciones-bcb
    resource: "/references/limitaciones.md"
    title: "Limitaciones y advertencias de uso"
x-odkn:
  labels:
    pref_label:
      es: "Fecha de corte ISO 8601"
      en: "ISO 8601 observation date"
  relations:
    - predicate: skos:related
      path: /datasets/estadisticas_semanales_bcb.md
    - predicate: skos:related
      path: /rules/cobertura_y_unidades_bcb.md
---

# Fecha Normalizada ISO (`fecha_iso`)

Representa la fecha de corte de cada observación en [series_long.csv](../resources/series_long.md) normalizada a formato `YYYY-MM-DD` a partir de la cadena original `fecha` (`dd/mm/aaaa`) entregada por el API del BCB.[^contrato-dp]

El tipo físico reside exclusivamente en los contratos de Plano 0 (`/datapackage.json` y `/resources/series_long.schema.json`).

## Advertencias longitudinales

* La cobertura es irregular entre series: de las 144 series del panel, no todas cubren los 469 períodos entre `1987-12-31` y `2026-11-06`, y las filas con valor nulo se omiten.[^limitaciones-bcb]
* Utilice siempre `fecha_iso` (en lugar de `fecha`) para ordenar, unir o calcular ventanas temporales.[^limitaciones-bcb]

[^contrato-dp]: Esquema físico del recurso `series_long` en `datapackage.json`.
[^limitaciones-bcb]: Cobertura irregular y nulos implícitos en [references/limitaciones.md](../references/limitaciones.md).
